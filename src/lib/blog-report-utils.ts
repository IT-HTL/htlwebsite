import type { BlogReportSection } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";

export function slugifyReportSectionId(raw: string): string {
  const base = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return base || `section-${Date.now()}`;
}

export function parseKeywordList(value: string): string[] {
  return value
    .split(/[,;\n]+/)
    .map((k) => k.trim())
    .filter(Boolean);
}

export function formatKeywordList(keywords: string[]): string {
  return keywords.join(", ");
}

export function resolveReportSections(
  sections: BlogReportSection[] | undefined,
  locale: Locale,
): BlogReportSection[] {
  if (!sections?.length) return [];
  return sections.filter((s) => s.heading[locale]?.trim());
}

export function buildReportBodyFromSections(
  sections: BlogReportSection[],
  locale: Locale,
): string {
  return sections
    .map((s) => {
      const heading = s.heading[locale]?.trim();
      const content = s.content[locale]?.trim();
      if (!heading) return content ?? "";
      return content ? `${heading}\n\n${content}` : heading;
    })
    .filter(Boolean)
    .join("\n\n");
}

export function splitReportParagraphs(text: string): string[] {
  return text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function formatReportSectionNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}
