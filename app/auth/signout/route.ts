import { NextResponse } from "next/server";
import { createClient, isSupabaseConfigured } from "../../lib/supabase/server";

export async function POST(request: Request) {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }

  const { origin } = new URL(request.url);
  return NextResponse.redirect(`${origin}/en`, { status: 303 });
}
