"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, MapPin, Package } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";

import { ProductThumb } from "@/components/commerce/ProductThumb";
import type { FulfillmentStage, PurchaseRecord, QuotationLine } from "@/lib/commerce-quotes";
import {
  destinationDetail,
  formatDestination,
  formatEta,
  formatMoment,
  fulfillmentLabel,
  HTL_DISPATCH_POINT,
} from "@/lib/purchase-journey";
import { availableTotal, formatMoney } from "@/lib/quote-validity";

const LOOP = 8.6;
const EASE = [0.22, 0.08, 0.2, 1] as const;

const BOX = { x: 448, y: 156, w: 214, h: 204 };
const SHOT = { x: 108, y: 186, s: 124 };
const FLAP_L_OPEN = "M448 156 L555 156 L540 108 L463 112 Z";
const FLAP_L_SHUT = "M448 156 L555 156 L555 170 L448 170 Z";
const FLAP_R_OPEN = "M555 156 L662 156 L647 112 L570 108 Z";
const FLAP_R_SHUT = "M555 156 L662 156 L662 170 L555 170 Z";

const WHEEL_R = 16;

function Wheel({ turns, seconds }: { turns: number; seconds: number }) {
  return (
    <motion.g
      animate={{ rotate: -turns * 360 }}
      transition={{ duration: seconds, ease: "linear" }}
      style={{ transformBox: "fill-box", transformOrigin: "center" }}
    >
      <circle r={WHEEL_R} fill="#141820" />
      <circle r="6" fill="#f5f5f4" />
      <path d="M-11 0 H11 M0 -11 V11" stroke="#78716c" strokeWidth="1.6" />
    </motion.g>
  );
}

function Van({ turns = 0, seconds = 0 }: { turns?: number; seconds?: number }) {
  return (
    <g>
      <ellipse cx="118" cy="104" rx="92" ry="5" fill="#0f172a" opacity="0.16" />
      <rect x="8" y="28" width="148" height="62" rx="7" fill="#0f766e" />
      <rect x="8" y="52" width="148" height="7" fill="#14b8a6" />
      <rect x="20" y="36" width="34" height="16" rx="2" fill="#115e59" />
      <rect x="60" y="36" width="34" height="16" rx="2" fill="#115e59" />
      <rect x="100" y="36" width="40" height="16" rx="2" fill="#134e4a" />
      <path d="M156 36 H206 L236 62 V90 H156 Z" fill="#134e4a" />
      <path d="M170 42 H202 L224 62 H170 Z" fill="#d1fae5" />
      <rect x="226" y="66" width="9" height="7" rx="1.5" fill="#fde68a" />
      <g transform="translate(52 90)">
        <Wheel turns={turns} seconds={seconds} />
      </g>
      <g transform="translate(188 90)">
        <Wheel turns={turns} seconds={seconds} />
      </g>
    </g>
  );
}

function PreparationScene({ line, es, live }: { line: QuotationLine | undefined; es: boolean; live: boolean }) {
  const steps = [
    { label: es ? "Separando" : "Sorting", on: [0, 0.34] },
    { label: es ? "Empacando" : "Packing", on: [0.34, 0.68] },
    { label: es ? "Etiquetando" : "Labeling", on: [0.68, 1] },
  ];
  const repeat = { duration: LOOP, repeat: Infinity, ease: EASE };
  return (
    <section className="overflow-hidden rounded-3xl border border-[#c9dbd4] bg-[#f7fbf9]">
      <div className="px-4 pb-3 pt-4 sm:px-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0f766e]">{es ? "Preparación" : "Preparation"}</p>
        <h2 className="mt-1 text-base font-semibold text-[#134e4a] sm:text-lg">
          {es ? "Tus productos se están preparando" : "Your products are being prepared"}
        </h2>
      </div>
      <div className="mx-3 overflow-hidden rounded-2xl border border-[#d5e4de] bg-[linear-gradient(180deg,#f8fbf9,#e3f0ea)] sm:mx-5">
        <svg viewBox="0 0 1000 520" className="h-auto w-full" aria-hidden>
          <ellipse cx="500" cy="78" rx="240" ry="36" fill="#ffffff" opacity="0.7" />
          <rect x="48" y="360" width="904" height="78" rx="20" fill="#d5e3dc" />
          <rect x="68" y="360" width="864" height="16" fill="#eef6f2" />
          <motion.g
            animate={live ? { x: [0, -18] } : undefined}
            transition={live ? { duration: 0.55, repeat: Infinity, ease: "linear" } : undefined}
          >
            {Array.from({ length: 28 }, (_, i) => (
              <rect key={i} x={60 + i * 36} y="392" width="8" height="28" rx="4" fill={i % 2 ? "#8ea89f" : "#6d8a81"} />
            ))}
          </motion.g>
          <rect x="68" y="384" width="864" height="3" fill="#8ea89f" />

          <g>
            <rect x="72" y="132" width="196" height="228" rx="18" fill="#ffffff" stroke="#d7e6e0" />
            <rect x="72" y="132" width="196" height="28" rx="18" fill="#f4faf7" />
            <rect x="72" y="148" width="196" height="12" fill="#f4faf7" />
            <circle cx="96" cy="146" r="4" fill="#0f766e" />
            <rect x="110" y="143" width="42" height="5" rx="2" fill="#99f6e4" />
            <path d="M108 186 H124 V202" fill="none" stroke="#0f766e" strokeWidth="3" />
            <path d="M232 186 H216 V202" fill="none" stroke="#0f766e" strokeWidth="3" />
            <path d="M108 310 H124 V294" fill="none" stroke="#0f766e" strokeWidth="3" />
            <path d="M232 310 H216 V294" fill="none" stroke="#0f766e" strokeWidth="3" />
          </g>
          {live ? (
            <motion.rect
              x="112"
              width="116"
              height="3"
              rx="1.5"
              fill="#14b8a6"
              animate={{ y: [192, 300], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut", times: [0, 0.12, 0.82, 1] }}
            />
          ) : null}

          <motion.g
            animate={
              live
                ? { x: [0, 0, 250, 372, 372, 0], y: [0, 0, 0, 0, 8, 0], opacity: [0, 1, 1, 1, 0, 0] }
                : { x: 0, y: 0, opacity: 1 }
            }
            transition={live ? { ...repeat, times: [0, 0.08, 0.42, 0.56, 0.66, 1] } : { duration: 0 }}
          >
            <rect x={SHOT.x - 4} y={SHOT.y - 4} width={SHOT.s + 8} height={SHOT.s + 8} rx="12" fill="#ffffff" />
            {line?.imageUrl ? (
              <image href={line.imageUrl} x={SHOT.x} y={SHOT.y} width={SHOT.s} height={SHOT.s} />
            ) : (
              <rect x={SHOT.x} y={SHOT.y} width={SHOT.s} height={SHOT.s} rx="10" fill="#f4f7f6" />
            )}
          </motion.g>

          <g>
            <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx="8" fill="#f4d7ae" stroke="#d2b07a" />
            <rect x={BOX.x + 14} y={BOX.y + 10} width={BOX.w - 28} height="28" rx="4" fill="#c4895a" opacity="0.45" />
            <motion.path
              fill="#fbf1df"
              stroke="#ead7b4"
              animate={live ? { d: [FLAP_L_OPEN, FLAP_L_OPEN, FLAP_L_SHUT, FLAP_L_SHUT, FLAP_L_OPEN] } : { d: FLAP_L_OPEN }}
              transition={live ? { ...repeat, times: [0, 0.58, 0.72, 0.9, 1] } : { duration: 0 }}
            />
            <motion.path
              fill="#f3ddb8"
              stroke="#e4cc9e"
              animate={live ? { d: [FLAP_R_OPEN, FLAP_R_OPEN, FLAP_R_SHUT, FLAP_R_SHUT, FLAP_R_OPEN] } : { d: FLAP_R_OPEN }}
              transition={live ? { ...repeat, times: [0, 0.6, 0.74, 0.9, 1] } : { duration: 0 }}
            />
            <motion.rect
              x={BOX.x + BOX.w / 2 - 8}
              width="16"
              rx="2"
              fill="#f8fafc"
              animate={live ? { y: [BOX.y, BOX.y, BOX.y, BOX.y, BOX.y], height: [0, 0, BOX.h - 8, BOX.h - 8, 0], opacity: [0, 0, 1, 1, 0] } : { height: 0, opacity: 0, y: BOX.y }}
              transition={live ? { ...repeat, times: [0, 0.72, 0.86, 0.92, 1] } : { duration: 0 }}
            />
            <motion.g
              style={{ transformOrigin: "555px 292px" }}
              animate={live ? { opacity: [0, 0, 1, 1, 0], scale: [0.86, 0.86, 1, 1, 0.86] } : { opacity: 0 }}
              transition={live ? { ...repeat, times: [0, 0.8, 0.9, 0.94, 1] } : { duration: 0 }}
            >
              <rect x="492" y="262" width="96" height="58" rx="4" fill="#ffffff" />
              <rect x="504" y="274" width="40" height="4" rx="2" fill="#0f766e" />
              <rect x="504" y="284" width="72" height="3" rx="1" fill="#cbd5e1" />
              <path d="M504 298 h6 v16 h-6 z M514 298 h3 v16 h-3 z M521 298 h7 v16 h-7 z M532 298 h2 v16 h-2 z M538 298 h8 v16 h-8 z" fill="#134e4a" />
            </motion.g>
          </g>

          <g>
            <rect x="752" y="168" width="176" height="192" rx="16" fill="#ffffff" stroke="#d7e6e0" />
            <rect x="768" y="186" width="144" height="52" rx="6" fill="#042f2e" />
            <rect x="782" y="200" width="72" height="6" rx="3" fill="#5eead4" />
            <rect x="782" y="214" width="46" height="4" rx="2" fill="#99f6e4" />
            <rect x="768" y="252" width="144" height="12" rx="6" fill="#e2e8f0" />
            <motion.rect
              y="252"
              height="12"
              rx="6"
              fill="#ffffff"
              animate={live ? { x: [768, 768, 768], width: [0, 0, 144] } : { width: 0 }}
              transition={live ? { ...repeat, times: [0, 0.74, 0.9] } : { duration: 0 }}
            />
            <rect x="808" y="278" width="56" height="28" rx="6" fill="#0f766e" />
          </g>
        </svg>
      </div>
      <div className="px-4 pb-4 pt-3 sm:px-5">
        <div className="h-1 overflow-hidden rounded-full bg-[#d7e6e0]">
          <motion.div
            className="h-full rounded-full bg-[#0f766e]"
            animate={live ? { width: ["8%", "28%", "62%", "100%", "100%"] } : { width: "100%" }}
            transition={live ? { ...repeat, times: [0, 0.3, 0.62, 0.9, 1] } : { duration: 0 }}
          />
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {steps.map((step) => (
            <motion.span
              key={step.label}
              className="rounded-full border border-[#d5e4de] px-2 py-1.5 text-center text-[11px] font-semibold sm:text-xs"
              animate={
                live
                  ? {
                      backgroundColor: ["#ffffff", "#0f766e", "#0f766e", "#ffffff"],
                      color: ["#134e4a", "#f8fffc", "#f8fffc", "#134e4a"],
                    }
                  : { backgroundColor: "#ffffff", color: "#134e4a" }
              }
              transition={
                live
                  ? { duration: LOOP, repeat: Infinity, times: [step.on[0], step.on[0] + 0.04, step.on[1] - 0.04, step.on[1]], ease: "linear" }
                  : { duration: 0 }
              }
            >
              {step.label}
            </motion.span>
          ))}
        </div>
      </div>
    </section>
  );
}

function DriveScene({ live }: { live: boolean }) {
  const road = 400;
  const vanY = road - 106;
  const from = -250;
  const to = 520;
  const seconds = 6;
  const turns = live ? (to - from) / (2 * Math.PI * WHEEL_R) : 0;
  return (
    <svg viewBox="0 0 1000 560" className="h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="drive-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fbf9" />
          <stop offset="62%" stopColor="#d7eee6" />
          <stop offset="100%" stopColor="#c9e3da" />
        </linearGradient>
      </defs>
      <rect width="1000" height="560" fill="url(#drive-sky)" />
      <ellipse cx="180" cy="70" rx="54" ry="14" fill="#ffffff" opacity="0.85" />
      <ellipse cx="640" cy="48" rx="36" ry="10" fill="#ffffff" opacity="0.7" />
      <path d="M0 250 C 220 210 380 290 620 230 C 800 186 900 240 1000 210 L 1000 560 L 0 560 Z" fill="#e7f4ee" />
      <path d="M0 320 C 240 280 420 360 700 310 C 840 286 920 330 1000 300 L 1000 560 L 0 560 Z" fill="#d5ebe3" />
      <g>
        <rect x="36" y="286" width="18" height="54" rx="2" fill="#ffffff" stroke="#d5e4de" />
        <rect x="58" y="264" width="26" height="76" rx="2" fill="#ffffff" stroke="#d5e4de" />
        <rect x="42" y="298" width="8" height="6" fill="#99f6e4" />
        <rect x="66" y="276" width="12" height="7" fill="#ccfbf1" />
      </g>
      <rect y={road} width="1000" height="160" fill="#73867e" />
      <rect y={road} width="1000" height="5" fill="#62746c" />
      <rect y={road - 18} width="1000" height="18" fill="#f4faf7" />
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={80 + i * 130} y={road + 48} width="46" height="5" rx="2" fill="#f8fafc" opacity="0.8" />
      ))}
      <g>
        <path d="M820 292 L868 246 L916 292 Z" fill="#0f766e" />
        <rect x="836" y="292" width="64" height={road - 292} fill="#ffffff" stroke="#d5e4de" />
        <rect x="858" y="328" width="18" height={road - 328} fill="#134e4a" />
        <circle cx="900" cy="270" r="6" fill="#0f766e" />
      </g>
      <motion.g
        initial={live ? { x: from, y: vanY } : false}
        animate={{ x: live ? to : 560, y: vanY }}
        transition={{ duration: live ? seconds : 0, ease: "linear" }}
      >
        <Van turns={turns} seconds={live ? seconds : 0} />
      </motion.g>
    </svg>
  );
}

function ArrivalScene({ line, live }: { line: QuotationLine | undefined; live: boolean }) {
  const road = 416;
  const floor = 400;
  const vanY = road - 106;
  const park = 20;
  const drive = 2.4;
  const from = -420;
  const turns = live ? (park - from) / (2 * Math.PI * WHEEL_R) : 0;
  const parcel = 64;
  const parcelY = floor - parcel;
  const cargoX = park + 48;
  const stepX = 748;
  return (
    <svg viewBox="0 0 1000 560" className="h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="arrive-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fbf9" />
          <stop offset="72%" stopColor="#d7eee6" />
        </linearGradient>
      </defs>
      <rect width="1000" height="560" fill="url(#arrive-sky)" />
      <ellipse cx="150" cy="64" rx="46" ry="13" fill="#ffffff" opacity="0.85" />
      <path d="M0 300 C 260 260 480 340 1000 280 L 1000 560 L 0 560 Z" fill="#e7f4ee" />
      <rect y={road} width="1000" height="144" fill="#73867e" />
      <rect y={road} width="1000" height="4" fill="#62746c" />
      <rect y={floor} width="1000" height={road - floor} fill="#f7fbf9" />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={70 + i * 160} y={road + 36} width="40" height="5" rx="2" fill="#f8fafc" opacity="0.8" />
      ))}
      <motion.g
        initial={live ? { x: from, y: vanY } : false}
        animate={{ x: park, y: vanY }}
        transition={{ duration: live ? drive : 0, ease: "linear" }}
      >
        <Van turns={turns} seconds={live ? drive : 0} />
      </motion.g>
      <g>
        <path d="M700 156 L812 88 L924 156 Z" fill="#0f766e" />
        <rect x="718" y="156" width="188" height={floor - 156} fill="#f8fbf9" stroke="#d5e4de" />
        <rect x="748" y="188" width="52" height="40" rx="3" fill="#ecfeff" stroke="#99f6e4" />
        <path d="M774 188 V228 M748 208 H800" stroke="#99f6e4" strokeWidth="2" />
        <motion.rect
          x="860"
          y="188"
          width="28"
          height="40"
          rx="2"
          fill="#fde68a"
          initial={live ? { opacity: 0.15 } : false}
          animate={{ opacity: 0.95 }}
          transition={{ duration: 0.3, delay: live ? drive + 1.55 : 0 }}
        />
        <motion.path
          fill="#134e4a"
          initial={{ d: "M742 248 H792 V400 H742 Z" }}
          animate={{ d: "M742 248 H748 V400 H742 Z" }}
          transition={{ duration: live ? 0.4 : 0, delay: live ? drive + 1.2 : 0, ease: EASE }}
        />
        <rect x="730" y={floor - 8} width="150" height="8" fill="#d7e6e0" />
        <circle cx="700" cy={floor - 10} r="14" fill="#6ee7b7" />
        <rect x="696" y={floor - 10} width="8" height="18" rx="2" fill="#115e59" />
      </g>
      <motion.g
        initial={false}
        animate={
          live
            ? { x: [cargoX, cargoX, cargoX, stepX], y: parcelY, opacity: [0, 0, 1, 1] }
            : { x: stepX, y: parcelY, opacity: 1 }
        }
        transition={
          live
            ? { duration: drive + 1.2, times: [0, drive / (drive + 1.2) - 0.02, drive / (drive + 1.2), 1], ease: "easeInOut" }
            : { duration: 0 }
        }
      >
        <rect width={parcel} height={parcel} rx="8" fill="#f6e3c4" stroke="#e7c89a" />
        {line?.imageUrl ? (
          <image href={line.imageUrl} x="5" y="5" width={parcel - 10} height={parcel - 10} />
        ) : (
          <rect x="5" y="5" width={parcel - 10} height={parcel - 10} rx="6" fill="#ffffff" />
        )}
      </motion.g>
      <motion.g
        initial={false}
        animate={live ? { scale: [0, 1], opacity: [0, 1] } : { scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, delay: live ? drive + 1.7 : 0, ease: EASE }}
        style={{ transformOrigin: "900px 70px" }}
      >
        <circle cx="900" cy="70" r="16" fill="#0f766e" />
        <path d="M892 70 L898 76 L910 64" fill="none" stroke="#f8fffc" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  );
}

function RouteScene({
  stage,
  line,
  origin,
  destination,
  es,
  live,
}: {
  stage: "in_transit" | "delivered";
  line: QuotationLine | undefined;
  origin: string;
  destination: string;
  es: boolean;
  live: boolean;
}) {
  const steps = [
    { key: "prep", label: es ? "Preparación" : "Preparation", done: true, current: false },
    { key: "road", label: es ? "En camino" : "On the way", done: true, current: stage === "in_transit" },
    { key: "door", label: es ? "Entregado" : "Delivered", done: stage === "delivered", current: stage === "delivered" },
  ];
  return (
    <section className="overflow-hidden rounded-3xl border border-[#c9dbd4] bg-[#f7fbf9]">
      <div className="px-4 pb-3 pt-4 sm:px-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0f766e]">
          {stage === "delivered" ? (es ? "Entrega" : "Delivery") : es ? "Ruta" : "Route"}
        </p>
        <h2 className="mt-1 text-base font-semibold text-[#134e4a] sm:text-lg">
          {stage === "delivered"
            ? es
              ? "Tu pedido llegó a su destino"
              : "Your order has reached its destination"
            : es
              ? "Tu pedido va en camino"
              : "Your order is on the way"}
        </h2>
      </div>
      <div className="mx-3 overflow-hidden rounded-2xl border border-[#d5e4de] sm:mx-5">
        {stage === "delivered" ? <ArrivalScene line={line} live={live} /> : <DriveScene live={live} />}
      </div>
      <div className="grid gap-2 px-3 py-3 sm:grid-cols-2 sm:px-5">
        <div className="rounded-2xl border border-[#e5eeea] bg-white px-3 py-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">{es ? "Salida" : "Departure"}</p>
          <p className="mt-1 text-sm leading-snug text-[#141820]">{origin}</p>
        </div>
        <div className="rounded-2xl border border-[#e5eeea] bg-white px-3 py-3">
          <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#3d4654]">
            <MapPin className="h-3 w-3" />
            {es ? "Entrega" : "Delivery"}
          </p>
          <p className="mt-1 text-sm leading-snug text-[#141820]">{destination}</p>
        </div>
      </div>
      <ol className="grid gap-2 px-3 pb-4 sm:grid-cols-3 sm:px-5">
        {steps.map((step, index) => (
          <li key={step.key} className="flex items-center gap-2 rounded-2xl border border-[#e5eeea] bg-white px-3 py-2.5">
            <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${step.done ? "bg-[#0f766e] text-white text-keep-white" : "bg-[#e5eeea] text-[#3d4654]"}`}>
              {step.done ? <Check className="h-3.5 w-3.5" /> : index + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-[#141820]">{step.label}</span>
              <span className="block text-[11px] text-[#5c6b66]">
                {step.current ? (es ? "Ahora" : "Now") : step.done ? (es ? "Listo" : "Done") : es ? "Pendiente" : "Pending"}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const JOURNEY_STEPS: FulfillmentStage[] = ["warehouse", "in_transit", "delivered"];

function StageRail({ current, es }: { current: FulfillmentStage; es: boolean }) {
  const active = JOURNEY_STEPS.indexOf(current);
  const steps = [
    {
      id: "warehouse" as const,
      label: es ? "En preparación" : "Being prepared",
      hint: es ? "HTL prepara los productos de esta compra." : "HTL is preparing the products in this purchase.",
    },
    {
      id: "in_transit" as const,
      label: es ? "En proceso de entrega" : "Out for delivery",
      hint: es ? "El pedido va hacia la dirección de entrega." : "The order is heading to the delivery address.",
    },
    {
      id: "delivered" as const,
      label: es ? "Entregada" : "Delivered",
      hint: es ? "El pedido llegó a su destino." : "The order reached its destination.",
    },
  ];
  return (
    <ol className="grid gap-2 sm:grid-cols-3">
      {steps.map((step, index) => {
        const state = index < active ? "done" : index === active ? "now" : "wait";
        return (
          <li
            key={step.id}
            className={`rounded-2xl border px-3 py-3 ${
              state === "now" ? "border-[#0f766e] bg-[#f0fdfa]" : state === "done" ? "border-[#c9dbd4] bg-[#f7fbf9]" : "border-[#e6ebf0] bg-[#f8faf9]"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                  state === "wait" ? "bg-[#e7eeeb] text-[#3d4654]" : "bg-[#0f766e] text-white text-keep-white"
                }`}
              >
                {state === "done" ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">
                {state === "now" ? (es ? "Etapa actual" : "Current stage") : state === "done" ? (es ? "Completada" : "Complete") : es ? "Siguiente" : "Next"}
              </span>
            </div>
            <p className="mt-2 text-sm font-semibold leading-snug text-[#141820]">{step.label}</p>
            <p className="mt-0.5 text-xs leading-snug text-[#3d4654]">{step.hint}</p>
          </li>
        );
      })}
    </ol>
  );
}

function CopyValue({ value, es }: { value: string; es: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        const clip = navigator.clipboard;
        if (!clip) return;
        void clip.writeText(value).then(
          () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1600);
          },
          () => undefined,
        );
      }}
      className="mt-1 inline-flex max-w-full items-center gap-2 text-left"
    >
      <span className="break-all font-mono text-sm font-semibold text-[#141820]">{value}</span>
      <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#0f766e]">
        <Copy className="h-3 w-3" />
        {copied ? (es ? "Copiada" : "Copied") : es ? "Copiar" : "Copy"}
      </span>
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#5c6b66]">{label}</p>
      {children}
    </div>
  );
}

export function PurchaseJourney({
  purchase,
  es,
  stage,
  preview,
  audience = "customer",
}: {
  purchase: PurchaseRecord;
  es: boolean;
  stage?: FulfillmentStage;
  preview?: {
    carrier?: string | null;
    tracking?: string | null;
    eta?: string | null;
    note?: string | null;
  };
  audience?: "customer" | "staff";
}) {
  const reduced = useReducedMotion() ?? false;
  const current = stage ?? purchase.fulfillmentStage;
  const carrier = (preview?.carrier !== undefined ? preview.carrier : purchase.fulfillmentCarrier)?.trim() || null;
  const tracking = (preview?.tracking !== undefined ? preview.tracking : purchase.fulfillmentTracking)?.trim() || null;
  const eta = formatEta(preview?.eta !== undefined ? preview.eta : purchase.fulfillmentEta, es);
  const note = (preview?.note !== undefined ? preview.note : purchase.fulfillmentNote)?.trim() || null;
  const quote = purchase.quotation;
  const lines = quote?.lines ?? [];
  const priced = availableTotal(lines);
  const destination = formatDestination(quote?.shipping, es);
  const place = destinationDetail(quote?.shipping, es);
  const live = !reduced;
  const pricedCount = lines.filter((line) => line.availability === "available" && line.unitPrice != null).length;
  const excluded = lines.length - pricedCount;
  const units = lines.reduce((sum, line) => sum + (Number.isFinite(line.qty) ? line.qty : 0), 0);
  const paid = formatMoment(purchase.paidAt, es);
  const updated = formatMoment(purchase.fulfillmentUpdatedAt, es);
  const hasShipment = Boolean(carrier || tracking || eta);

  return (
    <div className="space-y-4">
      {current === "warehouse" ? (
        <PreparationScene line={lines[0]} es={es} live={live} />
      ) : (
        <RouteScene stage={current} line={lines[0]} origin={HTL_DISPATCH_POINT} destination={destination} es={es} live={live} />
      )}

      <section className="overflow-hidden rounded-3xl border border-[#e6ebf0] bg-white">
        <div className="border-b border-[#eef2f0] bg-[linear-gradient(180deg,#f4faf7,#ffffff)] px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0f766e]">
                {es ? "Compra verificada" : "Verified purchase"}
              </p>
              <h2 className="mt-1 break-all font-mono text-xl font-semibold tracking-tight text-[#141820] sm:text-[1.65rem]">
                {purchase.publicCode}
              </h2>
              <p className="mt-1 text-sm text-[#3d4654]">
                {quote ? (es ? `Cotización ${quote.publicCode}` : `Quote ${quote.publicCode}`) : fulfillmentLabel(current, es)}
                {place.recipient ? ` · ${place.recipient}` : ""}
              </p>
            </div>
            <div className="rounded-2xl border border-[#c9dbd4] bg-white px-4 py-3 lg:min-w-[15rem] lg:text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">{es ? "Total de la compra" : "Purchase total"}</p>
              <p className="mt-1 font-mono text-2xl font-semibold leading-none text-[#141820]">{formatMoney(priced.amount, priced.currency)}</p>
              <p className="mt-1 text-xs text-[#5c6b66]">
                {pricedCount} {es ? (pricedCount === 1 ? "línea con precio" : "líneas con precio") : pricedCount === 1 ? "priced line" : "priced lines"}
                {excluded > 0 ? ` · ${excluded} ${es ? "fuera del total" : "excluded"}` : ""}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3 px-4 py-4 sm:px-5">
          <StageRail current={current} es={es} />

          <div className="grid gap-3 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#e6ebf0] bg-[#f8fbf9] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5c6b66]">{es ? "Recorrido" : "Route"}</p>
              <div className="mt-3 flex gap-3">
                <div className="flex w-3 flex-col items-center">
                  <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-[#0f766e]" />
                  <span className="mt-1 w-px flex-1 bg-[#c9dbd4]" />
                </div>
                <div className="min-w-0 pb-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">{es ? "Sale de" : "Leaves"}</p>
                  <p className="mt-0.5 text-sm font-semibold leading-snug text-[#141820]">{HTL_DISPATCH_POINT}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0f766e]" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#3d4654]">{es ? "Llega a" : "Arrives at"}</p>
                  {place.recipient ? <p className="mt-0.5 text-sm font-semibold leading-snug text-[#141820]">{place.recipient}</p> : null}
                  {place.street ? <p className="text-sm leading-snug text-[#141820]">{place.street}</p> : null}
                  {place.locality ? <p className="text-sm leading-snug text-[#3d4654]">{place.locality}</p> : null}
                  {!place.street && !place.locality ? <p className="mt-0.5 text-sm leading-snug text-[#141820]">{place.summary}</p> : null}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6ebf0] p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5c6b66]">{es ? "Envío" : "Shipment"}</p>
                {updated ? <p className="text-right text-[11px] text-[#5c6b66]">{es ? `Actualizado ${updated}` : `Updated ${updated}`}</p> : null}
              </div>
              {hasShipment ? (
                <div className="mt-3 grid gap-3">
                  {carrier ? (
                    <Field label={es ? "Paquetería" : "Carrier"}>
                      <p className="mt-1 text-sm font-semibold text-[#141820]">{carrier}</p>
                    </Field>
                  ) : null}
                  {tracking ? (
                    <Field label={es ? "Guía" : "Tracking"}>
                      <CopyValue value={tracking} es={es} />
                    </Field>
                  ) : null}
                  {eta ? (
                    <Field label={es ? "Llegada estimada" : "Estimated arrival"}>
                      <p className="mt-1 text-sm font-semibold text-[#141820]">{eta}</p>
                    </Field>
                  ) : null}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-relaxed text-[#3d4654]">
                  {es
                    ? "HTL todavía no publica paquetería, guía ni fecha. Esta compra se actualiza aquí mismo."
                    : "HTL has not published a carrier, tracking number, or date yet. This purchase updates right here."}
                </p>
              )}
            </div>
          </div>

          {note ? (
            <div className="rounded-2xl border border-[#c9dbd4] bg-[#f4faf7] px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0f766e]">{es ? "Nota de HTL" : "Note from HTL"}</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#134e4a]">{note}</p>
            </div>
          ) : null}

          <div className="flex flex-col gap-2 border-t border-[#eef2f0] pt-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs leading-relaxed text-[#5c6b66]">
              {paid ? (es ? `Pago confirmado el ${paid}.` : `Payment confirmed on ${paid}.`) : es ? "Pago confirmado." : "Payment confirmed."}
            </p>
            {audience === "customer" ? (
              <Link href="/cuenta/panel/ordenes" className="text-sm font-semibold text-[#0f766e]">
                {es ? "La confirmación de orden está en Facturas" : "The order confirmation is in Invoices"}
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-3xl border border-[#e6ebf0] bg-white">
        <div className="flex items-end justify-between gap-3 border-b border-[#eef2f0] px-4 py-4 sm:px-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#5c6b66]">{es ? "Productos" : "Products"}</p>
            <h3 className="mt-1 text-base font-semibold text-[#141820]">{es ? "Lo que incluye esta compra" : "What this purchase includes"}</h3>
          </div>
          <p className="text-right text-xs font-semibold text-[#5c6b66]">
            {lines.length} {es ? (lines.length === 1 ? "producto" : "productos") : lines.length === 1 ? "product" : "products"}
            {units > 0 ? ` · ${units} ${es ? (units === 1 ? "pieza" : "piezas") : units === 1 ? "piece" : "pieces"}` : ""}
          </p>
        </div>
        <ul>
          {lines.map((line) => {
            const on = line.availability === "available" && line.unitPrice != null;
            const lineTotal = on ? line.unitPrice! * line.qty : 0;
            const code = [line.brand, line.mpn].filter(Boolean).join(" · ");
            return (
              <li key={line.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 border-b border-[#eef2f0] px-4 py-3 last:border-b-0 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:px-5">
                <ProductThumb src={line.imageUrl} alt={line.name} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold leading-snug text-[#141820]">{line.name}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${on ? "bg-[#f0fdfa] text-[#0f766e]" : "bg-[#f4f4f5] text-[#3d4654]"}`}>
                      {on ? (es ? "En el total" : "In the total") : es ? "Fuera del total" : "Excluded"}
                    </span>
                  </div>
                  {code ? <p className="mt-0.5 break-all font-mono text-[11px] text-[#5c6b66]">{code}</p> : null}
                  {line.sku ? <p className="break-all font-mono text-[11px] text-[#5c6b66]">SKU {line.sku}</p> : null}
                  <p className="mt-1 text-xs text-[#3d4654]">
                    {on
                      ? `${line.qty} × ${formatMoney(line.unitPrice!, line.currency)}`
                      : es
                        ? "No disponible. Permanece en la compra y no entra al total."
                        : "Unavailable. It stays on the purchase and is left out of the total."}
                  </p>
                  {line.adminNote ? <p className="mt-1 text-xs leading-relaxed text-[#134e4a]">{line.adminNote}</p> : null}
                </div>
                <p className="col-start-2 font-mono text-sm font-semibold text-[#141820] sm:col-start-auto sm:text-right">
                  {on ? formatMoney(lineTotal, line.currency) : "—"}
                </p>
              </li>
            );
          })}
          {lines.length === 0 ? (
            <li className="flex items-center gap-2 px-4 py-6 text-sm text-[#5c6b66] sm:px-5">
              <Package className="h-4 w-4" />
              {es ? "Esta compra no tiene productos." : "This purchase has no products."}
            </li>
          ) : null}
        </ul>
        {lines.length > 0 ? (
          <div className="flex items-center justify-between gap-3 bg-[#f8fbf9] px-4 py-3 sm:px-5">
            <p className="text-xs text-[#5c6b66]">{es ? "Suma de las líneas con precio" : "Sum of the priced lines"}</p>
            <p className="font-mono text-sm font-semibold text-[#141820]">{formatMoney(priced.amount, priced.currency)}</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
