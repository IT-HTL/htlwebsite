"use client";

import { Users } from "lucide-react";

import { blogCopy } from "@/data/blog-content";
import type { Locale } from "@/data/navigation";
import { formatCertificationCapacity } from "@/lib/blog-utils";

type Props = {
  capacity: number;
  locale: Locale;
  variant?: "badge" | "inline";
};

export function BlogCertificationCapacity({
  capacity,
  locale: L,
  variant = "badge",
}: Props) {
  const label = formatCertificationCapacity(capacity, L);

  if (variant === "inline") {
    return (
      <p className="mt-3 inline-flex items-center gap-2 text-sm text-steel">
        <Users className="h-4 w-4 shrink-0 text-accent-glow" aria-hidden />
        <span>
          <span className="font-medium text-heading">
            {blogCopy.certificationCapacity[L]}:
          </span>{" "}
          {label}
        </span>
      </p>
    );
  }

  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-ember/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold leading-snug text-ember ring-1 ring-ember/20">
      <Users className="h-3 w-3 shrink-0" aria-hidden />
      {blogCopy.certificationCapacity[L]}: {label}
    </span>
  );
}
