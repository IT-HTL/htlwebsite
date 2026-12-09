/**
 * Iconografía de la landing paletizador.
 * Proceso + continuidad: stroke rojo #C41E24 fiel al mockup.
 * Trust: negro lineal. Mapa México: contorno stroke del mockup.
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

/* —————————————————————————————————————
   HERO
————————————————————————————————————— */

export function IconHeroHint(props: IconProps) {
  const c = props.color ?? "#fff";
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 20 }, "0 0 24 24")}>
      <circle cx="12" cy="12" r="10" stroke={c} strokeWidth="1.4" />
      <path d="M12 7.5v9M8.5 10.5l7 3M8.5 13.5l7-3" stroke={c} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/* —————————————————————————————————————
   ESTADÍSTICAS
————————————————————————————————————— */


export function IconWeight(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 52 }, "0 0 48 48")}>
      <path d="M17.4 15.5h13.2l4.6 24.2c.25 1.3-.75 2.5-2.08 2.5H14.88c-1.33 0-2.33-1.2-2.08-2.5l4.6-24.2Z" fill={c}/>
      <path d="M20 15.5c0-4 1.7-7 4-7s4 3 4 7" fill="none" stroke={c} strokeWidth="3" strokeLinecap="round"/>
      <text x="24" y="34.2" textAnchor="middle" fill="#fff" fontSize="9.8" fontWeight="900" fontFamily="system-ui,Segoe UI,sans-serif">kg</text>
    </svg>
  );
}


export function IconBoxes(props: IconProps) {
  const c = props.color ?? RED;
  const s = stroke(c, 2.65);
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 56 }, "0 0 48 48")}>
      <path d="M7.5 15.2 24 6l16.5 9.2L24 24.5 7.5 15.2Z" {...s}/>
      <path d="M7.5 15.2v17.6L24 42l16.5-9.2V15.2" {...s}/>
      <path d="M24 24.5V42M15.8 10.6 32.3 20" {...s}/>
    </svg>
  );
}


export function IconHeight(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 58 }, "0 0 48 48")}>
      <path d="M24 3.5 34.5 15H29v18h5.5L24 44.5 13.5 33H19V15h-5.5L24 3.5Z" fill={c}/>
    </svg>
  );
}


export function IconCalendar(props: IconProps) {
  const c = props.color ?? RED;
  const s = stroke(c, 2.75);
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 56 }, "0 0 48 48")}>
      <rect x="8" y="10.5" width="32" height="30.5" rx="2.6" {...s}/>
      <path d="M8 18.5h32M16 6.5v8M32 6.5v8" {...s}/>
      <path d="M15 24.5h4M22 24.5h4M29 24.5h4M15 31h4M22 31h4M29 31h4" stroke={c} strokeWidth="3.2" strokeLinecap="round"/>
    </svg>
  );
}

export function IconCheckFilled(props: IconProps & { tone?: "red" | "dark" }) {
  const bg = props.tone === "dark" ? "#2B2B2B" : RED;
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 20 }, "0 0 20 20")}>
      <circle cx="10" cy="10" r="10" fill={bg} />
      <path d="M5.5 10.2l3 3 6-6.5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


export function IconRobotArm(props: IconProps) {
  const c = props.color ?? RED;
  const s = stroke(c, 2.2);
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 58 }, "0 0 48 48")}>
      <path d="M9 39h15v5H9z" {...s}/>
      <path d="M16.5 39V30.5" {...s}/>
      <circle cx="16.5" cy="27.5" r="3.2" {...s}/>
      <path d="M18.8 25.2 27 17" {...s}/>
      <circle cx="29.3" cy="14.8" r="4" {...s}/>
      <path d="M32.7 12.8 38.5 16.2" {...s}/>
      <circle cx="40.2" cy="17.2" r="2.8" {...s}/>
      <path d="M42.8 15.9 45 13.7M42.8 18.5 45 20.7" {...s}/>
      <path d="M14 24.5c0-5.5 4.4-10 10-10h1.2" {...s}/>
      <path d="M12 44h20" {...s}/>
    </svg>
  );
}


export function IconGears(props: IconProps) {
  const c = props.color ?? "#2B2B2B";
  const s = stroke(c, 2.15);
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 58 }, "0 0 48 48")}>
      <circle cx="18" cy="18" r="7.2" {...s}/>
      <circle cx="18" cy="18" r="2.5" {...s}/>
      <path d="M18 7v3M18 26v3M7 18h3M26 18h3M10.2 10.2l2.1 2.1M23.7 23.7l2.1 2.1M10.2 25.8l2.1-2.1M23.7 12.3l2.1-2.1" {...s}/>
      <circle cx="31.5" cy="30.5" r="6.4" {...s}/>
      <circle cx="31.5" cy="30.5" r="2.2" {...s}/>
      <path d="M31.5 21v2.7M31.5 37.3V40M22 30.5h2.7M38.3 30.5H41M24.8 23.8l1.9 1.9M36.3 35.3l1.9 1.9M24.8 37.2l1.9-1.9M36.3 25.7l1.9-1.9" {...s}/>
    </svg>
  );
}

/* —————————————————————————————————————
   CONTINUIDAD
————————————————————————————————————— */

export function IconShield(props: IconProps) {
  const c = props.color ?? RED;
  const size = props.size ?? 64;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 16 16" fill={c} className={props.className} aria-hidden>
      <path d="M5.338 1.59a61 61 0 0 0-2.837.856.48.48 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.7 10.7 0 0 0 2.287 2.233c.346.244.652.42.893.533q.18.085.293.118a1 1 0 0 0 .101.025 1 1 0 0 0 .1-.025q.114-.034.294-.118c.24-.113.547-.29.893-.533a10.7 10.7 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.8 11.8 0 0 1-2.517 2.453 7 7 0 0 1-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7 7 0 0 1-1.048-.625 11.8 11.8 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 63 63 0 0 1 5.072.56" />
      <path d="M10.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0" />
    </svg>
  );
}

export function IconHeadset(props: IconProps) {
  const c = props.color ?? RED;
  const size = props.size ?? 64;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 16 16" fill={c} className={props.className} aria-hidden>
      <path d="M8 1a5 5 0 0 0-5 5v1h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a6 6 0 1 1 12 0v6a2.5 2.5 0 0 1-2.5 2.5H9.366a1 1 0 0 1-.866.5h-1a1 1 0 1 1 0-2h1a1 1 0 0 1 .866.5H11.5A1.5 1.5 0 0 0 13 12h-1a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h1V6a5 5 0 0 0-5-5" />
    </svg>
  );
}

export function IconTools(props: IconProps) {
  const c = props.color ?? RED;
  const size = props.size ?? 64;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 16 16" fill={c} className={props.className} aria-hidden>
      <path d="M1 0 0 1l2.2 3.081a1 1 0 0 0 .815.419h.07a1 1 0 0 1 .708.293l2.675 2.675-2.617 2.654A3.003 3.003 0 0 0 0 13a3 3 0 1 0 5.878-.851l2.654-2.617.968.968-.305.914a1 1 0 0 0 .242 1.023l3.27 3.27a.997.997 0 0 0 1.414 0l1.586-1.586a.997.997 0 0 0 0-1.414l-3.27-3.27a1 1 0 0 0-1.023-.242L10.5 9.5l-.96-.96 2.68-2.643A3.005 3.005 0 0 0 16 3q0-.405-.102-.777l-2.14 2.141L12 4l-.364-1.757L13.777.102a3 3 0 0 0-3.675 3.68L7.462 6.46 4.793 3.793a1 1 0 0 1-.293-.707v-.071a1 1 0 0 0-.419-.814zm9.646 10.646a.5.5 0 0 1 .708 0l2.914 2.915a.5.5 0 0 1-.707.707l-2.915-2.914a.5.5 0 0 1 0-.708M3 11l.471.242.529.026.287.445.445.287.026.529L5 13l-.242.471-.026.529-.445.287-.287.445-.529.026L3 15l-.471-.242L2 14.732l-.287-.445L1.268 14l-.026-.529L1 13l.242-.471.026-.529.445-.287.287-.445.529-.026z" />
    </svg>
  );
}

export function IconChart(props: IconProps) {
  const c = props.color ?? RED;
  const size = props.size ?? 64;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 16 16" fill={c} className={props.className} aria-hidden>
      <path fillRule="evenodd" d="M0 0h1v15h15v1H0zm10 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-1 0V4.9l-3.613 4.417a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61L13.445 4H10.5a.5.5 0 0 1-.5-.5" />
    </svg>
  );
}

export function IconMexico(props: IconProps) {
  const c = props.color ?? RED;
  const size = props.size ?? 64;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size * (116 / 79)} height={size} viewBox="-1 -1 118 81" fill={c} preserveAspectRatio="xMidYMid meet" className={props.className} aria-hidden="true">
      <path fill={c} stroke={c} strokeWidth="2.1" strokeLinejoin="round" fillRule="evenodd" clipRule="evenodd" d="
        M 0 2 L 2 12 L 6 19 L 8 20 L 6 22 L 6 26 L 17 35 L 16 41 L 19 42 L 26 48 L 29 46 L 29 41 L 20 26 L 21 24 L 26 29 L 34 42 L 44 52 L 42 60 L 46 64 L 61 71 L 69 72 L 74 75 L 79 75 L 84 72 L 92 78 L 95 78 L 98 76 L 100 72 L 104 72 L 105 70 L 104 68 L 112 62 L 115 52 L 109 50 L 105 50 L 100 53 L 95 62 L 92 61 L 86 62 L 82 57 L 78 47 L 81 34 L 73 30 L 72 26 L 64 16 L 61 15 L 55 18 L 49 11 L 43 7 L 37 9 L 31 9 L 22 7 L 15 3 L 5 0 Z
        M 109 54 L 110 55 L 109 60 L 101 64 L 100 62 L 105 54 Z
        M 15 24 L 17 26 L 16 29 L 13 27 Z
        M 19 24 L 20 23 L 21 24 L 20 25 Z
        M 9 17 L 10 16 L 11 17 L 10 18 Z
        M 13 11 L 16 13 L 17 16 L 16 18 L 12 12 Z
        M 18 11 L 22 10 L 32 13 L 43 11 L 53 21 L 58 21 L 62 19 L 67 25 L 70 33 L 75 36 L 74 43 L 75 51 L 81 62 L 86 66 L 90 64 L 95 66 L 100 63 L 101 65 L 96 69 L 95 73 L 93 74 L 87 69 L 81 69 L 79 71 L 74 71 L 71 69 L 65 69 L 50 62 L 47 59 L 48 56 L 47 50 L 35 37 L 36 34 L 24 22 Z
        M 5 4 L 10 6 L 8 8 L 9 11 L 8 15 L 4 6 Z
      "/>
    </svg>
  );
}

/* —————————————————————————————————————
   PROCESO — RECREACIÓN VECTORIAL FIEL AL MOCKUP
   SVG limpio, nítido y escalable.
————————————————————————————————————— */

function processSvgProps(props: IconProps) {
  const { size = 64, className, color: _c, style, width: _w, height: _h, ...rest } = props;
  return {
    width: size,
    height: size,
    viewBox: "0 0 48 48",
    fill: "none" as const,
    xmlns: "http://www.w3.org/2000/svg" as const,
    className,
    "aria-hidden": true as const,
    shapeRendering: "geometricPrecision" as const,
    preserveAspectRatio: "xMidYMid meet" as const,
    style: { width: size, height: size, display: "block", ...style },
    ...rest,
  };
}

function processStroke(c: string, w = 2.45) {
  return {
    stroke: c,
    strokeWidth: w,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none" as const,
    vectorEffect: "non-scaling-stroke" as const,
  };
}

/** 1 — Diagnóstico: burbuja circular con cola larga y 3 líneas */
export function IconDiagnose(props: IconProps) {
  const c = props.color ?? RED;
  const s = processStroke(c, 2.5);
  return (
    <svg {...processSvgProps(props)}>
      <path d="M38.4 18.9c0 8.1-6.7 14.3-15.4 14.3-1.5 0-3-.2-4.3-.6L9.2 41.5l3.1-10.4A13.3 13.3 0 0 1 7.8 21C7.8 12.8 14.5 6.5 23 6.5s15.4 5.2 15.4 12.4Z" {...s}/>
      <path d="M15.3 16.3h15.4M15.3 20.9h15.4M15.3 25.5h11.5" {...s}/>
      <circle cx="30.3" cy="25.5" r="1.2" fill={c}/>
    </svg>
  );
}

/** 2 — Prueba de agarre: herramienta/ventosa del mockup */
export function IconGrip(props: IconProps) {
  const c = props.color ?? RED;
  const s = processStroke(c, 2.4);
  return (
    <svg {...processSvgProps(props)}>
      <rect x="20.1" y="4.6" width="7.8" height="5.2" rx="1.4" {...s}/>
      <path d="M21 9.8h6l-1.2 4.2c-.3 1-1.1 1.7-2.1 1.7h-.4c-1 0-1.8-.7-2.1-1.7L20 9.8Z" {...s}/>
      <path d="M23.9 15.7v3.4" {...s}/>
      <path d="M17.3 19.1h13.4l2.6 4.3H14.7l2.6-4.3Z" {...s}/>
      <rect x="11.6" y="23.4" width="24.8" height="6.3" rx="3.1" {...s}/>
      <path d="M14.7 29.7c1.7 2.8 4.5 4.3 9.3 4.3s7.6-1.5 9.3-4.3" {...s}/>
      <path d="M16.7 33.2 10.8 36c-1.7.8-1.8 2.2-.2 3l2 1.1h22.8l2-1.1c1.6-.8 1.5-2.2-.2-3l-5.9-2.8" {...s}/>
    </svg>
  );
}

/** 3 — Simulación: monitor con cubo 3D y punto */
export function IconSimulate(props: IconProps) {
  const c = props.color ?? RED;
  const s = processStroke(c, 2.45);
  return (
    <svg {...processSvgProps(props)}>
      <rect x="7" y="8" width="34" height="25.5" rx="1.8" {...s}/>
      <path d="M20.2 39.6h7.6M22 33.5l-1.8 6.1M26 33.5l1.8 6.1" {...s}/>
      <path d="m18.1 18.7 5.9-3.4 5.9 3.4-5.9 3.4-5.9-3.4Z" {...s}/>
      <path d="M18.1 18.7v6.6l5.9 3.4 5.9-3.4v-6.6M24 22.1v6.6" {...s}/>
      <circle cx="36.1" cy="28.6" r="1.15" fill={c}/>
    </svg>
  );
}

/** 4 — Diseño: rollo de plano + cotas */
export function IconDesign(props: IconProps) {
  const c = props.color ?? RED;
  const s = processStroke(c, 2.4);
  return (
    <svg {...processSvgProps(props)}>
      <path d="M13.2 8.5h27v31h-27" {...s}/>
      <path d="M13.2 9.7H9.5A2.5 2.5 0 0 0 7 12.2v23.6a2.5 2.5 0 0 0 2.5 2.5h3.7" {...s}/>
      <path d="M9.2 12h4M9.2 36h4" {...s}/>
      <path d="M20.4 16.8v8M31.8 16.8v8M19 18.3h14.1M19 23.3h14.1" {...s}/>
      <path d="M22.1 17v6M29.6 17v6" {...s}/>
      <path d="M18.9 28.8h16.3M21.3 26.7v8.2M32.9 26.7v8.2" {...s}/>
      <path d="M19 31h16M19 33.8h16" {...s}/>
      <path d="m18.9 28.8 2.4-1.5M18.9 28.8l2.4 1.5M35.2 28.8l-2.4-1.5M35.2 28.8l-2.4 1.5" {...s}/>
    </svg>
  );
}

/** 5 — FAT: clipboard con líneas y check grande */
export function IconFat(props: IconProps) {
  const c = props.color ?? RED;
  const s = processStroke(c, 2.45);
  return (
    <svg {...processSvgProps(props)}>
      <path d="M14.6 9.2h-2.4a2.2 2.2 0 0 0-2.2 2.2v27.1a2.2 2.2 0 0 0 2.2 2.2h16.1" {...s}/>
      <path d="M31.3 27.3V11.4a2.2 2.2 0 0 0-2.2-2.2h-2.5" {...s}/>
      <path d="M16.4 8.8c0-2 1.6-3.6 3.6-3.6h.5c.6-1.5 2-2.5 3.6-2.5s3 1 3.6 2.5h.5c2 0 3.6 1.6 3.6 3.6v1.5H16.4V8.8Z" {...s}/>
      <circle cx="15.2" cy="18.5" r="1.15" fill={c}/>
      <path d="M19.2 18.5h8.8M14.5 24h13.5M14.5 29.5h9.6" {...s}/>
      <circle cx="33.1" cy="34.3" r="8.5" {...s}/>
      <path d="m28.9 34.3 2.8 2.8 5.6-6.3" {...s}/>
    </svg>
  );
}

/** 6 — Instalación: casco + llave inglesa + elemento inferior */
export function IconInstall(props: IconProps) {
  const c = props.color ?? RED;
  const s = processStroke(c, 2.45);
  return (
    <svg {...processSvgProps(props)}>
      <path d="M10.7 18.2a11.3 11.3 0 0 1 17-9.8M9.9 15.7c-.7 5.3 1.4 9.1 5.7 12.2" {...s}/>
      <path d="M14.4 9.4v6.4h6.1V8.2" {...s}/>
      <path d="M34.8 10.2c-4.2-.8-8 2.4-8 6.6 0 1.2.3 2.3.9 3.3L12.5 35.3a5.1 5.1 0 1 0 7.2 7.2l15.2-15.2c1 .6 2.1.9 3.3.9 4.2 0 7.4-3.8 6.6-8l-4.7 4.7-4.4-1.2-1.2-4.4 4.7-4.7a7 7 0 0 0-4.4-4.4Z" {...s}/>
      <circle cx="16.2" cy="39" r="1.8" {...s}/>
      <path d="M31.3 40.9c.7-4 3.5-6.5 7.1-6.5s6.4 2.5 7.1 6.5M30.2 40.9h16.4" {...s}/>
      <path d="M38.4 34.4v4.1M34.7 38.7h7.5" {...s}/>
    </svg>
  );
}

/** 7 — Continuidad: flechas circulares gruesas */
export function IconContinuity(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...processSvgProps(props)}>
      <path d="M8.2 20.5A16 16 0 0 1 35.3 11l2.6 2.6" stroke={c} strokeWidth="3.4" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke"/>
      <path d="M37.9 8.6v7.7h-7.7" stroke={c} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" vectorEffect="non-scaling-stroke"/>
      <path d="M39.8 27.5A16 16 0 0 1 12.7 37l-2.6-2.6" stroke={c} strokeWidth="3.4" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke"/>
      <path d="M10.1 39.4v-7.7h7.7" stroke={c} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" vectorEffect="non-scaling-stroke"/>
    </svg>
  );
}

/* —————————————————————————————————————
   TRUST BAR
————————————————————————————————————— */

export function IconTrustCollab(props: IconProps) {
  const c = props.color ?? "#222";
  const s = stroke(c, 1.9);
  return (
    <svg {...svgProps(props)}>
      <circle cx="22" cy="20" r="8.5" {...s} />
      <circle cx="22" cy="20" r="3" {...s} />
      <path d="M22 9v2.8M22 28.2v2.8M11 20h2.8M30.2 20h2.8M14 12.5l2 2M28 25.5l2 2M14 27.5l2-2M28 14.5l2-2" {...s} />
      <circle cx="33" cy="32" r="5.5" {...s} />
      <circle cx="33" cy="32" r="2" {...s} />
      <circle cx="14" cy="33" r="4" {...s} />
    </svg>
  );
}

export function IconTrustCobots(props: IconProps) {
  const c = props.color ?? "#222";
  const s = stroke(c, 1.9);
  return (
    <svg {...svgProps(props)}>
      <circle cx="17" cy="15" r="5" {...s} />
      <path d="M8.5 35c1.2-7.5 4.5-11 8.5-11s7.3 3.5 8.5 11" {...s} />
      <path d="M32 14l-3 8h6l-2.2-5.5" {...s} />
      <circle cx="32" cy="12" r="3.2" {...s} />
    </svg>
  );
}

export function IconTrustRobot(props: IconProps) {
  const c = props.color ?? "#222";
  const s = stroke(c, 1.9);
  return (
    <svg {...svgProps(props)}>
      <rect x="7" y="34.5" width="15" height="7" rx="1.6" {...s} />
      <path d="M14.5 34.5V24L24 15.5" {...s} />
      <circle cx="24" cy="15.5" r="3.4" {...s} />
      <path d="M26.6 13.6 35 18" {...s} />
      <circle cx="36" cy="18.8" r="3.4" {...s} />
      <path d="M38.6 16.5 43.5 12M38.8 21.5 43.5 25" {...s} />
    </svg>
  );
}

export function IconTrustBadge(props: IconProps) {
  const c = props.color ?? "#222";
  const s = stroke(c, 1.9);
  return (
    <svg {...svgProps(props)}>
      <circle cx="24" cy="16.5" r="10" {...s} />
      <circle cx="24" cy="16.5" r="4.2" {...s} />
      <path d="M17 26 13.5 42.5 24 37.5l10.5 5L31 26" {...s} />
    </svg>
  );
}

export function IconTrustPin(props: IconProps) {
  const c = props.color ?? "#222";
  const s = stroke(c, 1.9);
  return (
    <svg {...svgProps(props)}>
      <path d="M24 5c-7.2 0-12.5 5.2-12.5 12.5C11.5 27.5 24 43 24 43s12.5-15.5 12.5-25.5C36.5 10.2 31.2 5 24 5Z" {...s} />
      <circle cx="24" cy="17" r="4.2" {...s} />
    </svg>
  );
}

export function IconUsers(props: IconProps) {
  return <IconTrustCobots {...props} />;
}

export function IconBadge(props: IconProps) {
  return <IconTrustBadge {...props} />;
}

export function IconPin(props: IconProps) {
  return <IconTrustPin {...props} />;
}

export function IconLock(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 16 }, "0 0 24 24")}>
      <rect x="5" y="11" width="14" height="10" rx="2" stroke={c} strokeWidth="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke={c} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function IconPaperclip(props: IconProps) {
  const c = props.color ?? RED;
  return (
    <svg {...svgProps({ ...props, size: props.size ?? 18 }, "0 0 24 24")}>
      <path d="M8 12.5 14.5 6a3.5 3.5 0 0 1 5 5L10 20.5a5 5 0 0 1-7-7l9-9" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* —————————————————————————————————————
   MAPAS
————————————————————————————————————— */

export const statsIconMap = {
  weight: IconWeight,
  boxes: IconBoxes,
  height: IconHeight,
  calendar: IconCalendar,
} as const;

export const processIconMap = {
  diagnose: IconDiagnose,
  grip: IconGrip,
  simulate: IconSimulate,
  design: IconDesign,
  fat: IconFat,
  install: IconInstall,
  continuity: IconContinuity,
} as const;

export const continuityIconMap = {
  shield: IconShield,
  headset: IconHeadset,
  tools: IconTools,
  chart: IconChart,
  mexico: IconMexico,
} as const;

export const trustIconMap = {
  gears: IconTrustCollab,
  users: IconTrustCobots,
  robot: IconTrustRobot,
  badge: IconTrustBadge,
  pin: IconTrustPin,
} as const;