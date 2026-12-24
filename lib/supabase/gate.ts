import "server-only";
import { redirect } from "next/navigation";
import { supabaseConfig } from "./config";
import { getMe, type Me } from "./server";

/**
 * For the app's pages. With accounts on, only a signed-in member of a company gets past: anyone else is sent to
 * log in. With accounts off (no Supabase set up) the app is the open sample it has always been, and this is null.
 */
export async function requireMember(home: "/app" | "/el/app"): Promise<Me | null> {
  if (!supabaseConfig()) return null;
  const me = await getMe();
  if (!me) redirect(`${home}/login?next=${encodeURIComponent(home)}`);
  if (!me.supplier) redirect(`${home}/login?error=nocompany`);
  return me;
}
