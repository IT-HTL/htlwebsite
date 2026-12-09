"use client";

import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";

import { PurchaseOrderResume } from "@/components/account/PurchaseOrderResume";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { WhatsAppFloating } from "@/components/layout/WhatsAppFloating";
import { useLanguage } from "@/contexts/language-context";
import {
  isLocaleNeutralPath,
  localeFromPathname,
  localeRedirectTarget,
  normalizePathname,
  readLocalePreference,
} from "@/lib/locale-path";

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, applyRouteLocale, localeEpoch } = useLanguage();
  const isAdmin = pathname?.startsWith("/admin");
  const lastRedirect = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!pathname || isAdmin) return;

    const current = normalizePathname(pathname);
    const stored = readLocalePreference();

    if (isLocaleNeutralPath(current)) {
      if (stored && stored !== locale) applyRouteLocale(stored);
      return;
    }

    if (stored) {
      const target = localeRedirectTarget(current, stored);
      if (target) {
        const qs = window.location.search;
        const hash = window.location.hash;
        const next = `${target}${qs}${hash}`;
        const stamp = `${localeEpoch}:${next}`;
        if (lastRedirect.current !== stamp) {
          lastRedirect.current = stamp;
          router.replace(next, { scroll: false });
        }
        return;
      }
      if (locale !== stored) applyRouteLocale(stored);
      return;
    }

    const fromPath = localeFromPathname(current);
    if (locale !== fromPath) applyRouteLocale(fromPath);
  }, [pathname, isAdmin, locale, localeEpoch, applyRouteLocale, router]);

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <PurchaseOrderResume />
      <Navbar />
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        {children}
      </main>
      <Footer key={pathname ?? "site-footer"} />
      <WhatsAppFloating />
    </>
  );
}
