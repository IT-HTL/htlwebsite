"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";
import {
  PALLETIZER_EVALUATION_HREF,
  scrollToPalletizerEvaluation,
} from "@/lib/palletizer-scroll";

const ease = [0.22, 1, 0.36, 1] as const;
const RED = "#C41E24";
const LINE = "#C8C8C8";

type LabelPosition =
  | "right"
  | "leftBelow"
  | "bottom"
  | "rightBelow";

type Hotspot = {
  anchorX: number;
  anchorY: number;
  badgeX: number;
  badgeY: number;
  labelPosition: LabelPosition;
  labelW: number;
};

/**
 * Coordenadas calibradas específicamente para reproducir
 * la disposición del mockup de referencia.
 *
 * El sistema trabaja sobre un overlay 100 × 100 que coincide
 * exactamente con el contenedor 2:1 de eol-cell.webp.
 *
 * anchorX/Y = punto de origen de la línea sobre la maquinaria.
 * badgeX/Y  = posición del círculo rojo numerado.
 */
const HOTSPOTS: Hotspot[] = [
  // 1 — Robotiq PE20 + UR20
  {
    anchorX: 59.5,
    anchorY: 9.5,
    badgeX: 69.2,
    badgeY: 9.5,
    labelPosition: "right",
    labelW: 128,
  },

  // 2 — Conveyor HTL a medida
  {
    anchorX: 59.5,
    anchorY: 25,
    badgeX: 70.7,
    badgeY: 25,
    labelPosition: "right",
    labelW: 122,
  },

  // 3 — EOAT diseñado para el producto
  {
    anchorX: 66.5,
    anchorY: 43.5,
    badgeX: 72.8,
    badgeY: 43.5,
    labelPosition: "right",
    labelW: 126,
  },

  // 4 — Detección y posicionamiento
  {
    anchorX: 34,
    anchorY: 36.5,
    badgeX: 16.8,
    badgeY: 36.5,
    labelPosition: "leftBelow",
    labelW: 118,
  },

  // 5 — Seguridad funcional
  {
    anchorX: 14.5,
    anchorY: 63.5,
    badgeX: 6.2,
    badgeY: 63.5,
    labelPosition: "leftBelow",
    labelW: 105,
  },

  // 6 — PLC, HMI e interfaces
  {
    anchorX: 44.5,
    anchorY: 70,
    badgeX: 45,
    badgeY: 83.2,
    labelPosition: "bottom",
    labelW: 105,
  },

  // 7 — Una o dos zonas de pallet
  {
    anchorX: 60.8,
    anchorY: 75,
    badgeX: 68.8,
    badgeY: 83.2,
    labelPosition: "rightBelow",
    labelW: 118,
  },
];

function CalloutLabel({
  text,
  position,
  width,
}: {
  text: string;
  position: LabelPosition;
  width: number;
}) {
  const base =
    "absolute whitespace-normal font-semibold leading-[1.22] text-[#161616]";

  if (position === "right") {
    return (
      <span
        className={`${base} left-[calc(50%+14px)] top-1/2 -translate-y-1/2 text-left text-[11px] xl:text-xs`}
        style={{ width }}
      >
        {text}
      </span>
    );
  }

  if (position === "leftBelow") {
    return (
      <span
        className={`${base} right-[calc(50%+3px)] top-[calc(50%+12px)] text-right text-[11px] xl:text-xs`}
        style={{ width }}
      >
        {text}
      </span>
    );
  }

  if (position === "bottom") {
    return (
      <span
        className={`${base} left-1/2 top-[calc(50%+14px)] -translate-x-1/2 text-center text-[11px] xl:text-xs`}
        style={{ width }}
      >
        {text}
      </span>
    );
  }

  return (
    <span
      className={`${base} left-[calc(50%+14px)] top-[calc(50%+4px)] text-left text-[11px] xl:text-xs`}
      style={{ width }}
    >
      {text}
    </span>
  );
}

export function EndOfLineSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = palletizerLanding.endOfLine;

  return (
    <section className="overflow-hidden bg-white px-4 py-10 text-[#1a1a1a] sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto grid min-w-0 max-w-[1440px] items-center gap-8 lg:grid-cols-[minmax(0,0.31fr)_minmax(0,0.69fr)] lg:gap-7">

        {/* =====================================================
            TEXTO
        ====================================================== */}

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, ease }}
          className="relative z-10"
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C41E24] sm:text-xs">
            {t.eyebrow[L]}
          </p>

          <h2 className="mt-3 font-display text-[clamp(1.5rem,2.25vw,2.3rem)] font-bold leading-[1.12] tracking-tight text-[#111]">
            {t.titleLines[L].map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>

          {t.bodyParagraphs[L].map((para, i) => (
            <p
              key={para}
              className={`max-w-[430px] text-sm leading-relaxed text-[#333] sm:text-[15px] ${
                i === 0 ? "mt-4" : "mt-3"
              }`}
            >
              {para}
            </p>
          ))}

          <p className="mt-6 text-sm leading-relaxed text-[#333]">
            {t.higherLoadQ[L]}{" "}
            <a
              href={PALLETIZER_EVALUATION_HREF}
              onClick={scrollToPalletizerEvaluation}
              className="font-semibold text-[#C41E24] transition-colors hover:text-[#a5191e] hover:underline"
            >
              {t.higherLoad[L]}
            </a>
          </p>
        </motion.div>

        {/* =====================================================
            IMAGEN + CALLOUTS
        ====================================================== */}

        <motion.div
          className="relative min-w-0"
          initial={reduce ? false : { opacity: 0, scale: 0.985 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease }}
        >
          <div className="relative aspect-[2/1] w-full overflow-hidden lg:overflow-visible">

            {/* MAQUINARIA */}
            <Image
              src={palletizerLanding.media.eolCell}
              alt={
                L === "es"
                  ? "Celda colaborativa de paletizado de fin de línea HTL"
                  : "HTL collaborative end-of-line palletizing cell"
              }
              fill
              priority={false}
              className="object-contain object-center"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 92vw, 69vw"
            />

            {/* =================================================
                LÍNEAS DE REFERENCIA
                No dibujamos puntos rojos sobre la máquina.
                Las líneas terminan directamente bajo el badge.
            ================================================== */}

            <svg
              className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {HOTSPOTS.map((h, i) => (
                <line
                  key={i}
                  x1={h.anchorX}
                  y1={h.anchorY}
                  x2={h.badgeX}
                  y2={h.badgeY}
                  stroke={LINE}
                  strokeWidth="0.85"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>

            {/* =================================================
                BADGES + TEXTO
            ================================================== */}

            <ul className="pointer-events-none absolute inset-0 hidden lg:block">
              {t.annotations.map((a, i) => {
                const h = HOTSPOTS[i];

                if (!h) return null;

                return (
                  <li
                    key={a.n}
                    className="absolute"
                    style={{
                      left: `${h.badgeX}%`,
                      top: `${h.badgeY}%`,
                      zIndex: 20 + i,
                    }}
                  >
                    {/* Número */}
                    <span
                      className="
                        text-keep-white
                        absolute
                        flex
                        h-[21px]
                        w-[21px]
                        -translate-x-1/2
                        -translate-y-1/2
                        items-center
                        justify-center
                        rounded-full
                        text-[9px]
                        font-bold
                        leading-none
                        text-white
                        shadow-[0_0_0_1px_rgba(196,30,36,0.03)]
                        lg:h-[23px]
                        lg:w-[23px]
                        lg:text-[10px]
                      "
                      style={{ backgroundColor: RED }}
                    >
                      {a.n}
                    </span>

                    {/* Descripción */}
                    <CalloutLabel
                      text={a.label[L]}
                      position={h.labelPosition}
                      width={h.labelW}
                    />
                  </li>
                );
              })}
            </ul>
          </div>

          {/* =====================================================
              MOBILE
          ====================================================== */}

          <ul className="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:hidden">
            {t.annotations.map((a) => (
              <li
                key={a.n}
                className="flex items-start gap-2.5 text-[13px] leading-[1.4] text-[#2b2b2b] sm:text-sm"
              >
                <span
                  className="text-keep-white flex h-[23px] w-[23px] shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: RED }}
                >
                  {a.n}
                </span>

                <span className="pt-[2px] font-medium">
                  {a.label[L]}
                </span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}