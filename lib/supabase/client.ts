"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfig } from "./config";

/** The browser's Supabase client. It keeps the session in cookies the server can read. Null when accounts are off. */
export function createSupabaseBrowser() {
  const config = supabaseConfig();
  return config ? createBrowserClient(config.url, config.key) : null;
}
