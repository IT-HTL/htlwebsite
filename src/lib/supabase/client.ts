/**
 * Cliente Supabase para el navegador (singleton).
 * Usa cookies via @supabase/ssr (flujo PKCE). No persiste tokens en localStorage a mano.
 */

"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getSupabasePublicConfig } from "@/lib/supabase/config";

import type { SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function createClient(): SupabaseClient | null {
  const { url, anonKey, isConfigured } = getSupabasePublicConfig();
  if (!isConfigured) return null;
  if (browserClient) return browserClient;
  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}

export function isSupabaseBrowserReady() {
  return getSupabasePublicConfig().isConfigured;
}
