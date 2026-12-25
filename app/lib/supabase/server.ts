import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "../database.types";

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component; proxy.ts handles cookie refresh.
          }
        },
      },
    }
  );
}

export interface VerifiedSessionUser {
  id: string;
  email: string | null;
  role: string | null;
  isAdmin: boolean;
  appMetadata: Record<string, unknown>;
}

/**
 * Verifies the user's JWT signature via Supabase Auth getClaims() (never trusts getSession()).
 * Admin authorization relies ONLY on server-controlled app_metadata.role === 'admin'
 * (matching the database RLS policy in private.is_admin()).
 */
export async function getVerifiedClaims(): Promise<VerifiedSessionUser | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;

  const claims = data.claims as Record<string, unknown>;
  const appMeta = (claims.app_metadata ?? {}) as Record<string, unknown>;
  const role = typeof appMeta.role === "string" ? appMeta.role : null;

  return {
    id: String(claims.sub),
    email: typeof claims.email === "string" ? claims.email : null,
    role,
    isAdmin: role === "admin",
    appMetadata: appMeta,
  };
}
