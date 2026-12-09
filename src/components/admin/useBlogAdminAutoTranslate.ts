"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { requestBlogAdminTranslation } from "@/lib/blog-admin-translate-client";

const DEBOUNCE_MS = 700;

type LocaleField = "title" | "excerpt" | "body";

async function requestTranslation(text: string): Promise<string> {
  return requestBlogAdminTranslation(text);
}

export function useBlogAdminAutoTranslate() {
  const [titleEs, setTitleEs] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [excerptEs, setExcerptEs] = useState("");
  const [excerptEn, setExcerptEn] = useState("");
  const [bodyEs, setBodyEs] = useState("");
  const [bodyEn, setBodyEn] = useState("");
  const [translateNotice, setTranslateNotice] = useState<string | null>(null);
  const [translateError, setTranslateError] = useState<string | null>(null);

  const enManualRef = useRef({
    title: false,
    excerpt: false,
    body: false,
  });
  const seqRef = useRef({ title: 0, excerpt: 0, body: 0 });

  const runTranslate = useCallback(async (field: LocaleField, source: string) => {
    if (!source.trim() || enManualRef.current[field]) return;

    const seq = ++seqRef.current[field];
    setTranslateNotice("Traduciendo al inglés…");
    setTranslateError(null);

    try {
      const translated = await requestTranslation(source);
      if (seq !== seqRef.current[field] || enManualRef.current[field]) return;

      if (field === "title") setTitleEn(translated);
      else if (field === "excerpt") setExcerptEn(translated);
      else setBodyEn(translated);

      setTranslateNotice(null);
    } catch (err) {
      if (seq !== seqRef.current[field]) return;
      setTranslateNotice(null);
      setTranslateError(
        err instanceof Error ? err.message : "Error al traducir.",
      );
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => void runTranslate("title", titleEs), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [titleEs, runTranslate]);

  useEffect(() => {
    const t = setTimeout(() => void runTranslate("excerpt", excerptEs), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [excerptEs, runTranslate]);

  useEffect(() => {
    const t = setTimeout(() => void runTranslate("body", bodyEs), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [bodyEs, runTranslate]);

  function markEnManual(field: LocaleField) {
    enManualRef.current[field] = true;
  }

  function resetLocaleFields() {
    setTitleEs("");
    setTitleEn("");
    setExcerptEs("");
    setExcerptEn("");
    setBodyEs("");
    setBodyEn("");
    enManualRef.current = { title: false, excerpt: false, body: false };
    seqRef.current = { title: 0, excerpt: 0, body: 0 };
    setTranslateNotice(null);
    setTranslateError(null);
  }

  const applyGeneratedContent = useCallback(
    (content: {
      title: { es: string; en: string };
      excerpt: { es: string; en: string };
      body?: { es: string; en: string };
    }) => {
      setTitleEs(content.title.es);
      setTitleEn(content.title.en);
      setExcerptEs(content.excerpt.es);
      setExcerptEn(content.excerpt.en);
      setBodyEs(content.body?.es ?? "");
      setBodyEn(content.body?.en ?? "");
      enManualRef.current = { title: true, excerpt: true, body: true };
      seqRef.current = { title: 0, excerpt: 0, body: 0 };
      setTranslateNotice(null);
      setTranslateError(null);
    },
    [],
  );

  return {
    titleEs,
    setTitleEs,
    titleEn,
    setTitleEn,
    excerptEs,
    setExcerptEs,
    excerptEn,
    setExcerptEn,
    bodyEs,
    setBodyEs,
    bodyEn,
    setBodyEn,
    markEnManual,
    translateNotice,
    translateError,
    resetLocaleFields,
    applyGeneratedContent,
  };
}
