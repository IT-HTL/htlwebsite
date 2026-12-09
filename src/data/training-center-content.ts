/**
 * Datos del layout bento para `/servicios/training-center`.
 *
 * Tipos compartidos (`BentoCell`, icon ids) también los consume
 * `collaborative-station-content` para reutilizar el mismo grid renderer.
 */

import type { Locale } from "@/data/navigation";
import { PARTNER_MIR_HREF, PARTNER_UR_HREF } from "@/data/navigation";

export type BentoIconId =
  | "book"
  | "layers"
  | "wrench"
  | "monitor"
  | "users"
  | "arrowRight"
  | "flame"
  | "scan"
  | "packageOpen"
  | "nut"
  | "boxes"
  | "tag";

export type BentoVariant = "default" | "accent" | "ember" | "violet";

export type BentoCell = {
  id: string;
  gridClass: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  bullets?: Record<Locale, string[]>;
  icon: BentoIconId;
  variant: BentoVariant;
  isCta?: boolean;
  ctaLinks?: { href: string; label: Record<Locale, string> }[];
};

export const trainingIntro: Record<Locale, string> = {
  es: "Capacitación aplicada para que tu equipo domine el robot, no al revés. Rutas modulares desde operación diaria hasta diagnóstico avanzado.",
  en: "Hands-on training so your team masters the robot—not the other way around. Modular paths from daily ops to advanced diagnostics.",
};

export const trainingCenterCells: BentoCell[] = [
  {
    id: "core-service",
    gridClass: "md:col-span-2 md:row-span-2",
    icon: "book",
    variant: "accent",
    title: {
      es: "Core & Service Training",
      en: "Core & service training",
    },
    description: {
      es: "Formación base para operación segura, mantenimiento preventivo y mejores prácticas con AMR y cobots en planta.",
      en: "Foundational training for safe operation, preventive maintenance and best practices with AMRs and cobots on the shop floor.",
    },
    bullets: {
      es: [
        "Arranque y homing, modos de operación",
        "Rutinas típicas y cambio de herramientas",
        "Checklists de turno y documentación viva",
      ],
      en: [
        "Startup & homing, operating modes",
        "Typical routines and tool changes",
        "Shift checklists and living documentation",
      ],
    },
  },
  {
    id: "advanced",
    gridClass: "md:col-span-2",
    icon: "layers",
    variant: "default",
    title: {
      es: "Advanced Training",
      en: "Advanced training",
    },
    description: {
      es: "Profundiza en optimización de ciclos, integración con PLC/MES y ajuste fino de parámetros para throughput estable.",
      en: "Go deeper on cycle optimization, PLC/MES integration and fine-tuning for stable throughput.",
    },
  },
  {
    id: "troubleshoot",
    gridClass: "md:col-span-2",
    icon: "wrench",
    variant: "ember",
    title: {
      es: "Troubleshoot Training",
      en: "Troubleshooting training",
    },
    description: {
      es: "Metodología estructurada de diagnóstico: alarmas, logs, seguridad funcional y escalamiento con soporte HTL.",
      en: "Structured diagnostics: alarms, logs, functional safety and escalation with HTL support.",
    },
  },
  {
    id: "sim-lab",
    gridClass: "md:col-span-2",
    icon: "monitor",
    variant: "violet",
    title: {
      es: "Laboratorio & RoboDK",
      en: "Lab & RoboDK",
    },
    description: {
      es: "Ejercicios guiados en digital twin y validación offline antes de ocupar línea física.",
      en: "Guided digital twin exercises and offline validation before touching the real line.",
    },
  },
  {
    id: "instructors",
    gridClass: "md:col-span-2",
    icon: "users",
    variant: "default",
    title: {
      es: "Instructores certificados",
      en: "Certified instructors",
    },
    description: {
      es: "Equipo con experiencia en integración real y normativa (ISO 13849, NOM-036 STPS donde aplique).",
      en: "Team with real integration experience and relevant standards (ISO 13849, NOM-036 STPS as applicable).",
    },
  },
  {
    id: "cta-training",
    gridClass: "md:col-span-4",
    icon: "arrowRight",
    variant: "accent",
    isCta: true,
    title: {
      es: "Agenda una cohorte o clase in-company",
      en: "Schedule a cohort or in-company class",
    },
    description: {
      es: "Diseñamos el plan por roles (operadores, mantenimiento, ingeniería) y por tecnología MiR / Universal Robots / Robotiq.",
      en: "We design the plan by role (operators, maintenance, engineering) and by MiR / Universal Robots / Robotiq stack.",
    },
    ctaLinks: [
      {
        href: PARTNER_MIR_HREF,
        label: {
          es: "MiR",
          en: "MiR",
        },
      },
      {
        href: PARTNER_UR_HREF,
        label: {
          es: "Universal Robots",
          en: "Universal Robots",
        },
      },
      {
        href: "/partners/robotiq",
        label: { es: "Robotiq", en: "Robotiq" },
      },
    ],
  },
];
