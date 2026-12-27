import { redirect } from "next/navigation";
import Auth from "@/components/app/Auth";
import { safeNext, supabaseConfig } from "@/lib/supabase/config";
import { getMe } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * Someone already signed in to a company is not asked to log in again: they go on to the app, or to the page
 * they were heading for. Everyone else sees the form.
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  if (supabaseConfig()) {
    const me = await getMe();
    if (me?.supplier) {
      const next = (await searchParams).next;
      const to = safeNext(typeof next === "string" ? next : null, "/el/app");
      // Never back to a login page, which would only send them round again.
      redirect(/\/login(?:[/?#]|$)/.test(to) ? "/el/app" : to);
    }
  }
  return <Auth lang="el" screen="login" />;
}
