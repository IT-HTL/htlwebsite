"use client";

/**
 * Pie: misma estructura/enlaces; look alineado al mockup (blanco / grafito / rojo).
 * Preferencias de tema, acento e idioma viven aquí (no en el navbar).
 * Iconos sociales inline (no Lucide) para paths de marca exactos.
 */

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { AccentColorToggle } from "@/components/layout/AccentColorToggle";
import { ThemeModeToggle } from "@/components/layout/ThemeModeToggle";
import { useAccent } from "@/contexts/accent-context";
import { useLanguage } from "@/contexts/language-context";
import { getFooterColumns } from "@/data/navigation";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  SITE_LEGAL_NAME,
  SOCIAL_FACEBOOK_URL,
  SOCIAL_LINKEDIN_URL,
  SOCIAL_YOUTUBE_URL,
} from "@/lib/constants";
import { localeFromPathname } from "@/lib/locale-path";

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function FooterNavLink({
  href,
  label,
  locale,
  disabled,
}: {
  href: string;
  label: Record<"es" | "en", string>;
  locale: "es" | "en";
  disabled?: boolean;
}) {
  if (disabled) {
    return (
      <span
        className="inline-flex cursor-not-allowed text-sm text-white/40"
        aria-disabled="true"
      >
        {label[locale]}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className="group inline-flex items-start gap-1 text-sm text-white/80 transition hover:text-[#C41E24]"
    >
      <span>{label[locale]}</span>
      <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
    </Link>
  );
}

export function Footer() {
  const pathname = usePathname();
  const { locale, setLocale } = useLanguage();
  const { accent, setAccent } = useAccent();
  const routeLocale = localeFromPathname(pathname);
  const activeLocale = routeLocale === "en" || locale === "en" ? "en" : "es";
  const columns = useMemo(
    () => getFooterColumns(activeLocale),
    [activeLocale],
  );
  const t = (es: string, en: string) => (activeLocale === "es" ? es : en);

  const social = [
    {
      href: SOCIAL_FACEBOOK_URL,
      label: "Facebook",
      Icon: FacebookIcon,
    },
    {
      href: SOCIAL_LINKEDIN_URL,
      label: "LinkedIn",
      Icon: LinkedInIcon,
    },
    {
      href: SOCIAL_YOUTUBE_URL,
      label: "YouTube",
      Icon: YouTubeIcon,
    },
  ];

  return (
    <footer className="relative mt-auto border-t border-[#222] bg-[#111111] text-white">
      <div className="relative mx-auto min-w-0 max-w-7xl px-3 py-12 sm:px-4 sm:py-14 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Link
              href={activeLocale === "en" ? "/en" : "/"}
              className="inline-flex items-center gap-3 rounded-xl"
            >
              <BrandLogo className="h-9 w-auto max-w-[200px] object-contain object-left" />
            </Link>
            <p className="mt-4 max-w-sm min-h-[4.25rem] text-sm leading-relaxed text-white/65 sm:min-h-[3.5rem]">
              {t(
                "Tecnologías colaborativas, intralogística autónoma y suministro industrial con respaldo local en México.",
                "Collaborative technologies, autonomous intralogistics and industrial supply with local support in Mexico.",
              )}
            </p>
            <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-white/50">
              {t("Síguenos", "Follow us")}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              {social.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:border-[#C41E24]/60 hover:bg-[#C41E24]/15 hover:text-white"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-4">
            {columns.map((column) => (
              <div key={column.id}>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-white/50">
                  {column.title[activeLocale]}
                </p>
                <ul className="mt-4 space-y-3">
                  {column.links.map((item) => (
                    <li key={`${column.id}-${item.href}`}>
                      <FooterNavLink
                        href={item.href}
                        label={item.label}
                        locale={activeLocale}
                        disabled={item.disabled}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-white/10 pt-8 md:flex-row md:items-end md:justify-between md:gap-8">
          <div className="flex flex-col gap-3 text-sm text-white/60 sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-2">
            <span className="inline-flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-[#C41E24]" />
              {t("México · Cobertura regional", "Mexico · Regional coverage")}
            </span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex max-w-full min-w-0 items-center gap-2 break-words transition hover:text-white"
            >
              <Mail className="h-4 w-4 shrink-0 text-[#C41E24]" />
              {CONTACT_EMAIL}
            </a>
            <a
              href={`tel:+${CONTACT_PHONE_E164}`}
              className="inline-flex items-center gap-2 transition hover:text-white"
            >
              <Phone className="h-4 w-4 shrink-0 text-[#C41E24]" />
              {CONTACT_PHONE_DISPLAY}
            </a>
          </div>

          <div
            className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end sm:gap-x-4 sm:gap-y-2"
            aria-label={t("Preferencias del sitio", "Site preferences")}
          >
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
                {t("Tema", "Theme")}
              </span>
              <ThemeModeToggle t={t} size="sm" tone="onDark" />
            </div>
            <div className="hidden h-4 w-px bg-white/15 sm:block" aria-hidden />
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
              </span>
              <AccentColorToggle
                accent={accent}
                setAccent={setAccent}
                t={t}
                size="sm"
                tone="onDark"
              />
            </div>
            <div className="hidden h-4 w-px bg-white/15 sm:block" aria-hidden />
            <div
              className="flex items-center gap-2"
              role="group"
              aria-label={t("Idioma", "Language")}
            >
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/40">
              </span>
              <div className="flex items-center rounded-full border border-white/15 bg-white/5 p-0.5">
                <button
                  type="button"
                  onClick={() => setLocale("es")}
                  className={cx(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all",
                    activeLocale === "es"
                      ? "bg-[#C41E24] text-white shadow-[0_0_16px_rgba(196,30,36,0.35)]"
                      : "text-white/55 hover:text-white",
                  )}
                >
                  ES
                </button>
                <button
                  type="button"
                  onClick={() => setLocale("en")}
                  className={cx(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all",
                    activeLocale === "en"
                      ? "bg-[#C41E24] text-white shadow-[0_0_16px_rgba(196,30,36,0.35)]"
                      : "text-white/55 hover:text-white",
                  )}
                >
                  EN
                </button>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-6 text-xs text-white/45 md:mt-8">
          © {new Date().getFullYear()} {SITE_LEGAL_NAME}.{" "}
          {t("Todos los derechos reservados.", "All rights reserved.")}
        </p>
      </div>
    </footer>
  );
}
