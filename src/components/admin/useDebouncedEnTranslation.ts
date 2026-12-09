"use client";

import { useCallback, useRef, useState } from "react";

import {
  requestBlogAdminTranslation,
  translateKeywordListEsToEn,
} from "@/lib/blog-admin-translate-client";

const DEBOUNCE_MS = 700;

type TranslateMode = "text" | "keywords";

export function useDebouncedEnTranslation() {
  const manualRef = useRef(new Set<string>());
  const seqRef = useRef(new Map<string, number>());
  const timersRef = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const [translateNotice, setTranslateNotice] = useState<string | null>(null);
  const [translateError, setTranslateError] = useState<string | null>(null);
  const inFlightRef = useRef(0);

  const markManual = useCallback((key: string) => {
    manualRef.current.add(key);
  }, []);

  const resetManual = useCallback(() => {
    manualRef.current.clear();
    seqRef.current.clear();
    for (const timer of timersRef.current.values()) {
      clearTimeout(timer);
    }
    timersRef.current.clear();
    setTranslateNotice(null);
    setTranslateError(null);
  }, []);

  const markAllManual = useCallback((keys: string[]) => {
    for (const key of keys) {
      manualRef.current.add(key);
    }
    setTranslateNotice(null);
    setTranslateError(null);
  }, []);

  const schedule = useCallback(
    (
      key: string,
      source: string,
      apply: (translated: string) => void,
      mode: TranslateMode = "text",
    ) => {
      const prevTimer = timersRef.current.get(key);
      if (prevTimer) clearTimeout(prevTimer);

      const timer = setTimeout(async () => {
        timersRef.current.delete(key);
        if (!source.trim() || manualRef.current.has(key)) return;

        const seq = (seqRef.current.get(key) ?? 0) + 1;
        seqRef.current.set(key, seq);
        inFlightRef.current += 1;
        setTranslateNotice("Traduciendo al inglés…");
        setTranslateError(null);

        try {
          const translated =
            mode === "keywords"
              ? await translateKeywordListEsToEn(source)
              : await requestBlogAdminTranslation(source);

          if (seqRef.current.get(key) !== seq || manualRef.current.has(key)) {
            return;
          }

          apply(translated);
        } catch (err) {
          if (seqRef.current.get(key) !== seq || manualRef.current.has(key)) {
            return;
          }
          setTranslateError(
            err instanceof Error ? err.message : "Error al traducir.",
          );
        } finally {
          inFlightRef.current = Math.max(0, inFlightRef.current - 1);
          if (inFlightRef.current === 0) {
            setTranslateNotice(null);
          }
        }
      }, DEBOUNCE_MS);

      timersRef.current.set(key, timer);
    },
    [],
  );

  return {
    schedule,
    markManual,
    resetManual,
    markAllManual,
    translateNotice,
    translateError,
  };
}
