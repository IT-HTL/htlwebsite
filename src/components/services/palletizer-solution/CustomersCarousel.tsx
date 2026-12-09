"use client";

/**
 * Carrusel de clientes bajo el hero de `/soluciones/paletizadores`.
 * Marquee infinito, pausa al interactuar, arrastre y flechas.
 */

import { useReducedMotion } from "framer-motion";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { Eyebrow, Reveal } from "@/components/services/palletizer-solution/ui";
import { useLanguage } from "@/contexts/language-context";
import {
  PALLETIZER_CUSTOMERS_BASE,
  palletizerCustomers,
  palletizerCustomersCopy,
  type PalletizerCustomer,
} from "@/data/palletizer-customers";

const AUTO_PX_PER_SEC = 34;
const MIN_STRIP_COPIES = 3;

/** Caja fija: todos los logos ocupan el mismo espacio visual. */
const TILE =
  "relative flex h-[4.75rem] w-[11.5rem] shrink-0 items-center justify-center sm:h-[5.25rem] sm:w-[13rem]";
const LOGO =
  "max-h-[2.35rem] max-w-[8.75rem] object-contain object-center opacity-[0.78] transition duration-300 sm:max-h-[2.65rem] sm:max-w-[9.75rem] group-hover/logo:opacity-100";

function LogoTile({
  customer,
  duplicate,
}: {
  customer: PalletizerCustomer;
  duplicate?: boolean;
}) {
  return (
    <div
      title={customer.name}
      className={`group/logo ${TILE}`}
      aria-hidden={duplicate ? true : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- assets estáticos locales */}
      <img
        src={`${PALLETIZER_CUSTOMERS_BASE}/${customer.file}`}
        alt={duplicate ? "" : customer.name}
        decoding="async"
        loading="lazy"
        draggable={false}
        className={LOGO}
      />
    </div>
  );
}

export function CustomersCarousel() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const halfWidthRef = useRef(0);
  const rafRef = useRef(0);
  const lastTsRef = useRef(0);
  const [paused, setPaused] = useState(false);

  const loopItems = useMemo(() => {
    const base = [...palletizerCustomers];
    const out: PalletizerCustomer[] = [];
    for (let i = 0; i < MIN_STRIP_COPIES; i++) out.push(...base);
    return out;
  }, []);

  const applyOffset = useCallback((value: number) => {
    const el = trackRef.current;
    if (!el) return;
    const half = halfWidthRef.current;
    let next = value;
    if (half > 0) {
      next = ((next % half) + half) % half;
    }
    offsetRef.current = next;
    el.style.transform = `translate3d(${-next}px,0,0)`;
  }, []);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    halfWidthRef.current = el.scrollWidth / 2;
  }, []);

  useEffect(() => {
    measure();
    const el = trackRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, loopItems.length]);

  useEffect(() => {
    if (reduceMotion || paused) {
      lastTsRef.current = 0;
      return;
    }
    const tick = (ts: number) => {
      if (!lastTsRef.current) lastTsRef.current = ts;
      const dt = Math.min(48, ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;
      if (!draggingRef.current) {
        applyOffset(offsetRef.current + AUTO_PX_PER_SEC * dt);
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      lastTsRef.current = 0;
    };
  }, [reduceMotion, paused, applyOffset]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    draggingRef.current = true;
    lastXRef.current = event.clientX;
    setPaused(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = event.clientX - lastXRef.current;
    lastXRef.current = event.clientX;
    applyOffset(offsetRef.current - dx);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* already released */
    }
    setPaused(false);
  };

  const nudge = (dir: -1 | 1) => {
    applyOffset(offsetRef.current + dir * 180);
  };

  return (
    <section
      aria-label={palletizerCustomersCopy.title[L]}
      className="border-b border-[rgb(var(--on-surface-rgb)/0.08)] bg-void py-11 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-7 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <Eyebrow>{palletizerCustomersCopy.eyebrow[L]}</Eyebrow>
            <h2 className="font-display text-lg font-bold tracking-tight text-heading sm:text-xl">
              {palletizerCustomersCopy.title[L]}
            </h2>
          </div>
          {!reduceMotion ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => nudge(-1)}
                className="inline-flex size-9 items-center justify-center rounded-full border border-[rgb(var(--on-surface-rgb)/0.12)] text-lg leading-none text-heading/80 transition hover:border-accent/35 hover:text-accent"
                aria-label={L === "es" ? "Anterior" : "Previous"}
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => nudge(1)}
                className="inline-flex size-9 items-center justify-center rounded-full border border-[rgb(var(--on-surface-rgb)/0.12)] text-lg leading-none text-heading/80 transition hover:border-accent/35 hover:text-accent"
                aria-label={L === "es" ? "Siguiente" : "Next"}
              >
                ›
              </button>
            </div>
          ) : null}
        </Reveal>

        <Reveal delay={0.05}>
          <div
            className="relative overflow-hidden rounded-2xl border border-[rgb(var(--on-surface-rgb)/0.08)] bg-gradient-to-b from-[rgb(var(--on-surface-rgb)/0.045)] to-[rgb(var(--on-surface-rgb)/0.015)] py-6 sm:py-7"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => {
              if (!draggingRef.current) setPaused(false);
            }}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget as Node | null,
                )
              ) {
                setPaused(false);
              }
            }}
          >
            <div
              className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-12 bg-gradient-to-r from-void via-void/80 to-transparent sm:w-20"
              aria-hidden
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-12 bg-gradient-to-l from-void via-void/80 to-transparent sm:w-20"
              aria-hidden
            />

            {reduceMotion ? (
              <div className="flex gap-2 overflow-x-auto px-5 [scrollbar-width:thin] sm:gap-3 sm:px-8">
                {palletizerCustomers.map((item) => (
                  <LogoTile key={item.name} customer={item} />
                ))}
              </div>
            ) : (
              <div
                className="cursor-grab touch-pan-y select-none active:cursor-grabbing"
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                <div
                  ref={trackRef}
                  className="flex w-max gap-2 px-5 will-change-transform sm:gap-3 sm:px-8"
                >
                  {[0, 1].flatMap((dup) =>
                    loopItems.map((item, i) => (
                      <LogoTile
                        key={`${dup}-${i}-${item.name}`}
                        customer={item}
                        duplicate={dup > 0}
                      />
                    )),
                  )}
                </div>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
