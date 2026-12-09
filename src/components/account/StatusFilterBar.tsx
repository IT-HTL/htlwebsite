"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef } from "react";

export type StatusFilterOption<T extends string> = {
  id: T;
  label: string;
  count: number;
};

export function StatusFilterBar<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (next: T) => void;
  options: Array<StatusFilterOption<T>>;
}) {
  const reduced = useReducedMotion();
  const labelId = useId();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const scroller = scrollerRef.current;
    const chip = scroller?.querySelector<HTMLElement>("[data-selected='true']");
    if (!scroller || !chip) return;
    if (scroller.scrollWidth <= scroller.clientWidth + 2) return;
    const left = chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2;
    scroller.scrollTo({
      left: Math.max(0, left),
      behavior: reduced ? "auto" : "smooth",
    });
  }, [value, reduced]);

  function move(direction: 1 | -1) {
    const index = Math.max(0, options.findIndex((option) => option.id === value));
    const next = options[(index + direction + options.length) % options.length];
    if (!next) return;
    onChange(next.id);
    requestAnimationFrame(() => buttons.current[next.id]?.focus());
  }

  return (
    <div>
      <p id={labelId} className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-steel">
        {label}
      </p>
      <div
        ref={scrollerRef}
        className="-mx-1 overflow-x-auto px-1 scroll-smooth [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        <div
          role="radiogroup"
          aria-labelledby={labelId}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowDown") {
              event.preventDefault();
              move(1);
            }
            if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
              event.preventDefault();
              move(-1);
            }
          }}
          className="flex w-max min-w-full gap-1 rounded-xl bg-[#e7ebf0] p-1 sm:grid sm:w-full sm:grid-cols-4"
        >
          {options.map((option) => {
            const selected = option.id === value;
            return (
              <button
                key={option.id}
                ref={(node) => {
                  buttons.current[option.id] = node;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                data-selected={selected ? "true" : "false"}
                tabIndex={selected ? 0 : -1}
                onClick={() => onChange(option.id)}
                className={`relative flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold leading-none transition duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#141820]/25 sm:shrink sm:px-2 ${
                  selected ? "text-void" : "text-[#141820] hover:bg-white/75"
                }`}
              >
                {selected ? (
                  <motion.span
                    layoutId="account-status-filter-pill"
                    className="absolute inset-0 rounded-lg bg-accent shadow-sm"
                    transition={
                      reduced ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 34 }
                    }
                  />
                ) : null}
                <span className="relative z-10 whitespace-nowrap">
                  {option.label}
                </span>
                <span
                  className={`relative z-10 inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                    selected ? "bg-white text-[#141820]" : "bg-white/90 text-[#3d4654]"
                  }`}
                >
                  {option.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
