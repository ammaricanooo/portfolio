"use client";

import { useEffect, useRef, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import CopyEmailButton from "./CopyEmailButton";
import TransitionLink from "./TransitionLink";
import Arrow from "./Arrow";
import PageReveal from "./PageReveal";
import SplitText from "./SplitText";
import ScrambleText from "./ScrambleText";
import { useToast } from "./ToastProvider";
import { SOCIALS } from "../lib/data";
import { useClock } from "../lib/useClock";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";
import type { SiteProfileSetting } from "../lib/types";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          theme?: "light" | "dark" | "auto";
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface ContactClientProps {
  profile: SiteProfileSetting;
  turnstileSiteKey: string;
}

export default function ContactClient({
  profile,
  turnstileSiteKey,
}: ContactClientProps) {
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const widgetContainerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  // Dynamically load & render Cloudflare Turnstile widget when site key is configured
  useEffect(() => {
    if (!turnstileSiteKey || !widgetContainerRef.current) return;

    const renderWidget = () => {
      if (!window.turnstile || !widgetContainerRef.current || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(widgetContainerRef.current, {
        sitekey: turnstileSiteKey,
        theme: "auto",
        callback: (token: string) => setTurnstileToken(token),
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    };

    const scriptId = "cf-turnstile-script";
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = renderWidget;
      document.head.appendChild(script);
    } else if (window.turnstile) {
      renderWidget();
    } else {
      script.addEventListener("load", renderWidget);
    }

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [turnstileSiteKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          website,
          turnstileToken,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        const errText =
          data.error ||
          (lang === "id"
            ? "Gagal mengirim pesan. Coba lagi."
            : "Failed to send message. Please try again.");
        setStatus({ type: "err", text: errText });
        toast(errText, "error");
        if (widgetIdRef.current && window.turnstile) {
          window.turnstile.reset(widgetIdRef.current);
          setTurnstileToken("");
        }
        return;
      }

      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setTurnstileToken("");
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
      const okText =
        lang === "id"
          ? "Pesan berhasil terkirim dan tersimpan di inbox admin. Terima kasih!"
          : "Message sent and saved to the admin inbox. Thank you for reaching out!";
      setStatus({ type: "ok", text: okText });
      toast(okText, "success");
    } catch {
      const errText =
        lang === "id"
          ? "Koneksi bermasalah. Silakan coba lagi atau kirim email langsung."
          : "Network error. Please retry or email directly.";
      setStatus({ type: "err", text: errText });
      toast(errText, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white overflow-x-hidden">
      <Header activePage="contact" />

      <main className="mx-auto w-full max-w-[1440px]">
        <PageReveal>
          <section className="px-6 pt-28 pb-12 md:px-16 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
            <p data-reveal="fade" className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-6">
              <ScrambleText text="/Contact" playOnMount playOnHover={false} />
            </p>
            <SplitText
              as="h1"
              text={lang === "id" ? "Hubungi Saya" : "Get in Touch"}
              className="font-serif text-[clamp(2.75rem,8vw,7rem)] uppercase leading-none tracking-tight"
            />
            <p data-reveal="blur" className="mt-6 max-w-xl font-mono text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {lang === "id"
                ? "Kirim pesan proyek, kolaborasi, atau pertanyaan langsung melalui formulir di bawah ini."
                : "Send a project inquiry, collaboration note, or quick hello using the form below."}
            </p>
          </section>

          <div data-reveal="line" className="h-px w-full bg-zinc-200 dark:bg-zinc-800" />
          <section className="px-6 py-14 md:px-16 md:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
              {/* Left Info Sidebar */}
              <aside data-reveal="left" className="lg:col-span-4 space-y-8">
                <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-6 space-y-5">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-1">
                      {lang === "id" ? "Email Langsung" : "Direct Email"}
                    </p>
                    <a
                      href={`mailto:${profile.email}`}
                      className="font-mono text-sm underline underline-offset-4 break-all"
                    >
                      {profile.email}
                    </a>
                    <div className="mt-3">
                      <CopyEmailButton
                        email={profile.email}
                        label={dict.home.copyEmail}
                        copiedLabel={dict.home.emailCopied}
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-1">
                      {lang === "id" ? "Lokasi & Waktu" : "Location & Time"}
                    </p>
                    <p className="text-sm">{profile.location}</p>
                    <p className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums mt-0.5">
                      {time || "00:00 AM"} (GMT +7)
                    </p>
                  </div>

                  {profile.available && (
                    <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                      <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-1">
                        {lang === "id" ? "Status" : "Availability"}
                      </p>
                      <p className="text-sm flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-black dark:bg-white inline-block" />
                        <span>{lang === "id" ? profile.availability_id : profile.availability_en}</span>
                      </p>
                      <TransitionLink
                        href={`/${lang}/openhire`}
                        className="mt-2 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
                      >
                        <span className="underline underline-offset-4">{dict.nav.openhire}</span>
                        <Arrow size="xs" direction="right" />
                      </TransitionLink>
                    </div>
                  )}

                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-1">
                      {lang === "id" ? "Estimasi Balasan" : "Typical Response"}
                    </p>
                    <p className="text-sm">
                      {lang === "id" ? "Biasanya dalam 24–48 jam (WIB)" : "Usually within 24–48 hours (GMT+7)"}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-1">
                      {lang === "id" ? "Privasi" : "Privacy"}
                    </p>
                    <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {lang === "id"
                        ? "Pesan Anda hanya digunakan untuk membalas pertanyaan. Baca "
                        : "Submissions are only used to reply to your inquiry. Read our "}
                      <TransitionLink
                        href={`/${lang}/privacy`}
                        className="underline underline-offset-4 text-black dark:text-white"
                      >
                        {dict.nav.privacy}
                      </TransitionLink>
                      .
                    </p>
                  </div>

                  <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                    <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-3">
                      {dict.footer.connectHeading}
                    </p>
                    <div className="flex flex-wrap gap-4 font-mono text-[11px] uppercase tracking-widest">
                      {SOCIALS.map((s) => (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-zinc-500 hover:text-black dark:hover:text-white transition-colors"
                        >
                          {s.label}
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              </aside>

              {/* Right Anti-spam Contact Form */}
              <div data-reveal="up" className="lg:col-span-8">
                <form
                  onSubmit={handleSubmit}
                  className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-6 md:p-10 space-y-6"
                >
                  {/* Honeypot (hidden from humans) */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="hidden"
                    aria-hidden="true"
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label
                        htmlFor="contact-name"
                        className="block font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
                      >
                        {lang === "id" ? "Nama" : "Name"} *
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={lang === "id" ? "Nama lengkap" : "Your name"}
                        className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none"
                      />
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="contact-email"
                        className="block font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
                      >
                        Email *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        maxLength={200}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-subject"
                      className="block font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
                    >
                      {lang === "id" ? "Subjek" : "Subject"}
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      maxLength={200}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={
                        lang === "id"
                          ? "Kolaborasi, tawaran kerja, atau diskusi"
                          : "Project inquiry, hiring, or quick hello"
                      }
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
                    >
                      {lang === "id" ? "Pesan" : "Message"} *
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      minLength={5}
                      maxLength={3000}
                      rows={6}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        lang === "id"
                          ? "Ceritakan ide proyek atau pesan Anda..."
                          : "Tell me about your idea, role, or timeline..."
                      }
                      className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-4 py-3 text-sm focus:border-black dark:focus:border-white focus:outline-none"
                    />
                  </div>

                  {/* Anti-spam Verification Widget */}
                  <div className="space-y-2">
                    {turnstileSiteKey ? (
                      <div ref={widgetContainerRef} className="min-h-[65px]" />
                    ) : (
                      <div className="border border-dashed border-zinc-300 dark:border-zinc-700 px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                        {lang === "id"
                          ? "Verifikasi anti-spam belum aktif pada lingkungan ini."
                          : "Anti-spam verification is not enabled in this environment."}
                      </div>
                    )}
                  </div>

                  {status && (
                    <div
                      role="status"
                      className={`border px-4 py-3 font-mono text-xs ${status.type === "ok"
                          ? "border-black dark:border-white bg-zinc-50 dark:bg-black"
                          : "border-zinc-400 bg-zinc-100 dark:bg-zinc-900"
                        }`}
                    >
                      {status.text}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                      type="submit"
                      disabled={submitting || (Boolean(turnstileSiteKey) && !turnstileToken)}
                      className="bg-black dark:bg-white text-white dark:text-black px-8 py-3 font-mono text-xs uppercase tracking-widest hover:opacity-85 transition-opacity disabled:opacity-40 cursor-pointer"
                    >
                      {submitting
                        ? lang === "id"
                          ? "Mengirim..."
                          : "Sending..."
                        : lang === "id"
                          ? "Kirim Pesan"
                          : "Send Message"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </section>
        </PageReveal>

        <Footer time={time} />
      </main>
    </div>
  );
}
