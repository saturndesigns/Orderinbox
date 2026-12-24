import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/** POST only, so a link or an image on another site can't sign people out. */
export async function POST(request: Request) {
  const supabase = await createSupabaseServer();
  await supabase?.auth.signOut();
  return NextResponse.redirect(new URL("/", request.url), { status: 303 });
}
