/**
 * Tema de acento (coral por defecto vs neon cyan).
 *
 * - Persistencia: `localStorage` bajo `STORAGE_KEY`; fallos de storage se tragan
 *   (Safari private, cuota).
 * - Implementación visual: `applyAccent` toggla `data-accent="neon"` en `<html>`;
 *   los tokens `--accent*` se redefinen en `globals.css` según ese atributo.
 * - SSR: primer paint puede diferir del valor en storage hasta que `useEffect` corre;
 *   aceptable para toggle cosmético; si molesta FOUC, hidratar con script inline.
 */

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";

export type AccentMode = "coral" | "neon";

const STORAGE_KEY = "htl-accent";

function applyAccent(mode: AccentMode) {
  if (typeof document === "undefined") return;
  if (mode === "neon") {
    document.documentElement.setAttribute("data-accent", "neon");
  } else {
    document.documentElement.removeAttribute("data-accent");
  }
}

type AccentContextValue = {
  accent: AccentMode;
  setAccent: (mode: AccentMode) => void;
  toggleAccent: () => void;
};

const AccentContext = createContext<AccentContextValue | null>(null);

export function AccentProvider({ children }: { children: ReactNode }) {
  const [accent, setAccentState] = useState<AccentMode>("coral");

  useLayoutEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as AccentMode | null;
      if (stored === "neon" || stored === "coral") {
        setAccentState(stored);
        applyAccent(stored);
      } else {
        applyAccent("coral");
      }
    } catch {
      applyAccent("coral");
    }
  }, []);

  const setAccent = useCallback((mode: AccentMode) => {
    setAccentState(mode);
    applyAccent(mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* ignore */
    }
  }, []);

  const toggleAccent = useCallback(() => {
    setAccentState((prev) => {
      const next: AccentMode = prev === "coral" ? "neon" : "coral";
      applyAccent(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const value: AccentContextValue = {
    accent,
    setAccent,
    toggleAccent,
  };

  return (
    <AccentContext.Provider value={value}>{children}</AccentContext.Provider>
  );
}

export function useAccent() {
  const ctx = useContext(AccentContext);
  if (!ctx) {
    throw new Error("useAccent must be used within AccentProvider");
  }
  return ctx;
}
