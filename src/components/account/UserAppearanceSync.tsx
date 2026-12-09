/**
 * Sincroniza tema / acento / idioma entre prefs DB y localStorage al iniciar sesión.
 */

"use client";

import { useEffect, useRef } from "react";

import { useAccent } from "@/contexts/accent-context";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { useTheme } from "@/contexts/theme-context";
import { fetchPreferences, updatePreferences } from "@/lib/account-service";
import { createClient } from "@/lib/supabase/client";

export function UserAppearanceSync() {
  const { user, configured } = useAuth();
  const userId = user?.id;
  const { theme, setTheme } = useTheme();
  const { accent, setAccent } = useAccent();
  const { locale, setLocale } = useLanguage();
  const loadedFor = useRef<string | null>(null);
  const skipPush = useRef(true);

  useEffect(() => {
    if (!configured || !userId) {
      loadedFor.current = null;
      return;
    }
    if (loadedFor.current === userId) return;
    let cancelled = false;
    void (async () => {
      const supabase = createClient();
      if (!supabase) return;
      try {
        const prefs = await fetchPreferences(supabase, userId);
        if (cancelled || !prefs) return;
        loadedFor.current = userId;
        skipPush.current = true;
        const stored = localStorage.getItem("htl-theme");
        const themeChoice = stored === "dark" ? "dark" : "light";
        setTheme(themeChoice);
        if (prefs.theme_mode !== themeChoice) {
          await updatePreferences(supabase, userId, { theme_mode: themeChoice });
        }
        if (prefs.accent_mode === "neon" || prefs.accent_mode === "coral") {
          setAccent(prefs.accent_mode);
        }
        if (prefs.language === "es" || prefs.language === "en") {
          setLocale(prefs.language);
        }
        window.setTimeout(() => {
          skipPush.current = false;
        }, 400);
      } catch {
        loadedFor.current = userId;
        skipPush.current = false;
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [configured, userId, setTheme, setAccent, setLocale]);

  useEffect(() => {
    if (!configured || !userId || skipPush.current) return;
    if (loadedFor.current !== userId) return;
    const t = window.setTimeout(() => {
      void (async () => {
        const supabase = createClient();
        if (!supabase) return;
        try {
          await updatePreferences(supabase, userId, {
            theme_mode: theme,
            accent_mode: accent,
            language: locale === "en" ? "en" : "es",
          });
        } catch {
          /* ignore */
        }
      })();
    }, 600);
    return () => window.clearTimeout(t);
  }, [theme, accent, locale, configured, userId]);

  return null;
}
