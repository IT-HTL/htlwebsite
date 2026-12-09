import type { BlogPost } from "@/data/blog-types";
import { htlReportPosts } from "@/data/htl-report-posts";
import { buildReportBodyFromSections } from "@/lib/blog-report-utils";

const htlReportsWithBody: BlogPost[] = htlReportPosts.map((post) => ({
  ...post,
  body: {
    es: buildReportBodyFromSections(post.reportSections ?? [], "es"),
    en: buildReportBodyFromSections(post.reportSections ?? [], "en"),
  },
}));

/** Publicaciones locales (CMS / MDX futuro). */
export const localBlogPosts: BlogPost[] = [
  {
    id: "local-expo-pack-2026",
    source: "local",
    category: "events",
    bentoSize: "featured",
    title: {
      es: "HTL en Expo Pack Guadalajara 2026",
      en: "HTL at Expo Pack Guadalajara 2026",
    },
    excerpt: {
      es: "Demostraciones en vivo de AMR MiR, estaciones colaborativas UR y simulación RoboDK para líneas de empaque.",
      en: "Live demos of MiR AMRs, UR collaborative stations and RoboDK simulation for packaging lines.",
    },
    body: {
      es: "Visítanos en Expo Pack Guadalajara 2026. Tendremos demostraciones en vivo de AMR MiR, estaciones colaborativas Universal Robots y simulación con RoboDK orientada a líneas de empaque y logística interna.\n\nNuestro equipo de integración estará disponible para revisar casos de uso, tiempos de retorno y rutas de capacitación certificada.",
      en: "Visit us at Expo Pack Guadalajara 2026. We will run live demos of MiR AMRs, Universal Robots collaborative stations and RoboDK simulation focused on packaging lines and internal logistics.\n\nOur integration team will be available to discuss use cases, ROI and certified training paths.",
    },
    publishedAt: "2026-05-18",
    imageUrl: "/Resources_Videos_and_Images/MiR products/mir600.png",
    ctaHref: "/contacto",
  },
  {
    id: "local-core-training-q2",
    source: "local",
    category: "certifications",
    bentoSize: "compact",
    title: {
      es: "Nueva cohorte Core & Service Training",
      en: "New Core & Service Training cohort",
    },
    excerpt: {
      es: "Inscripciones abiertas para el programa presencial de mantenimiento y puesta en marcha de cobots UR.",
      en: "Registration open for the in-person UR cobot commissioning and maintenance program.",
    },
    body: {
      es: "Abrimos inscripciones para la nueva cohorte del programa Core & Service Training de Universal Robots.\n\nIncluye puesta en marcha, mantenimiento preventivo, resolución de fallas frecuentes y buenas prácticas de seguridad en aplicaciones colaborativas.",
      en: "Registration is open for the new Universal Robots Core & Service Training cohort.\n\nThe program covers commissioning, preventive maintenance, common troubleshooting and safety best practices for collaborative applications.",
    },
    publishedAt: "2026-04-02",
    certificationCapacity: 16,
    ctaHref: "/servicios/training-center",
  },
  {
    id: "local-amr-case-study",
    source: "local",
    category: "htl-news",
    bentoSize: "compact",
    title: {
      es: "Caso de éxito: AMR en planta automotriz",
      en: "Success story: AMR in automotive plant",
    },
    excerpt: {
      es: "Reducción del 32 % en tiempos de entrega interna con flota MiR y software de orquestación.",
      en: "32% reduction in internal delivery times with a MiR fleet and orchestration software.",
    },
    body: {
      es: "Implementamos una flota MiR con orquestación de misiones para optimizar entregas internas en una planta automotriz.\n\nEl resultado fue una reducción del 32 % en tiempos de entrega, menor congestión en pasillos compartidos y trazabilidad de movimientos en tiempo real.",
      en: "We deployed a MiR fleet with mission orchestration to optimize internal deliveries at an automotive plant.\n\nThe result was a 32% reduction in delivery times, less congestion in shared aisles and real-time movement traceability.",
    },
    publishedAt: "2026-03-14",
    imageUrl: "/Resources_Videos_and_Images/MiR products/mir1350.png",
    imageUrls: ["/Resources_Videos_and_Images/MiR products/mir1350.png"],
    ctaHref: "/soluciones/collaborative-station",
  },
  {
    id: "local-robodk-webinar",
    source: "local",
    category: "events",
    bentoSize: "compact",
    title: {
      es: "Webinar: validación de celdas con RoboDK",
      en: "Webinar: cell validation with RoboDK",
    },
    excerpt: {
      es: "Sesión en línea sobre programación fuera de línea y reducción de paros en puesta en marcha.",
      en: "Online session on offline programming and shorter commissioning downtime.",
    },
    body: {
      es: "Sesión en línea sobre validación de celdas robotizadas con RoboDK: programación fuera de línea, detección temprana de interferencias y reducción de paros en puesta en marcha.",
      en: "Online session on robotic cell validation with RoboDK: offline programming, early interference detection and shorter commissioning downtime.",
    },
    publishedAt: "2026-02-20",
    ctaHref: "/soluciones/robodk",
  },
  {
    id: "local-advanced-cert",
    source: "local",
    category: "certifications",
    bentoSize: "compact",
    title: {
      es: "Certificación Advanced Troubleshoot UR",
      en: "UR Advanced Troubleshoot certification",
    },
    excerpt: {
      es: "Programa avanzado para equipos de soporte que ya completaron Core & Service.",
      en: "Advanced track for support teams who completed Core & Service.",
    },
    body: {
      es: "Programa avanzado de troubleshooting para equipos de soporte que ya completaron Core & Service Training.\n\nProfundiza en diagnóstico, reemplazo de componentes críticos y estrategias de recuperación rápida en producción.",
      en: "Advanced troubleshooting program for support teams who already completed Core & Service Training.\n\nIt covers diagnostics, critical component replacement and fast recovery strategies in production.",
    },
    publishedAt: "2026-01-08",
    certificationCapacity: 8,
    ctaHref: "/servicios/training-center",
  },
  ...htlReportsWithBody,
];
