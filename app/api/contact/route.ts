import { NextResponse } from "next/server";
import { DEFAULT_CONTACT_EMAIL } from "../../lib/constants";
import { createClient, isSupabaseConfigured } from "../../lib/supabase/server";

interface ContactBody {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown; // honeypot field
  turnstileToken?: unknown;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FETCH_TIMEOUT_MS = 8000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const RATE_LIMIT_MAX_KEYS = 5000;

// Best-effort single-instance sliding window limiter (pairs with honeypot + Turnstile)
const submissionLog = new Map<string, number[]>();

function getClientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  if (submissionLog.size > RATE_LIMIT_MAX_KEYS) {
    for (const [key, timestamps] of submissionLog) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) submissionLog.delete(key);
      else submissionLog.set(key, fresh);
    }
    if (submissionLog.size > RATE_LIMIT_MAX_KEYS) submissionLog.clear();
  }

  const recent = (submissionLog.get(ip) ?? []).filter((t) => t > cutoff);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000));
    submissionLog.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  submissionLog.set(ip, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function asTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const body = rawBody as ContactBody;

  // Honeypot trap for bots
  if (asTrimmedString(body.website).length > 0) {
    return NextResponse.json({ ok: true });
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a few minutes and try again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  const name = asTrimmedString(body.name);
  const email = asTrimmedString(body.email);
  const subject = asTrimmedString(body.subject);
  const message = asTrimmedString(body.message);

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: "Please enter your name (2-120 characters)." }, { status: 400 });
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
    const token = asTrimmedString(body.turnstileToken);
    if (!token) {
      return NextResponse.json(
        { error: "Please complete the verification challenge." },
        { status: 400 }
      );
    }

    const formData = new URLSearchParams();
    formData.set("secret", turnstileSecret);
    formData.set("response", token);
    if (clientIp !== "unknown") formData.set("remoteip", clientIp);

    let verifyRes: Response;
    try {
      verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      });
    } catch (err) {
      console.error("[contact] Turnstile verification request failed:", err);
      return NextResponse.json(
        { error: "Unable to verify the challenge right now. Please try again." },
        { status: 502 }
      );
    }

    if (!verifyRes.ok) {
      console.error("[contact] Turnstile verification returned status:", verifyRes.status);
      return NextResponse.json(
        { error: "Unable to verify the challenge right now. Please try again." },
        { status: 502 }
      );
    }

    let verifyData: { success?: boolean };
    try {
      verifyData = (await verifyRes.json()) as { success?: boolean };
    } catch (err) {
      console.error("[contact] Turnstile verification JSON parse failed:", err);
      return NextResponse.json(
        { error: "Unable to verify the challenge right now. Please try again." },
        { status: 502 }
      );
    }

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

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("contact_messages").insert({
      name,
      email,
      subject,
      message,
      status: "new",
    });

    if (error) {
      console.error("[contact] DB insert failed:", error.message);
      return NextResponse.json(
        { error: "Could not save your message. Please try again or email directly." },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("[contact] DB insert unexpected error:", err);
    return NextResponse.json(
      { error: "Could not save your message. Please try again or email directly." },
      { status: 500 }
    );
  }

  // Optional Resend email notification (when RESEND_API_KEY is configured)
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const notifyTo = process.env.CONTACT_NOTIFY_EMAIL?.trim() || DEFAULT_CONTACT_EMAIL;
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
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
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
      if (!emailRes.ok) {
        console.error("[contact] Email notification returned status:", emailRes.status);
      }
    } catch (err) {
      // Do not fail user submission if email relay fails after DB save
      console.error("[contact] Email notification failed:", err);
    }
  }

  return NextResponse.json({ ok: true });
}
