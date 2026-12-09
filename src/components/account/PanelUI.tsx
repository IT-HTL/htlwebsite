/**
 * Primitivas UI del panel de cliente (drawer-inline, tokens HTL, ES/EN).
 */

"use client";

import type { ReactNode } from "react";

import { cx } from "@/components/account/account-styles";

export function PanelSegment({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="-mx-1 flex gap-1 overflow-x-auto pb-0.5 touch-pan-x rounded-xl bg-onSurface/[0.03] p-1 ring-1 ring-inset ring-onSurface/10"
    >
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.id)}
            className={cx(
              "shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-[13px]",
              active
                ? "bg-accent/20 text-accent-glow shadow-sm ring-1 ring-accent/30"
                : "text-steel hover:bg-onSurface/[0.04] hover:text-frost",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function PanelSection({
  title,
  hint,
  children,
  className,
}: {
  title?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cx("space-y-3", className)}>
      {(title || hint) && (
        <header className="space-y-1">
          {title ? (
            <h3 className="font-display text-sm font-semibold text-heading sm:text-[15px]">
              {title}
            </h3>
          ) : null}
          {hint ? (
            <p className="text-xs leading-relaxed text-steel sm:text-[13px]">
              {hint}
            </p>
          ) : null}
        </header>
      )}
      {children}
    </section>
  );
}

export function PanelDivider() {
  return <div className="h-px w-full bg-onSurface/10" role="separator" />;
}

export function PanelEmpty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-onSurface/15 bg-onSurface/[0.02] px-4 py-8 text-center">
      <p className="text-sm leading-relaxed text-steel">{children}</p>
    </div>
  );
}

export function PanelList({ children }: { children: ReactNode }) {
  return (
    <ul className="divide-y divide-onSurface/10 overflow-hidden rounded-xl border border-onSurface/10 bg-onSurface/[0.02]">
      {children}
    </ul>
  );
}

export function PanelListRow({
  children,
  className,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const Comp = onClick ? "button" : "li";
  if (Comp === "button") {
    return (
      <li>
        <button
          type="button"
          onClick={onClick}
          className={cx(
            "flex w-full items-start gap-3 px-3.5 py-3.5 text-left transition hover:bg-onSurface/[0.04]",
            className,
          )}
        >
          {children}
        </button>
      </li>
    );
  }
  return (
    <li className={cx("flex items-start gap-3 px-3.5 py-3.5", className)}>
      {children}
    </li>
  );
}

export function PanelBanner({
  tone,
  children,
}: {
  tone: "ok" | "error" | "info";
  children: ReactNode;
}) {
  return (
    <p
      className={cx(
        "rounded-xl border px-3 py-2.5 text-sm leading-relaxed",
        tone === "ok" && "border-success/30 bg-success/10 text-success",
        tone === "error" && "border-ember/30 bg-ember/10 text-ember",
        tone === "info" &&
          "border-accent/25 bg-accent/[0.07] text-accent-glow",
      )}
    >
      {children}
    </p>
  );
}

export function PanelToggle({
  label,
  checked,
  onChange,
  description,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  description?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p className="text-sm text-frost">{label}</p>
        {description ? (
          <p className="mt-0.5 text-xs leading-relaxed text-steel">
            {description}
          </p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full border transition",
          checked
            ? "border-accent/40 bg-accent/40"
            : "border-onSurface/15 bg-onSurface/10",
        )}
      >
        <span
          className={cx(
            "absolute top-0.5 rounded-full bg-frost transition",
            checked ? "left-[1.35rem]" : "left-0.5",
          )}
          style={{ height: "1.125rem", width: "1.125rem" }}
        />
      </button>
    </div>
  );
}

export function PanelFieldGrid({ children }: { children: ReactNode }) {
  return (
    <dl className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">{children}</dl>
  );
}

export function PanelField({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-wider text-steel">
        {label}
      </dt>
      <dd className="mt-0.5 break-words text-sm text-frost">{value || "—"}</dd>
    </div>
  );
}

export function PanelSoftBlock({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border border-onSurface/10 bg-onSurface/[0.02] p-3.5 sm:p-4">
      {children}
    </div>
  );
}

export function PanelStatusDot({
  active,
  label,
}: {
  active: boolean;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-frost">
      <span
        className={cx(
          "h-2 w-2 rounded-full",
          active ? "bg-success" : "bg-ember",
        )}
        aria-hidden
      />
      {label}
    </span>
  );
}
