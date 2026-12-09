/**
 * Clases reutilizables del módulo de cuenta (alineadas a tokens HTL).
 */

export const accountInputClass =
  "w-full rounded-xl border border-onSurface/12 bg-void/30 px-3.5 py-2.5 text-sm text-frost outline-none transition placeholder:text-steel/70 focus:border-accent/45 focus:ring-1 focus:ring-accent/30";

export const accountLabelClass =
  "mb-1.5 block text-xs font-medium uppercase tracking-wider text-steel";

export const accountBtnPrimaryClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-accent/40 bg-accent px-5 py-2.5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow disabled:cursor-not-allowed disabled:opacity-50";

export const accountBtnGhostClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-onSurface/12 bg-onSurface/[0.04] px-4 py-2.5 text-sm font-semibold text-frost transition hover:border-accent/35 hover:bg-accent/10 disabled:cursor-not-allowed disabled:opacity-50";

/** Preferir PanelSoftBlock / listas; card legacy solo donde importe aislamiento. */
export const accountCardClass =
  "rounded-xl border border-onSurface/10 bg-onSurface/[0.02] p-3.5 sm:p-4";

export const accountSectionTitleClass =
  "font-display text-lg font-semibold text-heading sm:text-xl";

export const accountMutedClass = "text-sm leading-relaxed text-steel";

export const accountBadgeClass =
  "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide";

export function cx(...parts: (string | false | undefined | null)[]) {
  return parts.filter(Boolean).join(" ");
}
