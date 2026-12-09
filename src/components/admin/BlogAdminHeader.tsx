"use client";

import Link from "next/link";

import { BlogAdminHeaderActions } from "@/components/admin/BlogAdminHeaderActions";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { AccentColorToggle } from "@/components/layout/AccentColorToggle";
import { ThemeModeToggle } from "@/components/layout/ThemeModeToggle";
import { useAccent } from "@/contexts/accent-context";

type Props = {
  authed: boolean;
};

export function BlogAdminHeader({ authed }: Props) {
  const { accent, setAccent } = useAccent();
  const t = (es: string, _en: string) => es;

  return (
    <header className="sticky top-0 z-50 border-b border-onSurface/8 bg-void/45 backdrop-blur-xl backdrop-saturate-150">
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-accent/[0.14] via-void/45 to-void/15"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-onSurface/14 to-transparent"
        aria-hidden
      />

      <nav className="relative mx-auto flex max-w-3xl min-w-0 flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-4 sm:py-3">
        <div className="flex min-w-0 items-center justify-between gap-2 sm:justify-start sm:gap-4">
          <Link
            href="/admin/blog/login"
            className="flex min-w-0 shrink items-center transition-opacity hover:opacity-95 active:opacity-90"
          >
            <BrandLogo
              priority
              className="h-8 max-w-[min(180px,52vw)] w-auto object-contain object-left sm:h-9 sm:max-w-[220px]"
            />
          </Link>
          <p className="shrink-0 font-mono text-[9px] uppercase tracking-widest text-steel/90 sm:text-[10px]">
            Blog
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex touch-manipulation items-center justify-center gap-2 sm:justify-end">
            <ThemeModeToggle t={t} size="sm" />
            <AccentColorToggle accent={accent} setAccent={setAccent} t={t} size="sm" />
          </div>

          {authed ? (
            <div className="flex flex-wrap items-center justify-center gap-1 border-t border-onSurface/10 pt-2.5 sm:justify-end sm:gap-0 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-3">
              <BlogAdminHeaderActions />
            </div>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
