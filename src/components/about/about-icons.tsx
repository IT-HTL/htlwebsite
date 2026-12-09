/**
 * Iconografía de la página Nosotros (stroke rojo HTL).
 */

import type { SVGProps } from "react";

const RED = "#C41E24";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  color?: string;
};

function svgProps(props: IconProps, viewBox = "0 0 48 48") {
  const { size = 40, className, color: _c, ...rest } = props;
  return {
    width: size,
    height: size,
    viewBox,
    fill: "none" as const,
    xmlns: "http://www.w3.org/2000/svg" as const,
    className,
    "aria-hidden": true as const,
    ...rest,
  };
}

function stroke(c: string, w = 2) {
  return {
    stroke: c,
    strokeWidth: w,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none" as const,
  };
}

export function IconAboutMission(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <circle cx="24" cy="24" r="16" {...stroke(c)} />
      <circle cx="24" cy="24" r="6" {...stroke(c, 1.6)} />
      <path d="M24 8v4M24 36v4M8 24h4M36 24h4" {...stroke(c, 1.6)} />
    </svg>
  );
}

export function IconAboutVision(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <path d="M8 24s6-12 16-12 16 12 16 12-6 12-16 12S8 24 8 24Z" {...stroke(c)} />
      <circle cx="24" cy="24" r="5" {...stroke(c, 1.6)} />
    </svg>
  );
}

export function IconValueViability(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <path d="M14 24l7 7 13-14" {...stroke(c, 2.2)} />
      <rect x="10" y="10" width="28" height="28" rx="4" {...stroke(c, 1.6)} />
    </svg>
  );
}

export function IconValueLifecycle(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <path d="M24 10v28M14 18h20M14 30h20" {...stroke(c, 1.8)} />
      <circle cx="24" cy="24" r="16" {...stroke(c)} />
    </svg>
  );
}

export function IconValueConfidentiality(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <rect x="14" y="22" width="20" height="16" rx="2" {...stroke(c)} />
      <path d="M18 22v-4a6 6 0 0 1 12 0v4" {...stroke(c)} />
    </svg>
  );
}

export function IconValueSpecialization(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <path d="M12 36V18l12-8 12 8v18" {...stroke(c)} />
      <path d="M20 36v-10h8v10" {...stroke(c, 1.6)} />
    </svg>
  );
}

export function IconValueGrowth(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <path d="M10 34V22l8 6 8-10 12 14" {...stroke(c, 2)} />
      <path d="M10 34h28" {...stroke(c, 1.6)} />
    </svg>
  );
}

export function IconValueClarity(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <rect x="10" y="12" width="28" height="20" rx="3" {...stroke(c)} />
      <path d="M16 20h16M16 26h10" {...stroke(c, 1.6)} />
    </svg>
  );
}

export const aboutValueIconMap = {
  viability: IconValueViability,
  lifecycle: IconValueLifecycle,
  confidentiality: IconValueConfidentiality,
  specialization: IconValueSpecialization,
  growth: IconValueGrowth,
  clarity: IconValueClarity,
} as const;

export function IconHistoryComponents(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <rect x="12" y="12" width="24" height="24" rx="3" {...stroke(c)} />
      <path d="M18 20h12M18 26h8M18 32h10" {...stroke(c, 1.6)} />
      <circle cx="30" cy="26" r="2" fill={c} />
    </svg>
  );
}

export function IconHistoryCollaborative(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <path d="M14 34V22l10-6 10 6v12" {...stroke(c)} />
      <circle cx="24" cy="16" r="4" {...stroke(c, 1.6)} />
      <path d="M20 28h8M22 32h4" {...stroke(c, 1.6)} />
    </svg>
  );
}

export function IconHistoryIntegration(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <circle cx="24" cy="14" r="5" {...stroke(c)} />
      <circle cx="12" cy="34" r="5" {...stroke(c)} />
      <circle cx="36" cy="34" r="5" {...stroke(c)} />
      <path d="M21 18l-6 12M27 18l6 12" {...stroke(c, 1.6)} />
    </svg>
  );
}

export function IconHistoryExpansion(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps(props)}>
      <circle cx="24" cy="24" r="14" {...stroke(c)} />
      <path d="M24 14v20M14 24h20" {...stroke(c, 1.6)} />
      <path d="M18 18l12 12M30 18L18 30" {...stroke(c, 1.4)} opacity="0.5" />
    </svg>
  );
}

export const aboutHistoryIconMap = {
  components: IconHistoryComponents,
  collaborative: IconHistoryCollaborative,
  integration: IconHistoryIntegration,
  expansion: IconHistoryExpansion,
} as const;
