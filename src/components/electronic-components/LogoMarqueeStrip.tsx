"use client";

/**
 * Carrusel infinito CSS: una única fila con dos mitades idénticas (translateX −50%).
 * Si la lista es corta (p. ej. 3 logos), repetimos ciclicamente la secuencia por
 * mitad hasta llegar a un mínimo de teselas, para que siempre veas logos sin que
 * el carril se perciba vacío antes del siguiente ciclo.
 * `prefers-reduced-motion`: fila repetida + scroll horizontal.
 */

import { useReducedMotion } from "framer-motion";
import { useMemo } from "react";

import type { Locale } from "@/data/navigation";

export type LogoMarqueeItem =
  | { name: string; file: string }
  | { name: string; file: null };

type Props = {
  locale: Locale;
  title: Record<Locale, string>;
  basePath: string;
  items: readonly LogoMarqueeItem[];
  speed: "slow" | "mid" | "fast";
};

const SPEED_CLASS: Record<Props["speed"], string> = {
  slow: "animate-ec-logo-marquee-slow",
  mid: "animate-ec-logo-marquee-mid",
  fast: "animate-ec-logo-marquee-fast",
};

/** Tiles por mitad animada (~> ancho de vista típico con gradientes laterales). */
const MIN_TILES_PER_STRIP_HALF = 18;
const EXPAND_MAX_CYCLES = 80;

/** Repite ciclicamente los logos hasta llenar la mitad visible del marquee. */
function buildMarqueeStripeItems(
  items: readonly LogoMarqueeItem[],
): LogoMarqueeItem[] {
  if (items.length === 0) return [];
  const out: LogoMarqueeItem[] = [];
  let cycles = 0;
  while (
    cycles < EXPAND_MAX_CYCLES &&
    (out.length < MIN_TILES_PER_STRIP_HALF || cycles === 0)
  ) {
    for (let j = 0; j < items.length; j++) {
      out.push(items[j]);
    }
    cycles += 1;
  }
  return out;
}

function LogoTile({
  name,
  src,
  duplicate,
}: {
  name: string;
  src: string | null;
  duplicate?: boolean;
}) {
  return (
    <div
      title={name}
      className="flex h-[4.25rem] w-[8.75rem] shrink-0 cursor-default items-center justify-center rounded-xl border border-onSurface/10 bg-onSurface/4 px-3 shadow-glass hover:border-accent/25 hover:bg-onSurface/7 sm:h-[4.5rem] sm:w-[9.5rem]"
      aria-hidden={duplicate === true ? true : undefined}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- assets estáticos locales
        <img
          src={src}
          alt=""
          decoding="async"
          className="max-h-9 max-w-full object-contain object-center opacity-90 sm:max-h-10"
          loading="lazy"
        />
      ) : (
        <span className="text-center font-display text-xs font-semibold tracking-tight text-frost/90 sm:text-sm">
          {name}
        </span>
      )}
    </div>
  );
}

export function LogoMarqueeStrip({
  locale,
  title,
  basePath,
  items,
  speed,
}: Props) {
  const reduceMotion = useReducedMotion();

  /** Secuencia densa repetida ciclicamente; mitad derecha debe ser clones idénticos. */
  const stripeItems = useMemo(() => buildMarqueeStripeItems(items), [items]);

  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-semibold text-heading sm:text-xl">
        {title[locale]}
      </h3>
      <div className="relative overflow-hidden rounded-2xl border border-onSurface/8 bg-graphite/35 py-5 shadow-glass">
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-10 bg-gradient-to-r from-void to-transparent sm:w-14"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-10 bg-gradient-to-l from-void to-transparent sm:w-14"
          aria-hidden
        />
        <div
          className={
            reduceMotion
              ? "overflow-x-auto px-3 [scrollbar-width:thin]"
              : "overflow-hidden"
          }
        >
          <div
            className={
              reduceMotion
                ? "flex w-max gap-6 sm:gap-8"
                : `flex w-max gap-6 will-change-transform sm:gap-8 ${SPEED_CLASS[speed]}`
            }
          >
            {reduceMotion
              ? stripeItems.map((item, i) => (
                  <LogoTile
                    key={`static-${i}-${item.name}-${String(item.file)}`}
                    name={item.name}
                    src={
                      item.file === null
                        ? null
                        : `${basePath}/${item.file}`
                    }
                  />
                ))
              : [0, 1].flatMap((dup) =>
                  stripeItems.map((item, i) => (
                    <LogoTile
                      key={`${dup}-${i}-${item.name}-${String(item.file)}`}
                      name={item.name}
                      src={
                        item.file === null
                          ? null
                          : `${basePath}/${item.file}`
                      }
                      duplicate={dup > 0}
                    />
                  )),
                )}
          </div>
        </div>
      </div>
    </div>
  );
}
