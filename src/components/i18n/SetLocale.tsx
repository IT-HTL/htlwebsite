"use client";

import { useEffect } from "react";
import { useLanguage } from "@/contexts/language-context";
import { readLocalePreference } from "@/lib/locale-path";

export default function SetLocaleEn() {
  const { applyRouteLocale } = useLanguage();
  useEffect(() => {
    const stored = readLocalePreference();
    if (stored === "es") return;
    applyRouteLocale("en");
  }, [applyRouteLocale]);
  return null;
}
