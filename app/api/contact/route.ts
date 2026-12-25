import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "../../lib/supabase/server";

interface ContactBody {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
  website?: string; // honeypot field
  turnstileToken?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Honeypot trap for bots
  if (body.website && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = (body.name ?? "").trim();
  const email = (body.email ?? "").trim();
  const subject = (body.subject ?? "").trim();
  const message = (body.message ?? "").trim();

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: "Please enter your name (2–120 characters)." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (subject.length > 200) {
    return NextResponse.json({ error: "Subject is too long (max 200 characters)." }, { status: 400 });
  }
  if (message.length < 5 || message.length > 3000) {
    return NextResponse.json({ error: "Message must be between 5 and 3000 characters." }, { status: 400 });
  }

  // Server-side Cloudflare Turnstile verification (required whenever secret key is configured)
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (turnstileSecret) {
    const token = (body.turnstileToken ?? "").trim();
    if (!token) {
      return NextResponse.json(
        { error: "Please complete the verification challenge." },
        { status: 400 }
      );
    }

    const remoteIp =
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "";

    const formData = new URLSearchParams();
    formData.set("secret", turnstileSecret);
    formData.set("response", token);
    if (remoteIp) formData.set("remoteip", remoteIp);

    const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    if (!verifyRes.ok) {
      return NextResponse.json(
        { error: "Unable to verify the challenge right now. Please try again." },
        { status: 502 }
      );
    }

    const verifyData = (await verifyRes.json()) as { success?: boolean };
    if (!verifyData.success) {
      return NextResponse.json(
        { error: "Verification failed. Please retry." },
        { status: 403 }
      );
    }
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.from("contact_messages").insert({
    name,
    email,
    subject,
    message,
    status: "new",
  });

  if (error) {
    return NextResponse.json(
      { error: "Could not save your message. Please try again or email directly." },
      { status: 500 }
    );
  }

  // Optional Resend email notification (when RESEND_API_KEY is configured)
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL?.trim() || "ammarithm@gmail.com";
  const fromAddr =
    process.env.RESEND_FROM_EMAIL?.trim() || "Portfolio Contact <onboarding@resend.dev>";

  if (resendApiKey) {
    const escapeHtml = (value: string) =>
      value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [notifyTo],
          reply_to: email,
          subject: subject ? `[Portfolio] ${subject}` : `[Portfolio] New message from ${name}`,
          html: `
            <div style="font-family:monospace;max-width:600px;margin:0 auto;padding:24px;border:1px solid #e4e4e7;">
              <p style="font-size:11px;text-transform:uppercase;color:#71717a;">New Portfolio Contact Message</p>
              <p><strong>Name:</strong> ${escapeHtml(name)}</p>
              <p><strong>Email:</strong> ${escapeHtml(email)}</p>
              ${subject ? `<p><strong>Subject:</strong> ${escapeHtml(subject)}</p>` : ""}
              <hr style="border:0;border-top:1px solid #e4e4e7;margin:16px 0;" />
              <p style="white-space:pre-wrap;">${escapeHtml(message)}</p>
            </div>
          `,
        }),
      });
    } catch {
      // Do not fail user submission if email relay fails after DB save
    }
  }

  return NextResponse.json({ ok: true });
}
