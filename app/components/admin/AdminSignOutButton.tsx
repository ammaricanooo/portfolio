"use client";

import { useConfirm } from "../ConfirmDialogProvider";
import { useCurrentLang } from "../../lib/useCurrentLang";
import { getDictionary } from "../../lib/dictionary";

export default function AdminSignOutButton({
  className = "",
  fullWidth = false,
}: {
  className?: string;
  fullWidth?: boolean;
}) {
  const confirm = useConfirm();
  const lang = useCurrentLang();
  const dict = getDictionary(lang);

  return (
    <form
      action="/auth/signout"
      method="post"
      className={fullWidth ? "w-full" : undefined}
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const ok = await confirm({
          eyebrow: lang === "id" ? "/Konfirmasi" : "/Confirm",
          title: lang === "id" ? "Keluar dari Admin Console?" : "Sign out of Admin Console?",
          description:
            lang === "id"
              ? "Sesi admin Anda akan diakhiri."
              : "Your admin session will end.",
          confirmLabel: dict.nav.signOut,
          cancelLabel: lang === "id" ? "Batal" : "Cancel",
          destructive: true,
        });
        if (ok) form.submit();
      }}
    >
      <button
        type="submit"
        className={`border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 font-mono text-[10px] uppercase tracking-widest transition-colors hover:border-black hover:bg-black hover:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black cursor-pointer ${
          fullWidth ? "w-full text-center" : ""
        } ${className}`.trim()}
      >
        {dict.nav.signOut}
      </button>
    </form>
  );
}
