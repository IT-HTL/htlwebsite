/**
 * Cliente Supabase para Server Components / Route Handlers / Server Actions.
 */

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { getSupabasePublicConfig } from "@/lib/supabase/config";

import type { SupabaseClient } from "@supabase/supabase-js";

export async function createClient(): Promise<SupabaseClient | null> {
  const { url, anonKey, isConfigured } = getSupabasePublicConfig();
  if (!isConfigured) return null;

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // En Server Components de solo lectura set puede fallar; el middleware refresca la sesión.
        }
      },
    },
  });
}
