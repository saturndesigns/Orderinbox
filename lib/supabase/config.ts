/** Supabase settings. Both are public by design: the publishable key is safe in the browser. Null: accounts are off. */
export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

/** Google sign-in shows once the Google provider has been set up in Supabase. */
export const googleSignInEnabled = () => process.env.NEXT_PUBLIC_GOOGLE_SIGN_IN === "true";

/** Where to go after signing in. Only paths on this site, so a crafted link can't send people elsewhere. */
export function safeNext(next: string | null | undefined, fallback = "/app"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  try {
    const url = new URL(next, "https://orderinbox.invalid");
    if (url.origin !== "https://orderinbox.invalid") return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
