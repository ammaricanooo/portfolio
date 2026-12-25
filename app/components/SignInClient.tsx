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

  const handleGitHubSignIn = async () => {
    if (!isSupabaseConfigured()) return;
    setErrorMsg(null);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "github",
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
      <main className="flex-1 px-6 pt-[22vh] pb-20 md:px-16">
        <div className="mx-auto max-w-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8 space-y-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400 mb-2">
              {dict.signin.label}
            </p>
            <h1 className="font-serif text-4xl uppercase tracking-tight leading-none">
              {dict.signin.title}
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              {dict.signin.sub}
            </p>
          </div>

          <button
            type="button"
            onClick={handleGitHubSignIn}
            className="w-full bg-black dark:bg-white text-white dark:text-black px-5 py-3 font-mono text-xs uppercase tracking-widest hover:opacity-85 transition-opacity cursor-pointer"
          >
            {dict.signin.githubBtn}
          </button>

          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            <span>{dict.signin.divider}</span>
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <form onSubmit={handlePasswordSignIn} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="signin-email"
                className="block font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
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
                className="block font-mono text-[10px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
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
