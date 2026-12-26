import { NextResponse } from "next/server";
import { getSafeRequestOrigin } from "../../lib/seo";
import { createClient, isSupabaseConfigured } from "../../lib/supabase/server";

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  const origin = getSafeRequestOrigin(request);
  return NextResponse.redirect(`${origin}/en`, { status: 303 });
}
