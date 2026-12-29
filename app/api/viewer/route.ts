import { NextResponse } from "next/server";
import { createClient, getVerifiedClaims, isSupabaseConfigured } from "../../lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
  }

  const claims = await getVerifiedClaims();
  if (!claims) {
    return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
    }

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const name =
      (typeof meta.full_name === "string" && meta.full_name.trim()) ||
      (typeof meta.name === "string" && meta.name.trim()) ||
      (typeof meta.user_name === "string" && meta.user_name.trim()) ||
      user.email?.split("@")[0] ||
      "Member";
    const handle = typeof meta.user_name === "string" ? meta.user_name.trim() : null;
    const avatar =
      (typeof meta.avatar_url === "string" && meta.avatar_url.trim()) ||
      (typeof meta.picture === "string" && meta.picture.trim()) ||
      null;

    return NextResponse.json(
      {
        user: {
          id: user.id,
          name,
          handle,
          avatar,
          email: claims.email,
          isAdmin: claims.isAdmin,
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.warn("[viewer] Failed to load authenticated profile:", err);
    return NextResponse.json({ user: null }, { headers: { "Cache-Control": "no-store" } });
  }
}
