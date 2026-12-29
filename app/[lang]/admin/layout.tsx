import type { ReactNode } from "react";
import AdminShell from "../../components/admin/AdminShell";
import AdminSignOutButton from "../../components/admin/AdminSignOutButton";
import { getDictionary } from "../../lib/dictionary";
import { requireAdminSession } from "../../lib/adminAuth";
import type { Locale } from "../../lib/dictionary";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  const safeLang = (lang === "id" ? "id" : "en") as Locale;
  const dict = getDictionary(safeLang);
  const { verified, supabase } = await requireAdminSession(safeLang, `/${safeLang}/admin`);

  if (!verified.isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-50 text-black dark:bg-black dark:text-white flex items-center justify-center px-6">
        <div className="w-full max-w-xl border border-zinc-200 bg-zinc-50 p-8 space-y-5 dark:border-zinc-800 dark:bg-black">
          <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            {dict.admin.label}
          </p>
          <h1 className="font-serif text-3xl uppercase">Access Restricted</h1>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {dict.admin.notAuthorized}
          </p>
          {verified.email && (
            <p className="font-mono text-xs text-zinc-500">Signed in: {verified.email}</p>
          )}
          <AdminSignOutButton />
        </div>
      </div>
    );
  }

  let unreadCount = 0;
  if (supabase) {
    const { count } = await supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "new");
    unreadCount = count ?? 0;
  }

  return (
    <AdminShell userEmail={verified.email} unreadCount={unreadCount}>
      {children}
    </AdminShell>
  );
}
