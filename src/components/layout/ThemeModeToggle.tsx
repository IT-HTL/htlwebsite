"use client";

import { Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";

import { useTheme, type ThemeMode } from "@/contexts/theme-context";

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

type ThemeModeToggleProps = {
  t: (es: string, en: string) => string;
  size?: "sm" | "md";
  /** `onDark`: superficies siempre oscuras (footer). */
  tone?: "default" | "onDark";
};

export function ThemeModeToggle({
  t,
  size = "md",
  tone = "default",
}: ThemeModeToggleProps) {
  const { theme, setTheme } = useTheme();
  const btn = size === "sm" ? "h-6 w-6" : "h-7 w-7";
  const icon = size === "sm" ? "h-3 w-3" : "h-3.5 w-3.5";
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
      aria-label={t("Modo claro u oscuro", "Light or dark mode")}
    >
      <ThemeButton
        mode="dark"
        active={theme === "dark"}
        onSelect={setTheme}
        btnClass={btn}
        onDark={onDark}
        ariaLabel={t("Modo oscuro", "Dark mode")}
        title={t("Modo oscuro", "Dark mode")}
      >
        <Moon className={icon} aria-hidden />
      </ThemeButton>
      <ThemeButton
        mode="light"
        active={theme === "light"}
        onSelect={setTheme}
        btnClass={btn}
        onDark={onDark}
        ariaLabel={t("Modo claro", "Light mode")}
        title={t("Modo claro", "Light mode")}
      >
        <Sun className={icon} aria-hidden />
      </ThemeButton>
    </div>
  );
}

function ThemeButton({
  mode,
  active,
  onSelect,
  btnClass,
  onDark,
  ariaLabel,
  title,
  children,
}: {
  mode: ThemeMode;
  active: boolean;
  onSelect: (mode: ThemeMode) => void;
  btnClass: string;
  onDark: boolean;
  ariaLabel: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(mode)}
      aria-pressed={active}
      aria-label={ariaLabel}
      title={title}
      className={cx(
        "relative flex items-center justify-center rounded-full transition-all",
        btnClass,
        onDark
          ? active
            ? "bg-white/15 text-white ring-1 ring-white/40"
            : "text-white/50 opacity-80 hover:text-white hover:opacity-100"
          : active
            ? "bg-onSurface/14 text-frost ring-1 ring-onSurface/45"
            : "text-steel opacity-55 hover:text-frost hover:opacity-100",
      )}
    >
      {children}
    </button>
  );
}
