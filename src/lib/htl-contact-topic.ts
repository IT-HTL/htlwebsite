/**
 * Tema del aviso de contacto. Solo páginas HTL; TME, cuenta y admin quedan fuera.
 */

import type { ContactInterestKey } from "@/data/contact-content";
import { normalizePathname, type Locale } from "@/lib/locale-path";

export type HtlContactContext = {
  topic: string;
  interest: ContactInterestKey;
  /** En notas del blog, el título real llega después de pintar la página. */
  refineFromTitle?: boolean;
};

const PATH_TOPICS: Record<string, Record<Locale, string>> = {
  "/": { es: "nuestras soluciones", en: "our solutions" },
  "/sobre-nosotros": { es: "HTL", en: "HTL" },
  "/blog": { es: "el blog", en: "the blog" },
  "/documentacion": { es: "documentación", en: "documentation" },
  "/recursos/calculadora-roi": {
    es: "la calculadora de ROI",
    en: "the ROI calculator",
  },
  "/servicios/htl-expert-services": {
    es: "HTL Expert Services",
    en: "HTL Expert Services",
  },
  "/servicios/simulations-capability": {
    es: "Simulations / Capability",
    en: "Simulations / Capability",
  },
  "/servicios/training-center": {
    es: "Training Center",
    en: "Training Center",
  },
  "/servicios/gsi": { es: "GSI", en: "GSI" },
  "/soluciones/paletizadores": { es: "paletizadores", en: "palletizing" },
  "/soluciones/internal-logistics": {
    es: "logística interna",
    en: "internal logistics",
  },
  "/soluciones/collaborative-station": {
    es: "Collaborative Station",
    en: "Collaborative Station",
  },
  "/soluciones/robodk": { es: "RoboDK", en: "RoboDK" },
  "/soluciones/mobile-cobots": { es: "Mobile Cobots", en: "Mobile Cobots" },
  "/soluciones/pallet-lift": { es: "Pallet Lift", en: "Pallet Lift" },
  "/soluciones/pick-and-place": { es: "Pick and Place", en: "Pick and Place" },
  "/partners/teradyne-robotics": {
    es: "Teradyne Robotics",
    en: "Teradyne Robotics",
  },
  "/partners/mir": { es: "MiR", en: "MiR" },
  "/partners/universal-robots": {
    es: "Universal Robots",
    en: "Universal Robots",
  },
  "/partners/robotiq": { es: "Robotiq", en: "Robotiq" },
  "/partners/wheel-me": { es: "wheel.me", en: "wheel.me" },
};

const SLUG_TOPICS: Record<string, string> = {
  "mir-250": "MiR250",
  "mir-600": "MiR600",
  "mir-1350": "MiR1350",
  "mir-1200-palletjack": "MiR1200 Pallet Jack",
  "mir-250-shelf-carrier": "MiR250 Shelf Carrier",
  "mir-250-hook": "MiR250 Hook",
  "mir-600-pallet-lift": "MiR Pallet Lift 600",
  "mir-1350-pallet-lift": "MiR Pallet Lift 1350",
  "mir-600-eu-pallet-lift": "MiR600 EU Pallet Lift",
  "mir-1350-eu-pallet-lift": "MiR1350 EU Pallet Lift",
  "mir-600-shelf-lift": "MiR600 Shelf Lift",
  "mir-1350-shelf-lift": "MiR1350 Shelf Lift",
  "mir-charge-48v": "MiR Charge 48V",
  "mir-fleet": "MiR Fleet",
  "mc250-7e": "MC250-7",
  "mc250-12e": "MC250-12",
  "mc250-16e": "MC250-16",
  "mc250-15": "MC250-15",
  "mc250-8-long": "MC250-8 Long",
  "mc600-20": "MC600-20",
  "mc600-30": "MC600-30",
  "ur-ur3e": "UR3e",
  "ur-ur7e": "UR7e",
  "ur-ur12e": "UR12e",
  "ur-ur16e": "UR16e",
  "ur-ur8-long": "UR8 Long",
  "ur-ur15": "UR15",
  "ur-ur18": "UR18",
  "ur-ur20": "UR20",
  "ur-ur30": "UR30",
  "ur-ur10g-1750": "UR10g-1750",
  "ur-ur17g-1300": "UR17g-1300",
  "ur-ur18g-950": "UR18g-950",
  "robotiq-hand-e": "Hand-E",
  "robotiq-2f-85": "2F-85",
  "robotiq-epick": "EPick",
  "robotiq-powerpick": "PowerPick",
  "robotiq-ft-300-s": "FT 300-S",
  "robotiq-palletizing": "Palletizing Solutions",
  "robotiq-machine-tending": "Machine Tending Solution",
  "robotiq-screwdriving": "Screwdriving Solution",
  "robotiq-sanding-kit": "Sanding Kit",
};

const HTL_SECTIONS = ["/productos/", "/soluciones/", "/partners/", "/servicios/", "/blog/"];

function canonicalPath(pathname: string): string {
  const path = normalizePathname(pathname);
  if (path === "/en") return "/";
  if (path === "/en/about") return "/sobre-nosotros";
  if (path === "/en/contact") return "/contacto";
  if (path === "/en/documentation") return "/documentacion";
  if (path === "/en/resources/roi-calculator") return "/recursos/calculadora-roi";
  if (path === "/en/blog" || path.startsWith("/en/blog/")) {
    return `/blog${path.slice("/en/blog".length)}`;
  }
  if (path.startsWith("/en/")) return path.slice(3);
  return path;
}

function excluded(path: string): boolean {
  return (
    path === "/contacto" ||
    path.startsWith("/electronic-components") ||
    path.startsWith("/admin") ||
    path.startsWith("/cuenta") ||
    path.startsWith("/account")
  );
}

function prettySlug(slug: string): string {
  if (slug.startsWith("mir-")) {
    const [head, ...rest] = slug.slice(4).split("-");
    const brand = /^\d/.test(head) ? `MiR${head}` : `MiR ${head}`;
    const tail = rest
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
    return tail ? `${brand} ${tail}` : brand;
  }
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function interestFor(path: string, slug = ""): ContactInterestKey {
  const key = `${path} ${slug}`;
  if (key.includes("training")) return "training";
  if (key.includes("robodk") || key.includes("simulation")) return "simulation";
  if (
    key.includes("paletiz") ||
    key.includes("palletiz") ||
    slug.includes("palletizing")
  ) {
    return "palletizers";
  }
  if (
    key.includes("collaborative") ||
    key.includes("pick-and-place") ||
    key.includes("universal-robots") ||
    key.includes("robotiq") ||
    key.includes("mobile-cobots") ||
    slug.startsWith("ur-") ||
    slug.startsWith("robotiq") ||
    slug.startsWith("mc")
  ) {
    return "cobots";
  }
  if (
    key.includes("internal-logistics") ||
    key.includes("pallet-lift") ||
    key.includes("/partners/mir") ||
    key.includes("wheel") ||
    slug.startsWith("mir-")
  ) {
    return "amr";
  }
  return "other";
}

export function htlContactPrompt(topic: string, locale: Locale): string {
  return locale === "es"
    ? `Contactar a HTL sobre ${topic}`
    : `Contact HTL about ${topic}`;
}

export function htlContactContext(
  pathname: string | null | undefined,
  locale: Locale,
): HtlContactContext | null {
  if (!pathname) return null;
  const path = canonicalPath(pathname);
  if (excluded(path)) return null;

  const listed = PATH_TOPICS[path];
  if (listed) return { topic: listed[locale], interest: interestFor(path) };

  const slash = path.lastIndexOf("/");
  if (slash <= 0) return null;
  const section = path.slice(0, slash + 1);
  if (!HTL_SECTIONS.includes(section)) return null;

  if (section === "/blog/") {
    return {
      topic: locale === "es" ? "esta publicación" : "this article",
      interest: interestFor(path),
      refineFromTitle: true,
    };
  }

  const slug = decodeURIComponent(path.slice(slash + 1));
  if (!slug) return null;
  return {
    topic: SLUG_TOPICS[slug] ?? prettySlug(slug),
    interest: interestFor(path, slug),
  };
}
