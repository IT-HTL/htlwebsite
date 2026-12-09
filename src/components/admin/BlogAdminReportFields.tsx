"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

import { ReportSectionMediaField } from "@/components/admin/ReportSectionMediaField";
import { useDebouncedEnTranslation } from "@/components/admin/useDebouncedEnTranslation";
import { blogAdminInputClass } from "@/components/admin/blog-admin-styles";
import type { BlogReportSection } from "@/data/blog-types";
import {
  formatKeywordList,
  parseKeywordList,
  slugifyReportSectionId,
} from "@/lib/blog-report-utils";

export type ReportSectionDraft = {
  id: string;
  headingEs: string;
  headingEn: string;
  contentEs: string;
  contentEn: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaCaptionEs?: string;
  mediaCaptionEn?: string;
};

export const EMPTY_REPORT_SECTION: ReportSectionDraft = {
  id: "",
  headingEs: "",
  headingEn: "",
  contentEs: "",
  contentEn: "",
};

export function reportSectionsToDrafts(
  sections: BlogReportSection[] | undefined,
): ReportSectionDraft[] {
  if (!sections?.length) {
    return [{ ...EMPTY_REPORT_SECTION, id: slugifyReportSectionId("seccion-1") }];
  }
  return sections.map((s) => ({
    id: s.id,
    headingEs: s.heading.es,
    headingEn: s.heading.en,
    contentEs: s.content.es,
    contentEn: s.content.en,
    imageUrl: s.imageUrl,
    videoUrl: s.videoUrl,
    mediaCaptionEs: s.mediaCaption?.es,
    mediaCaptionEn: s.mediaCaption?.en,
  }));
}

export function draftsToReportSections(
  drafts: ReportSectionDraft[],
): BlogReportSection[] {
  return drafts
    .filter((d) => d.headingEs.trim() || d.contentEs.trim())
    .map((d, index) => {
      const headingEs = d.headingEs.trim();
      const id =
        d.id.trim() ||
        slugifyReportSectionId(headingEs || `seccion-${index + 1}`);
      const section: BlogReportSection = {
        id,
        heading: { es: headingEs, en: d.headingEn.trim() || headingEs },
        content: {
          es: d.contentEs.trim(),
          en: d.contentEn.trim() || d.contentEs.trim(),
        },
      };
      if (d.videoUrl?.trim()) {
        section.videoUrl = d.videoUrl.trim();
      } else if (d.imageUrl?.trim()) {
        section.imageUrl = d.imageUrl.trim();
      }
      const capEs = d.mediaCaptionEs?.trim();
      const capEn = d.mediaCaptionEn?.trim();
      if (capEs || capEn) {
        section.mediaCaption = {
          es: capEs ?? "",
          en: capEn || capEs || "",
        };
      }
      return section;
    });
}

type Props = {
  objectiveKeywordsEs: string;
  objectiveKeywordsEn: string;
  onObjectiveKeywordsEsChange: (value: string) => void;
  onObjectiveKeywordsEnChange: (value: string) => void;
  reportTags: string;
  onReportTagsChange: (value: string) => void;
  reportRelevanceEs: string;
  reportRelevanceEn: string;
  onReportRelevanceEsChange: (value: string) => void;
  onReportRelevanceEnChange: (value: string) => void;
  sections: ReportSectionDraft[];
  onSectionsChange: Dispatch<SetStateAction<ReportSectionDraft[]>>;
  onTranslateState?: (state: {
    notice: string | null;
    error: string | null;
  }) => void;
};

export type BlogAdminReportFieldsHandle = {
  markAllEnManual: () => void;
  resetTranslate: () => void;
};

function reportManualTranslateKeys(sections: ReportSectionDraft[]): string[] {
  const keys = ["objectiveKeywords", "reportRelevance"];
  sections.forEach((_section, index) => {
    keys.push(
      `section-${index}-heading`,
      `section-${index}-content`,
      `section-${index}-caption`,
    );
  });
  return keys;
}

export const BlogAdminReportFields = forwardRef<
  BlogAdminReportFieldsHandle,
  Props
>(function BlogAdminReportFields(
  {
    objectiveKeywordsEs,
    objectiveKeywordsEn,
    onObjectiveKeywordsEsChange,
    onObjectiveKeywordsEnChange,
    reportTags,
    onReportTagsChange,
    reportRelevanceEs,
    reportRelevanceEn,
    onReportRelevanceEsChange,
    onReportRelevanceEnChange,
    sections,
    onSectionsChange,
    onTranslateState,
  },
  ref,
) {
  const [mediaError, setMediaError] = useState<string | null>(null);
  const {
    schedule,
    markManual,
    resetManual,
    markAllManual,
    translateNotice,
    translateError,
  } = useDebouncedEnTranslation();

  useImperativeHandle(
    ref,
    () => ({
      markAllEnManual() {
        markAllManual(reportManualTranslateKeys(sections));
      },
      resetTranslate() {
        resetManual();
      },
    }),
    [markAllManual, resetManual, sections],
  );

  useEffect(() => {
    onTranslateState?.({
      notice: translateNotice,
      error: translateError,
    });
  }, [translateNotice, translateError, onTranslateState]);

  useEffect(() => {
    schedule(
      "objectiveKeywords",
      objectiveKeywordsEs,
      onObjectiveKeywordsEnChange,
      "keywords",
    );
  }, [
    objectiveKeywordsEs,
    onObjectiveKeywordsEnChange,
    schedule,
  ]);

  useEffect(() => {
    schedule("reportRelevance", reportRelevanceEs, onReportRelevanceEnChange);
  }, [reportRelevanceEs, onReportRelevanceEnChange, schedule]);

  const sectionEsKey = JSON.stringify(
    sections.map((s) => [s.headingEs, s.contentEs, s.mediaCaptionEs ?? ""]),
  );

  useEffect(() => {
    sections.forEach((section, index) => {
      schedule(
        `section-${index}-heading`,
        section.headingEs,
        (translated) => {
          onSectionsChange((prev) =>
            prev.map((s, i) =>
              i === index ? { ...s, headingEn: translated } : s,
            ),
          );
        },
      );
      schedule(
        `section-${index}-content`,
        section.contentEs,
        (translated) => {
          onSectionsChange((prev) =>
            prev.map((s, i) =>
              i === index ? { ...s, contentEn: translated } : s,
            ),
          );
        },
      );
      schedule(
        `section-${index}-caption`,
        section.mediaCaptionEs ?? "",
        (translated) => {
          onSectionsChange((prev) =>
            prev.map((s, i) =>
              i === index ? { ...s, mediaCaptionEn: translated } : s,
            ),
          );
        },
      );
    });
  }, [sectionEsKey, onSectionsChange, schedule]);

  function updateSection(index: number, patch: Partial<ReportSectionDraft>) {
    onSectionsChange((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    );
  }

  function addSection() {
    onSectionsChange((prev) => [
      ...prev,
      {
        ...EMPTY_REPORT_SECTION,
        id: slugifyReportSectionId(`seccion-${prev.length + 1}`),
      },
    ]);
  }

  function removeSection(index: number) {
    onSectionsChange((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== index);
    });
  }

  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h2 className="font-display text-base font-semibold text-heading sm:text-lg">
          SEO y contexto del informe
        </h2>
        <p className="text-xs text-steel/85">
          Escribe en español: el inglés se completa solo. Si editas un campo en
          inglés a mano, deja de actualizarse automáticamente.
        </p>
        <label className="block text-sm text-steel">
          Keywords objetivo (español, separadas por coma)
          <textarea
            required
            rows={2}
            value={objectiveKeywordsEs}
            onChange={(e) => onObjectiveKeywordsEsChange(e.target.value)}
            placeholder="Qué es un cobot industrial, cobots en manufactura"
            className={blogAdminInputClass}
          />
        </label>
        <label className="block text-sm text-steel">
          Keywords objetivo (inglés, separadas por coma)
          <textarea
            required
            rows={2}
            value={objectiveKeywordsEn}
            onChange={(e) => {
              markManual("objectiveKeywords");
              onObjectiveKeywordsEnChange(e.target.value);
            }}
            className={blogAdminInputClass}
          />
        </label>
        <label className="block text-sm text-steel">
          Etiquetas temáticas (opcional, separadas por coma)
          <input
            value={reportTags}
            onChange={(e) => onReportTagsChange(e.target.value)}
            placeholder="cobots, automatización, logística"
            className={blogAdminInputClass}
          />
        </label>
        <label className="block text-sm text-steel">
          ¿Por qué es relevante? (español, uso interno / estratégico)
          <textarea
            rows={2}
            value={reportRelevanceEs}
            onChange={(e) => onReportRelevanceEsChange(e.target.value)}
            className={blogAdminInputClass}
          />
        </label>
        <label className="block text-sm text-steel">
          ¿Por qué es relevante? (inglés)
          <textarea
            rows={2}
            value={reportRelevanceEn}
            onChange={(e) => {
              markManual("reportRelevance");
              onReportRelevanceEnChange(e.target.value);
            }}
            className={blogAdminInputClass}
          />
        </label>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-heading sm:text-lg">
            Temario y desarrollo
          </h2>
          <button
            type="button"
            onClick={addSection}
            className="inline-flex items-center gap-1.5 rounded-lg border border-onSurface/15 px-3 py-1.5 text-xs font-medium text-steel transition hover:border-accent/30 hover:text-accent-glow"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            Añadir sección
          </button>
        </div>
        <p className="text-xs text-steel/85">
          Cada fila del temario se convierte en un H2 en la página pública. El
          contenido admite párrafos separados por línea en blanco. Opcionalmente
          adjunta una imagen o vídeo por sección.
        </p>
        {mediaError ? (
          <p className="rounded-lg border border-ember/30 bg-ember/10 px-3 py-2 text-xs text-ember">
            {mediaError}
          </p>
        ) : null}

        {sections.map((section, index) => (
          <div
            key={`${section.id}-${index}`}
            className="space-y-3 rounded-xl border border-onSurface/12 bg-night/40 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
                Sección {index + 1}
              </p>
              {sections.length > 1 ? (
                <button
                  type="button"
                  onClick={() => removeSection(index)}
                  className="inline-flex items-center gap-1 text-xs text-ember hover:underline"
                  aria-label={`Eliminar sección ${index + 1}`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  Quitar
                </button>
              ) : null}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm text-steel">
                Título H2 (español)
                <input
                  required
                  value={section.headingEs}
                  onChange={(e) => {
                    const headingEs = e.target.value;
                    updateSection(index, {
                      headingEs,
                      id: section.id || slugifyReportSectionId(headingEs),
                    });
                  }}
                  className={blogAdminInputClass}
                />
              </label>
              <label className="block text-sm text-steel">
                Título H2 (inglés)
                <input
                  value={section.headingEn}
                  onChange={(e) => {
                    markManual(`section-${index}-heading`);
                    updateSection(index, { headingEn: e.target.value });
                  }}
                  className={blogAdminInputClass}
                />
              </label>
            </div>
            <ReportSectionMediaField
              sectionIndex={index}
              imageUrl={section.imageUrl}
              videoUrl={section.videoUrl}
              mediaCaptionEs={section.mediaCaptionEs}
              mediaCaptionEn={section.mediaCaptionEn}
              onError={setMediaError}
              onChange={(patch) => updateSection(index, patch)}
              onMediaCaptionEnManual={() =>
                markManual(`section-${index}-caption`)
              }
            />
            <label className="block text-sm text-steel">
              Desarrollo (español)
              <textarea
                required
                rows={4}
                value={section.contentEs}
                onChange={(e) =>
                  updateSection(index, { contentEs: e.target.value })
                }
                className={blogAdminInputClass}
              />
            </label>
            <label className="block text-sm text-steel">
              Desarrollo (inglés)
              <textarea
                rows={4}
                value={section.contentEn}
                onChange={(e) => {
                  markManual(`section-${index}-content`);
                  updateSection(index, { contentEn: e.target.value });
                }}
                className={blogAdminInputClass}
              />
            </label>
          </div>
        ))}
      </section>
    </div>
  );
});

export function buildReportPayloadFields(
  objectiveKeywordsEs: string,
  objectiveKeywordsEn: string,
  reportTags: string,
  reportRelevanceEs: string,
  reportRelevanceEn: string,
  sections: ReportSectionDraft[],
): Record<string, unknown> {
  const esKeywords = parseKeywordList(objectiveKeywordsEs);
  const enKeywords = parseKeywordList(objectiveKeywordsEn);
  const reportSections = draftsToReportSections(sections);
  const tags = parseKeywordList(reportTags);

  const payload: Record<string, unknown> = {
    objectiveKeywords: { es: esKeywords, en: enKeywords },
    reportSections,
  };

  if (tags.length > 0) payload.reportTags = tags;
  if (reportRelevanceEs.trim() || reportRelevanceEn.trim()) {
    payload.reportRelevance = {
      es: reportRelevanceEs.trim(),
      en: reportRelevanceEn.trim() || reportRelevanceEs.trim(),
    };
  }

  return payload;
}

export function applyReportFieldsFromPost(
  post: {
    objectiveKeywords?: { es: string[]; en: string[] };
    reportSections?: BlogReportSection[];
    reportRelevance?: { es: string; en: string };
    reportTags?: string[];
  },
  setters: {
    setObjectiveKeywordsEs: (v: string) => void;
    setObjectiveKeywordsEn: (v: string) => void;
    setReportTags: (v: string) => void;
    setReportRelevanceEs: (v: string) => void;
    setReportRelevanceEn: (v: string) => void;
    setSections: (s: ReportSectionDraft[]) => void;
  },
) {
  if (post.objectiveKeywords) {
    setters.setObjectiveKeywordsEs(
      formatKeywordList(post.objectiveKeywords.es ?? []),
    );
    setters.setObjectiveKeywordsEn(
      formatKeywordList(post.objectiveKeywords.en ?? []),
    );
  }
  if (post.reportTags?.length) {
    setters.setReportTags(formatKeywordList(post.reportTags));
  }
  if (post.reportRelevance) {
    setters.setReportRelevanceEs(post.reportRelevance.es ?? "");
    setters.setReportRelevanceEn(post.reportRelevance.en ?? "");
  }
  if (post.reportSections?.length) {
    setters.setSections(reportSectionsToDrafts(post.reportSections));
  }
}
