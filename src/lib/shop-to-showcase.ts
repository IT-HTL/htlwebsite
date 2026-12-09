/**
 * Convierte productos del marketplace (`EcShopProduct`) al formato `ShowcaseRobot`
 * usado en `/partners/mir` y `/partners/universal-robots`.
 */

import { ecMirShopCatalog } from "@/data/ec-shop-mir-catalog";
import { ecUrShopCatalog } from "@/data/ec-shop-ur-catalog";
import { ecShopUrSeriesLabels } from "@/data/ec-shop-content";
import type {
  EcMirMcFamily,
  EcMirProductKind,
  EcShopProduct,
  EcShopSpec,
  EcUrSeriesId,
} from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import type { RobotBarMetric, RobotSpecSection, ShowcaseRobot } from "@/data/robots";
import { localizedSpecValue } from "@/lib/ec-shop-utils";
import { parseMagnitude } from "@/lib/parse-magnitude";

const COMPLIANCE_LABELS = /cumplimiento|compliance|seguridad|safety/i;

function specLine(spec: EcShopSpec, locale: Locale): string {
  return `${spec.label[locale]}: ${localizedSpecValue(spec.value, locale)}`;
}

function parseFirstNumber(value: string): number | null {
  return parseMagnitude(value);
}

function findSpec(product: EcShopProduct, pattern: RegExp): EcShopSpec | undefined {
  return product.specs.find((s) => pattern.test(s.label.es) || pattern.test(s.label.en));
}

function specNumeric(product: EcShopProduct, pattern: RegExp): number | null {
  const spec = findSpec(product, pattern);
  if (!spec) return null;
  const raw = localizedSpecValue(spec.value, "en");
  return parseFirstNumber(raw);
}

function buildSpecSections(
  product: EcShopProduct,
  exclude: Set<string>,
): RobotSpecSection[] {
  const sections: RobotSpecSection[] = [];

  const mainSpecs = product.specs.filter(
    (s) => !exclude.has(`${s.label.es}|${s.label.en}`),
  );
  if (mainSpecs.length > 0) {
    sections.push({
      title: { es: "Especificaciones", en: "Specifications" },
      items: {
        es: mainSpecs.map((s) => specLine(s, "es")),
        en: mainSpecs.map((s) => specLine(s, "en")),
      },
    });
  }

  for (const section of product.specSections ?? []) {
    sections.push({
      title: section.title,
      items: {
        es: section.specs.map((s) => specLine(s, "es")),
        en: section.specs.map((s) => specLine(s, "en")),
      },
    });
  }

  if (product.applications) {
    sections.push({
      title: { es: "Aplicaciones", en: "Applications" },
      items: {
        es: [...product.applications.es],
        en: [...product.applications.en],
      },
    });
  }

  if (product.advantages) {
    sections.push({
      title: { es: "Ventajas", en: "Advantages" },
      items: {
        es: [...product.advantages.es],
        en: [...product.advantages.en],
      },
    });
  }

  return sections;
}

function buildBadges(product: EcShopProduct): Record<Locale, string[]> {
  const badges: Record<Locale, string[]> = { es: [], en: [] };

  if (product.urSeries) {
    badges.es.push(ecShopUrSeriesLabels[product.urSeries].es);
    badges.en.push(ecShopUrSeriesLabels[product.urSeries].en);
  }
  if (product.mirKind === "amr") {
    badges.es.push("AMR");
    badges.en.push("AMR");
  } else if (product.mirKind === "mc") {
    badges.es.push("MC");
    badges.en.push("MC");
  } else if (product.mirKind === "solution") {
    badges.es.push("Solución");
    badges.en.push("Solution");
  }
  if (product.imageEsdSrc) {
    badges.es.push("Variante ESD");
    badges.en.push("ESD variant");
  }

  const payload = findSpec(product, /carga|payload/i);
  if (payload && badges.es.length < 4) {
    const v = localizedSpecValue(payload.value, "es").split("|")[0]?.trim();
    if (v) {
      badges.es.push(v);
      badges.en.push(localizedSpecValue(payload.value, "en").split("|")[0]?.trim() ?? v);
    }
  }

  return badges;
}

function buildMirSolutionBars(
  product: EcShopProduct,
  payloadMax: number,
  speedMax: number,
): RobotBarMetric[] {
  const payload = specNumeric(product, /carga útil|payload/i);
  const speed = specNumeric(product, /velocidad|speed/i);
  const bars: RobotBarMetric[] = [];
  if (payload != null) {
    bars.push({
      id: "payload",
      label: { es: "Carga útil", en: "Payload" },
      value: payload,
      max: payloadMax,
      unit: " kg",
      decimals: Number.isInteger(payload) ? 0 : 1,
    });
  }
  if (speed != null) {
    bars.push({
      id: "speed",
      label: { es: "Velocidad máx.", en: "Max speed" },
      value: speed,
      max: speedMax,
      unit: " m/s",
      decimals: 1,
    });
  }
  return bars;
}

function buildMirMcBars(
  product: EcShopProduct,
  payloadMax: number,
  reachMax: number,
): RobotBarMetric[] {
  const payload = specNumeric(product, /carga útil|arm payload|payload/i);
  const reach = specNumeric(product, /alcance|reach/i);
  const bars: RobotBarMetric[] = [];
  if (payload != null) {
    bars.push({
      id: "payload",
      label: { es: "Carga brazo", en: "Arm payload" },
      value: payload,
      max: payloadMax,
      unit: " kg",
      decimals: Number.isInteger(payload) ? 0 : 1,
    });
  }
  if (reach != null) {
    bars.push({
      id: "reach",
      label: { es: "Alcance", en: "Reach" },
      value: reach,
      max: reachMax,
      unit: " mm",
    });
  }
  return bars;
}

function buildMirBars(
  product: EcShopProduct,
  payloadMax: number,
  speedMax: number,
): RobotBarMetric[] {
  if (product.mirKind !== "amr") return [];
  const payload = specNumeric(product, /carga útil|max payload|carga/i);
  const speed = specNumeric(product, /velocidad|max speed/i);
  const bars: RobotBarMetric[] = [];
  if (payload != null) {
    bars.push({
      id: "payload",
      label: { es: "Carga útil", en: "Payload" },
      value: payload,
      max: payloadMax,
      unit: " kg",
    });
  }
  if (speed != null) {
    bars.push({
      id: "speed",
      label: { es: "Velocidad máx.", en: "Max speed" },
      value: speed,
      max: speedMax,
      unit: " m/s",
      decimals: 1,
    });
  }
  return bars;
}

function buildUrBars(
  product: EcShopProduct,
  payloadMax: number,
  reachMax: number,
  tcpSpeedMax: number,
): RobotBarMetric[] {
  const payload = product.urMetrics?.payloadKg ?? specNumeric(product, /^carga útil$|^carga$|^carga nominal$|^payload$|^nominal payload$/i);
  const reach = product.urMetrics?.reachMm ?? specNumeric(product, /alcance|reach/i);
  const tcpSpeed = product.urMetrics?.tcpMps ?? specNumeric(product, /velocidad tcp|tcp speed/i);
  const bars: RobotBarMetric[] = [];
  if (payload != null) {
    bars.push({
      id: "payload",
      label: { es: "Carga útil", en: "Payload" },
      value: payload,
      max: payloadMax,
      unit: " kg",
      decimals: Number.isInteger(payload) ? 0 : 1,
    });
  }
  if (reach != null) {
    bars.push({
      id: "reach",
      label: { es: "Alcance", en: "Reach" },
      value: reach,
      max: reachMax,
      unit: " mm",
    });
  }
  if (tcpSpeed != null) {
    bars.push({
      id: "tcp-speed",
      label: { es: "Velocidad TCP máx.", en: "Max TCP speed" },
      value: tcpSpeed,
      max: tcpSpeedMax,
      unit: " m/s",
      decimals: 0,
    });
  }
  return bars;
}

function buildCompliance(
  product: EcShopProduct,
): ShowcaseRobot["compliance"] | undefined {
  const complianceSpecs = product.specs.filter((s) =>
    COMPLIANCE_LABELS.test(s.label.es),
  );
  if (complianceSpecs.length === 0) return undefined;

  return {
    heading: {
      es: "Normativas y certificaciones",
      en: "Standards and certifications",
    },
    items: {
      es: complianceSpecs.map((s) => specLine(s, "es")),
      en: complianceSpecs.map((s) => specLine(s, "en")),
    },
  };
}

export function shopProductToShowcase(
  product: EcShopProduct,
  options: {
    bars: RobotBarMetric[];
    useCompliance?: boolean;
  },
): ShowcaseRobot {
  const complianceSpecs = product.specs.filter((s) =>
    COMPLIANCE_LABELS.test(s.label.es),
  );
  const exclude = new Set(
    options.useCompliance
      ? complianceSpecs.map((s) => `${s.label.es}|${s.label.en}`)
      : [],
  );

  const specSections = buildSpecSections(product, exclude);
  const compliance = options.useCompliance ? buildCompliance(product) : undefined;

  return {
    slug: product.id,
    name: product.mpn,
    tagline: product.mirKind === "mc" ? product.summary : product.name,
    overview: product.summary,
    imageSrc: product.imageSrc,
    imageEsdSrc: product.imageEsdSrc,
    mirKind: product.mirKind,
    mirMcFamily: product.mirMcFamily,
    urSeries: product.urSeries,
    badges: buildBadges(product),
    bars: options.bars,
    compliance,
    specSections: specSections.length > 0 ? specSections : undefined,
  };
}

function mirCatalogMaxima() {
  let payloadMax = 1350;
  let speedMax = 2;
  for (const p of ecMirShopCatalog) {
    if (p.mirKind !== "amr") continue;
    const payload = specNumeric(p, /carga útil|max payload|carga/i);
    const speed = specNumeric(p, /velocidad|max speed/i);
    if (payload != null) payloadMax = Math.max(payloadMax, payload);
    if (speed != null) speedMax = Math.max(speedMax, speed);
  }
  return { payloadMax, speedMax };
}

function urCatalogMaxima() {
  let payloadMax = 35;
  let reachMax = 1750;
  let tcpSpeedMax = 5;
  for (const p of ecUrShopCatalog) {
    const payload = p.urMetrics?.payloadKg ?? specNumeric(p, /^carga útil$|^carga$|^carga nominal$|^payload$|^nominal payload$/i);
    const reach = p.urMetrics?.reachMm ?? specNumeric(p, /alcance|reach/i);
    const tcpSpeed = p.urMetrics?.tcpMps ?? specNumeric(p, /velocidad tcp|tcp speed/i);
    if (payload != null) payloadMax = Math.max(payloadMax, payload);
    if (reach != null) reachMax = Math.max(reachMax, reach);
    if (tcpSpeed != null) tcpSpeedMax = Math.max(tcpSpeedMax, tcpSpeed);
  }
  return { payloadMax, reachMax, tcpSpeedMax };
}

export function buildMirShowcaseFleet(): ShowcaseRobot[] {
  const { payloadMax, speedMax } = mirCatalogMaxima();
  return ecMirShopCatalog.map((product) =>
    shopProductToShowcase(product, {
      bars: buildMirBars(product, payloadMax, speedMax),
      useCompliance: product.mirKind === "amr",
    }),
  );
}

export function buildUrShowcaseFleet(): ShowcaseRobot[] {
  const { payloadMax, reachMax, tcpSpeedMax } = urCatalogMaxima();
  return ecUrShopCatalog.map((product) =>
    shopProductToShowcase(product, {
      bars: buildUrBars(product, payloadMax, reachMax, tcpSpeedMax),
    }),
  );
}

function mirExtensionMaxima() {
  let solutionPayloadMax = 1250;
  let solutionSpeedMax = 2;
  let mcPayloadMax = 35;
  let mcReachMax = 1750;

  for (const p of ecMirShopCatalog) {
    if (p.mirKind === "solution") {
      const payload = specNumeric(p, /carga útil|payload/i);
      const speed = specNumeric(p, /velocidad|speed/i);
      if (payload != null) solutionPayloadMax = Math.max(solutionPayloadMax, payload);
      if (speed != null) solutionSpeedMax = Math.max(solutionSpeedMax, speed);
    }
    if (p.mirKind === "mc") {
      const payload = specNumeric(p, /carga útil|arm payload|payload/i);
      const reach = specNumeric(p, /alcance|reach/i);
      if (payload != null) mcPayloadMax = Math.max(mcPayloadMax, payload);
      if (reach != null) mcReachMax = Math.max(mcReachMax, reach);
    }
  }

  return { solutionPayloadMax, solutionSpeedMax, mcPayloadMax, mcReachMax };
}

export function buildMirExtensionShowcaseFleet(): ShowcaseRobot[] {
  const { solutionPayloadMax, solutionSpeedMax, mcPayloadMax, mcReachMax } =
    mirExtensionMaxima();

  return ecMirShopCatalog
    .filter((p) => p.mirKind === "solution" || p.mirKind === "mc")
    .map((product) => {
      const bars =
        product.mirKind === "mc"
          ? buildMirMcBars(product, mcPayloadMax, mcReachMax)
          : buildMirSolutionBars(product, solutionPayloadMax, solutionSpeedMax);
      return shopProductToShowcase(product, { bars });
    });
}

export function getMirExtensionShowcaseRobot(slug: string): ShowcaseRobot | null {
  return buildMirExtensionShowcaseFleet().find((r) => r.slug === slug) ?? null;
}
