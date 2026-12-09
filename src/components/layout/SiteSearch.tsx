/**
 * Buscador combobox: índice del sitio (UR/MiR/tienda/…) + destinos TME
 * solo cuando no hay match fuerte de catálogo HTL.
 */

"use client";

import { Search, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { useLanguage } from "@/contexts/language-context";
import { tmeManufacturerHref } from "@/data/tme-manufacturers";
import {
  buildSearchIndex,
  filterSearchHits,
  hasExactCatalogMatch,
  pickPreferredSearchHit,
  type SiteSearchHit,
} from "@/lib/site-search";
import { localePath } from "@/lib/locale-path";
import {
  looksLikeTmeMpn,
  resolveNavbarTmeDestination,
  resolveTmeManufacturerPageByQuery,
  tmeProductHref,
} from "@/lib/tme-product-routes";

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

type SiteSearchProps = {
  className?: string;
  inputClassName?: string;
  variant?: "desktop" | "mobile";
  onNavigate?: () => void;
};

function buildTmeManufacturerHit(
  query: string,
  locale: "es" | "en",
): SiteSearchHit | null {
  const manufacturer = resolveTmeManufacturerPageByQuery(query.trim());
  if (!manufacturer) return null;
  return {
    id: `tme-nav-mfr-${manufacturer.slug}`,
    href: tmeManufacturerHref(manufacturer.slug),
    title: manufacturer.displayName,
    subtitle:
      locale === "es"
        ? "Ir al landing del fabricante TME"
        : "Go to TME manufacturer landing",
    destination: locale === "es" ? "Fabricante TME" : "TME manufacturer",
  };
}

function buildTmeMpnHit(
  query: string,
  locale: "es" | "en",
): SiteSearchHit | null {
  const trimmed = query.trim();
  if (trimmed.length < 2 || !looksLikeTmeMpn(trimmed)) return null;
  return {
    id: `tme-nav-mpn-${trimmed.toLowerCase()}`,
    href: tmeProductHref(trimmed),
    title: trimmed,
    subtitle:
      locale === "es"
        ? "Buscar símbolo en catálogo TME"
        : "Search symbol in TME catalog",
    destination: "TME",
  };
}

export function SiteSearch({
  className,
  inputClassName,
  variant = "desktop",
  onNavigate,
}: SiteSearchProps) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectOnPointer = useRef(false);
  const skipSelect = useRef(false);

  const index = useMemo(() => buildSearchIndex(L), [L]);
  const siteResults = useMemo(() => filterSearchHits(index, q), [index, q]);
  const strongSiteMatch = useMemo(
    () => hasExactCatalogMatch(siteResults, q),
    [siteResults, q],
  );

  const results = useMemo(() => {
    const trimmed = q.trim();
    if (trimmed.length < 1) return [];

    const seen = new Set<string>();
    const merged: SiteSearchHit[] = [];
    const push = (hit: SiteSearchHit | null | undefined) => {
      if (!hit || seen.has(hit.href)) return;
      seen.add(hit.href);
      merged.push(hit);
    };

    // 1) Fabricante TME exacto
    push(buildTmeManufacturerHit(trimmed, L));

    // 2) Resultados del sitio (UR, MiR, tienda HTL, páginas…)
    for (const hit of siteResults) {
      push(hit);
      if (merged.length >= 24) return merged;
    }

    // 3) Sugerencia MPN TME solo si no hay match fuerte HTL
    if (!strongSiteMatch) {
      push(buildTmeMpnHit(trimmed, L));
    }

    return merged;
  }, [q, L, siteResults, strongSiteMatch]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const finishNavigate = () => {
    setOpen(false);
    inputRef.current?.blur();
    onNavigate?.();
  };

  const goTo = (href: string) => {
    router.push(localePath(href, L));
    finishNavigate();
  };

  const confirmSearch = () => {
    const trimmed = q.trim();
    if (!trimmed) return;

    const tme = resolveNavbarTmeDestination(trimmed, {
      hasStrongSiteMatch: strongSiteMatch,
    });
    if (tme) {
      goTo(tme.href);
      return;
    }

    const preferred = pickPreferredSearchHit(siteResults, trimmed) ?? results[0];
    if (preferred) goTo(preferred.href);
  };

  const selectQuery = () => {
    const el = inputRef.current;
    if (!el?.value) return;
    el.select();
  };

  const placeholder =
    L === "es"
      ? "Buscar páginas, P/N, MPN TME, fabricantes…"
      : "Search pages, P/N, TME MPN, manufacturers…";

  const label = L === "es" ? "Buscar en el sitio" : "Search site";

  return (
    <div ref={rootRef} className={cx("relative", className)}>
      <label className="sr-only" htmlFor={`site-search-${variant}`}>
        {label}
      </label>
      <div
        className={cx(
          "flex items-center gap-2 rounded-full border border-onSurface/10 bg-onSurface/4 px-3 py-1.5 shadow-inner transition-colors focus-within:border-accent/35 focus-within:bg-onSurface/6",
          variant === "mobile" && "w-full py-2",
          inputClassName,
        )}
      >
        <Search className="h-4 w-4 shrink-0 text-steel" aria-hidden />
        <input
          id={`site-search-${variant}`}
          ref={inputRef}
          type="text"
          role="searchbox"
          enterKeyHint="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onMouseDown={(e) => {
            const el = inputRef.current;
            if (!el?.value || document.activeElement === el) return;
            e.preventDefault();
            selectOnPointer.current = true;
            el.focus();
            el.select();
          }}
          onMouseUp={() => {
            if (!selectOnPointer.current) return;
            selectOnPointer.current = false;
            selectQuery();
          }}
          onFocus={() => {
            setOpen(true);
            if (skipSelect.current) {
              skipSelect.current = false;
              return;
            }
            selectQuery();
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              confirmSearch();
            }
          }}
          placeholder={placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-base text-frost placeholder:text-steel/70 focus:outline-none sm:text-sm"
        />
        {q.length > 0 && (
          <button
            type="button"
            className="rounded-full p-1 text-steel hover:bg-onSurface/10 hover:text-frost"
            aria-label={L === "es" ? "Limpiar" : "Clear"}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              skipSelect.current = true;
              setQ("");
              inputRef.current?.focus();
            }}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {open && q.trim().length > 0 && (
        <div
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-[80] max-h-[min(70vh,360px)] w-full max-w-[min(100%,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain rounded-2xl border border-onSurface/12 bg-graphite/95 py-2 shadow-glass backdrop-blur-2xl ring-1 ring-onSurface/6"
          role="listbox"
          aria-label={label}
        >
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-steel">
              {L === "es"
                ? "Sin resultados. Prueba un P/N, MPN TME, fabricante o palabra clave."
                : "No results. Try a P/N, TME MPN, manufacturer, or keyword."}
            </p>
          ) : (
            <ul className="flex flex-col gap-0.5 px-1">
              {results.map((hit) => (
                <li key={hit.id} role="option">
                  <Link
                    href={localePath(hit.href, L)}
                    className="block rounded-xl px-3 py-2.5 transition-colors hover:bg-onSurface/6"
                    onClick={finishNavigate}
                  >
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-frost">
                        {hit.title}
                      </span>
                      {hit.destination && (
                        <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-accent-glow">
                          {hit.destination}
                        </span>
                      )}
                    </span>
                    {hit.subtitle && (
                      <span className="mt-0.5 block text-xs text-steel">
                        {hit.subtitle}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
