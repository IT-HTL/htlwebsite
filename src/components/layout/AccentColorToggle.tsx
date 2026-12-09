"use client";

import type { AccentMode } from "@/contexts/accent-context";

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

type Props = {
  accent: AccentMode;
  setAccent: (mode: AccentMode) => void;
  t: (es: string, en: string) => string;
  size?: "sm" | "md";
  /** `onDark`: superficies siempre oscuras (footer). */
  tone?: "default" | "onDark";
};

export function AccentColorToggle({
  accent,
  setAccent,
  t,
  size = "md",
  tone = "default",
}: Props) {
  const btn = size === "sm" ? "h-6 w-6" : "h-7 w-7";
  const dot = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";
  const onDark = tone === "onDark";

  return (
    <div
      className={cx(
        "flex touch-manipulation items-center rounded-full p-0.5",
        onDark
          ? "border border-white/15 bg-white/5"
          : "border border-onSurface/8 bg-onSurface/3",
      )}
      role="group"
      aria-label={t("Acento del tema", "Theme accent")}
    >
      <button
        type="button"
        onClick={() => setAccent("coral")}
        aria-pressed={accent === "coral"}
        aria-label={t("Acento coral", "Coral accent")}
        title={t("Acento coral", "Coral accent")}
        className={cx(
          "relative flex items-center justify-center rounded-full transition-all",
          btn,
          accent === "coral"
            ? onDark
              ? "bg-white/15 ring-1 ring-white/40"
              : "bg-onSurface/14 ring-1 ring-frost/45"
            : "opacity-55 hover:opacity-100",
        )}
      >
        <span
          className={cx(
            "rounded-full bg-[#e63946] shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)]",
            dot,
          )}
        />
      </button>
      <button
        type="button"
        onClick={() => setAccent("neon")}
        aria-pressed={accent === "neon"}
        aria-label={t("Acento azul neón", "Neon blue accent")}
        title={t("Acento azul neón", "Neon blue accent")}
        className={cx(
          "relative flex items-center justify-center rounded-full transition-all",
          btn,
          accent === "neon"
            ? onDark
              ? "bg-white/15 ring-1 ring-white/40"
              : "bg-onSurface/14 ring-1 ring-frost/45"
            : "opacity-55 hover:opacity-100",
        )}
      >
        <span
          className={cx(
            "rounded-full bg-[#22d3ee] shadow-[inset_0_1px_2px_rgba(0,0,0,0.22)]",
            dot,
          )}
        />
      </button>
    </div>
  );
}
