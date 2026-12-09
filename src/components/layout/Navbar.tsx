"use client";

/**
 * Navegación global: paneles desplegables hacia abajo (mega-menú), sin flyout lateral.
 *
 * - Columnas `Recursos` · `Productos` · `Partners`: mega-menú (`NavMegaPanel`).
 * - `TME`: enlace directo a la landing TME.
 *
 * Estado `openKey` usa `NavColumn.id`. Móvil: drawer con el mismo contenido por columna.
 */

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { NavbarAuthZone } from "@/components/account/NavbarAuthZone";
import { NavbarCartLink } from "@/components/account/NavbarCartLink";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SiteSearch } from "@/components/layout/SiteSearch";
import { useLanguage } from "@/contexts/language-context";
import {
  navAbout,
  navElectronicComponents,
  navigation,
  partnersMegaSections,
  productosMegaSections,
  recursosMegaSections,
} from "@/data/navigation";
import { tmeLandingPaths } from "@/data/tme-landing-content";
import { localePath } from "@/lib/locale-path";

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

function TmeNavbarLogo({ className }: { className?: string }) {
  return (
    <Link
      href={tmeLandingPaths.page}
      className={cx(
        "flex shrink-0 items-center transition-opacity hover:opacity-90",
        className,
      )}
      aria-label="TME"
    >
      <Image
        src={tmeLandingPaths.brandLogo}
        alt="TME"
        width={160}
        height={64}
        unoptimized
        className="h-7 w-auto max-w-[5.75rem] rounded-sm object-contain object-right sm:h-8 sm:max-w-[7rem] xl:h-9 xl:max-w-[8rem]"
      />
    </Link>
  );
}

function NavMegaPanel({
  sections,
  locale,
  onPick,
}: {
  sections: typeof productosMegaSections;
  locale: "es" | "en";
  onPick: () => void;
}) {
  return (
    <div className="max-h-[min(75vh,580px)] overflow-y-auto px-3 py-3 sm:px-5 sm:py-4">
      <div className="space-y-5">
        {sections.map((section, si) => (
          <div key={section.title.es}>
            {si > 0 && <div className="border-t border-onSurface/10 pt-5" />}
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-glow">
              {section.title[locale]}
            </p>
            <div className="mt-2 border-b border-onSurface/12" />
            <div className="mt-4 space-y-4">
              {section.rows.map((row, ri) => (
                <div
                  key={ri}
                  className={cx(
                    "grid gap-x-5 gap-y-2",
                    row.length >= 4 && "sm:grid-cols-2 lg:grid-cols-4",
                    row.length === 3 && "md:grid-cols-3",
                    row.length === 2 && "sm:grid-cols-2",
                    row.length === 1 && "sm:grid-cols-1",
                  )}
                >
                  {row.map((link, ci) =>
                    link.disabled ? (
                      <div
                        key={`${link.label.es}-${ri}-${ci}`}
                        className="group flex cursor-not-allowed items-start gap-2 text-sm font-medium text-frost/55"
                        aria-disabled="true"
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-steel/45 opacity-80" />
                        <span className="flex min-w-0 flex-col gap-1">
                          <span>{link.label[locale]}</span>
                          {link.badge && (
                            <span className="inline-flex w-fit rounded-full border border-ember/35 bg-ember/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ember">
                              {link.badge[locale]}
                            </span>
                          )}
                        </span>
                      </div>
                    ) : (
                      <Link
                        key={`${link.href}-${link.label.es}-${ri}-${ci}`}
                        href={localePath(link.href, locale)}
                        className="group flex items-start gap-2 text-sm font-medium text-frost/90 transition hover:text-accent-glow"
                        onClick={onPick}
                      >
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent/80 opacity-70 group-hover:opacity-100" />
                        <span className="min-w-0">{link.label[locale]}</span>
                      </Link>
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Navbar() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<string | null>(null);
  const [portalReady, setPortalReady] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    setMobileSection(null);
  }, []);

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setOpenKey(null), 120);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    setPortalReady(true);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.documentElement.style.overflow = "hidden";
      document.documentElement.setAttribute("data-mobile-menu-open", "");
    } else {
      document.documentElement.style.overflow = "";
      document.documentElement.removeAttribute("data-mobile-menu-open");
    }
    return () => {
      document.documentElement.style.overflow = "";
      document.documentElement.removeAttribute("data-mobile-menu-open");
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMobileMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, closeMobileMenu]);

  const t = (es: string, en: string) => (locale === "es" ? es : en);
  const L = locale === "es" ? "es" : "en";
  const homeHref = localePath("/", L);
  const aboutHref = localePath(navAbout.href, L);
  const contactHref = localePath("/contacto", L);

  const centerLinkClass =
    "shrink-0 whitespace-nowrap rounded-full px-1.5 py-2 text-[13px] font-medium text-steel transition-colors hover:text-frost xl:px-2.5 xl:text-sm";

  const megaMenuColumns = navigation.filter(
    (column) => column.id !== "electronic-components",
  );

  function columnLabel(column: (typeof megaMenuColumns)[number]) {
    return column.label[locale];
  }

  return (
    <header
      id="site-header"
      className="sticky top-0 z-50 border-b border-onSurface/8 bg-void/45 backdrop-blur-xl backdrop-saturate-150"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent/[0.14] via-void/45 to-void/15"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-onSurface/14 to-transparent"
        aria-hidden
      />

      <nav className="relative mx-auto flex max-w-7xl min-w-0 flex-col gap-2.5 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 lg:flex-row lg:items-center lg:gap-2 xl:gap-3 lg:px-4 xl:px-6 2xl:px-8">
        <div className="flex min-w-0 w-full shrink-0 items-center justify-between gap-2 sm:gap-3 lg:w-auto lg:max-w-[8.5rem] xl:max-w-[10rem] 2xl:max-w-none lg:justify-start">
          <Link
            href={homeHref}
            className="flex min-w-0 shrink items-center justify-start transition-opacity hover:opacity-95"
          >
            <BrandLogo
              priority
              className="h-8 max-w-[min(200px,48vw)] w-auto object-contain object-left sm:h-9 sm:max-w-[220px] lg:h-7 lg:max-w-[7.5rem] xl:h-8 xl:max-w-[9.5rem] 2xl:h-9 2xl:max-w-[12rem]"
            />
          </Link>

          <div className="flex shrink-0 items-center gap-1.5 touch-manipulation sm:gap-2 lg:hidden">
            <NavbarCartLink />
            <NavbarAuthZone compact />
            <TmeNavbarLogo className="ml-1.5 sm:ml-2" />
            <Link
              href={contactHref}
              className="inline-flex min-h-10 items-center rounded-full border border-accent/30 bg-accent/15 px-2.5 py-2 text-xs font-semibold text-accent-glow shadow-glow-nav-cta transition-all hover:bg-accent/25 sm:px-3 sm:text-sm"
            >
              {t("Contacto", "Contact")}
            </Link>
            <button
              type="button"
              className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-xl border border-onSurface/10 bg-onSurface/5 p-2 text-frost transition-colors hover:border-accent/35 hover:text-frost"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={t("Abrir menú", "Open menu")}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        <SiteSearch className="min-w-0 lg:hidden" variant="mobile" />

        <div
          className="relative hidden min-w-0 flex-1 items-center gap-2 lg:flex xl:gap-3"
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleClose}
        >
          <div className="flex shrink-0 flex-nowrap items-center gap-0">
            <Link href={aboutHref} className={centerLinkClass}>
              {L === "es" ? "Nosotros" : "About"}
            </Link>
            {megaMenuColumns.map((column) => {
              const key = column.id;
              const isOpen = openKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  className={cx(
                    "flex shrink-0 items-center gap-0.5 whitespace-nowrap rounded-full px-1.5 py-2 text-[13px] font-medium text-steel transition-colors hover:text-frost xl:gap-1 xl:px-2.5 xl:text-sm",
                    isOpen && "text-frost",
                  )}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onMouseEnter={() => {
                    clearCloseTimer();
                    setOpenKey(key);
                  }}
                  onFocus={() => {
                    clearCloseTimer();
                    setOpenKey(key);
                  }}
                >
                  {columnLabel(column)}
                  <ChevronDown
                    className={cx(
                      "h-3.5 w-3.5 shrink-0 opacity-70 transition-transform xl:h-4 xl:w-4",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>
              );
            })}
            <Link href={navElectronicComponents.href} className={centerLinkClass}>
              {navElectronicComponents.label[locale]}
            </Link>
          </div>

          <SiteSearch className="min-w-0 flex-1" />

          <AnimatePresence>
            {openKey && (
              <motion.div
                initial={
                  reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                }
                transition={{
                  duration: 0.18,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute left-0 right-0 top-full z-50 flex justify-center px-2 pt-3 sm:px-3"
              >
                <div className="w-full max-w-[min(56rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/90 shadow-glass backdrop-blur-2xl ring-1 ring-onSurface/6">
                  {openKey === "productos" && (
                    <NavMegaPanel
                      sections={productosMegaSections}
                      locale={L}
                      onPick={() => setOpenKey(null)}
                    />
                  )}
                  {openKey === "recursos" && (
                    <NavMegaPanel
                      sections={recursosMegaSections}
                      locale={L}
                      onPick={() => setOpenKey(null)}
                    />
                  )}
                  {openKey === "partners" && (
                    <NavMegaPanel
                      sections={partnersMegaSections}
                      locale={L}
                      onPick={() => setOpenKey(null)}
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="hidden shrink-0 items-center justify-end gap-1.5 lg:flex xl:gap-2">
          <Link
            href={contactHref}
            className="hidden rounded-full border border-onSurface/12 bg-onSurface/6 px-2.5 py-1.5 text-xs font-medium text-frost shadow-glass transition-all hover:border-accent/40 hover:bg-accent/10 hover:text-frost xl:inline-flex"
          >
            {t("Contacto", "Contact")}
          </Link>
          <NavbarCartLink />
          <NavbarAuthZone />
          <TmeNavbarLogo className="ml-2 xl:ml-3" />
        </div>
      </nav>

      {portalReady &&
        createPortal(
          <AnimatePresence>
            {mobileOpen && (
              <>
                <motion.button
                  key="mobile-nav-backdrop"
                  type="button"
                  className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-md lg:hidden"
                  aria-label={t("Cerrar menú", "Close menu")}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={closeMobileMenu}
                />
                <motion.aside
                  key="mobile-nav-drawer"
                  id="mobile-nav-drawer"
                  role="dialog"
                  aria-modal="true"
                  aria-label={t("Menú de navegación", "Navigation menu")}
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", damping: 28, stiffness: 320 }}
                  className="fixed right-0 top-0 z-[101] flex h-[100dvh] min-h-0 w-full max-w-[min(100vw,380px)] flex-col overscroll-contain border-l border-onSurface/10 bg-graphite shadow-2xl lg:hidden"
                >
                  <div className="flex items-center justify-between border-b border-onSurface/10 px-4 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
                <span className="text-sm font-semibold text-frost">
                  {t("Menú", "Menu")}
                </span>
                <button
                  type="button"
                  className="rounded-lg p-2 text-steel hover:bg-onSurface/5 hover:text-frost"
                  onClick={closeMobileMenu}
                  aria-label={t("Cerrar", "Close")}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-2 py-4">
                <Link
                  href={aboutHref}
                  className="mb-3 block rounded-xl px-3 py-3 text-sm font-semibold text-frost hover:bg-onSurface/4"
                  onClick={closeMobileMenu}
                >
                  {navAbout.label[locale]}
                </Link>
                {megaMenuColumns.map((column) => {
                  const key = column.id;
                  const expanded = mobileSection === key;
                  return (
                    <div key={key} className="mb-2">
                      <button
                        type="button"
                        className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm font-semibold text-frost hover:bg-onSurface/4"
                        onClick={() =>
                          setMobileSection(expanded ? null : key)
                        }
                      >
                        {column.label[locale]}
                        <ChevronDown
                          className={cx(
                            "h-4 w-4 transition-transform",
                            expanded && "rotate-180",
                          )}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden pl-2"
                          >
                            {column.id === "productos" ||
                            column.id === "recursos" ||
                            column.id === "partners" ? (
                              <div className="pb-2 pr-1">
                                <NavMegaPanel
                                  sections={
                                    column.id === "productos"
                                      ? productosMegaSections
                                      : column.id === "recursos"
                                        ? recursosMegaSections
                                        : partnersMegaSections
                                  }
                                  locale={L}
                                  onPick={closeMobileMenu}
                                />
                              </div>
                            ) : null}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
                <Link
                  href={navElectronicComponents.href}
                  className="mb-2 block rounded-xl px-3 py-3 text-sm font-semibold text-frost hover:bg-onSurface/4"
                  onClick={closeMobileMenu}
                >
                  {navElectronicComponents.label[locale]}
                </Link>
              </div>

              <div className="border-t border-onSurface/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3">
                <div className="flex items-center justify-center gap-2">
                  <NavbarCartLink />
                  <NavbarAuthZone />
                  <TmeNavbarLogo className="ml-2" />
                </div>
                <Link
                  href={contactHref}
                  className="flex w-full items-center justify-center rounded-xl bg-accent px-4 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
                  onClick={closeMobileMenu}
                >
                  {t("Ir a contacto", "Go to contact")}
                </Link>
                  </div>
                </motion.aside>
              </>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </header>
  );
}
