"use client";

import { BrandLogo } from "@/components/brand/BrandLogo";

type Props = {
  message?: string;
  submessage?: string;
  className?: string;
};

export function BlogAdminRoboticsLoader({
  message = "Validando acceso",
  submessage = "Verificando credenciales del editor…",
  className = "",
}: Props) {
  return (
    <div
      className={`flex flex-col items-center justify-center py-16 ${className}`.trim()}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="relative flex h-40 w-40 items-center justify-center sm:h-44 sm:w-44">
        <span
          className="pointer-events-none absolute inset-0 rounded-2xl border border-accent/20 animate-admin-bracket-pulse"
          aria-hidden
        />
        <span
          className="pointer-events-none absolute inset-1 rounded-xl border border-onSurface/10"
          aria-hidden
        />

        <div
          className="pointer-events-none absolute inset-3 animate-admin-robot-orbit rounded-full border border-dashed border-accent/35"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-3 animate-admin-robot-orbit"
          aria-hidden
        >
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-accent-glow shadow-accent-glow" />
        </div>
        <div
          className="pointer-events-none absolute inset-3 animate-admin-robot-orbit-reverse rounded-full border border-accent/15"
          aria-hidden
        >
          <span className="absolute bottom-0 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent/70" />
        </div>

        <div
          className="pointer-events-none absolute inset-5 overflow-hidden rounded-lg"
          aria-hidden
        >
          <div className="h-1/4 w-full animate-admin-robot-scan bg-gradient-to-b from-transparent via-accent/35 to-transparent" />
        </div>

        <div className="relative z-10 rounded-lg bg-void/80 px-3 py-2 ring-1 ring-onSurface/10">
          <BrandLogo
            priority
            className="h-10 w-auto max-w-[130px] object-contain sm:h-11 sm:max-w-[150px]"
          />
        </div>
      </div>

      <p className="mt-8 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-glow sm:text-xs">
        {message}
      </p>
      {submessage ? (
        <p className="mt-2 max-w-xs text-center text-sm text-steel">{submessage}</p>
      ) : null}
    </div>
  );
}
