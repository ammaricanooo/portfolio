import { redirect } from "next/navigation";
import { createClient, getVerifiedClaims, isSupabaseConfigured } from "./supabase/server";

export async function requireAdminSession(lang: string, nextPath: string) {
  const verified = await getVerifiedClaims();
  if (!verified) {
    redirect(`/${lang}/signin?next=${encodeURIComponent(nextPath)}`);
  }
  const configured = isSupabaseConfigured();
  const supabase = configured ? await createClient() : null;
  return {
    verified,
    configured,
    supabase,
  };
}
