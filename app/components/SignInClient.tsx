"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import { createClient, isSupabaseConfigured } from "../lib/supabase/client";
import { useClock } from "../lib/useClock";
import { useCurrentLang } from "../lib/useCurrentLang";
import { getDictionary } from "../lib/dictionary";

interface SignInClientProps {
  nextPath: string;
  initialError?: string;
}

export default function SignInClient({ nextPath, initialError }: SignInClientProps) {
  const time = useClock();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(initialError ?? null);

  const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//")
    ? nextPath
    : `/${lang}/admin`;

  const handleOAuthSignIn = async (provider: "github" | "google") => {
    if (!isSupabaseConfigured()) return;
    setErrorMsg(null);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) setErrorMsg(error.message);
  };

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setErrorMsg(error.message || dict.signin.errorFallback);
        return;
      }
      router.push(safeNext);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black text-black dark:text-white flex flex-col">
      <Header />
      <main className="flex-1 px-6 pt-28 pb-20 md:px-16 md:pt-[clamp(7.5rem,17vh,11.5rem)]">
        <div className="mx-auto max-w-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-black p-8 space-y-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
              {dict.signin.label}
            </p>
            <h1 className="font-serif text-4xl uppercase tracking-tight leading-none">
              {dict.signin.title}
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {dict.signin.sub}
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => void handleOAuthSignIn("github")}
              className="w-full inline-flex items-center justify-center gap-2.5 bg-black dark:bg-white text-white dark:text-black px-5 py-3 font-mono text-xs uppercase tracking-widest hover:opacity-85 transition-opacity cursor-pointer"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
              <span>{dict.signin.githubBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleOAuthSignIn("google")}
              className="w-full inline-flex items-center justify-center gap-2.5 border border-black dark:border-white bg-zinc-50 dark:bg-black text-black dark:text-white px-5 py-3 font-mono text-xs uppercase tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.23-.92 2.27-1.96 2.97v2.47h3.17c1.86-1.71 2.93-4.23 2.93-7.23 0-.69-.06-1.35-.23-1.19Z" />
                <path d="M12.17 21.5c2.65 0 4.88-.88 6.5-2.38l-3.17-2.47c-.88.59-2 .94-3.33.94-2.56 0-4.73-1.73-5.51-4.05H3.39v2.54a9.83 9.83 0 0 0 8.78 5.42Z" />
                <path d="M6.66 13.54a5.9 5.9 0 0 1 0-3.78V7.22H3.39a9.83 9.83 0 0 0 0 8.86l3.27-2.54Z" />
                <path d="M12.17 5.71c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 2.77 14.82 1.8 12.17 1.8A9.83 9.83 0 0 0 3.39 7.22l3.27 2.54c.78-2.32 2.95-4.05 5.51-4.05Z" />
              </svg>
              <span>{dict.signin.googleBtn}</span>
            </button>
          </div>

          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            <span>{dict.signin.divider}</span>
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <form onSubmit={handlePasswordSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signin-email"
                className="block font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
              >
                {dict.signin.emailLabel}
              </label>
              <input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3.5 py-2.5 text-sm focus:border-black dark:focus:border-white focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="signin-password"
                className="block font-mono text-[11px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
              >
                {dict.signin.passwordLabel}
              </label>
              <input
                id="signin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-black px-3.5 py-2.5 text-sm focus:border-black dark:focus:border-white focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p className="border border-black dark:border-white p-3 font-mono text-[11px]">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full border border-black dark:border-white px-5 py-3 font-mono text-xs uppercase tracking-widest hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors disabled:opacity-40 cursor-pointer"
            >
              {loading ? dict.signin.signingIn : dict.signin.submit}
            </button>
          </form>
        </div>
      </main>
      <Footer time={time} />
    </div>
  );
}
