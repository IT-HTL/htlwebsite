"use client";

import { useRouter } from "next/navigation";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  useTransition,
} from "react";

import { useBlogAdminUpload } from "@/components/admin/blog-admin-upload-context";
import { BlogStaffMfaModal } from "@/components/admin/BlogStaffMfaModal";
import {
  applyReportFieldsFromPost,
  BlogAdminReportFields,
  buildReportPayloadFields,
  draftsToReportSections,
  reportSectionsToDrafts,
  type BlogAdminReportFieldsHandle,
  type ReportSectionDraft,
} from "@/components/admin/BlogAdminReportFields";
import { useBlogAdminAutoTranslate } from "@/components/admin/useBlogAdminAutoTranslate";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import type { BlogPost, BlogPostCategory } from "@/data/blog-types";
import {
  blogAdminBtnPrimaryClass,
  blogAdminBtnSecondaryClass,
  blogAdminInputClass,
} from "@/components/admin/blog-admin-styles";
import type { CreateBlogPostInput } from "@/lib/blog-api-validation";
import { blogPostToCreateInput } from "@/lib/blog-api-validation";
import { buildReportBodyFromSections } from "@/lib/blog-report-utils";
import type { BlogAdminFormSnapshot } from "@/lib/gemini-generate-post";
import { orderGalleryWithCover } from "@/lib/blog-gallery-order";

export type BlogAdminFormHandle = {
  applyGeneratedPost: (post: CreateBlogPostInput) => void;
  getFormSnapshot: () => BlogAdminFormSnapshot;
};

const CATEGORIES: { value: BlogPostCategory; label: string }[] = [
  { value: "htl-news", label: "HTL News" },
  { value: "htl-report", label: "HTL Reports (Informe técnico)" },
  { value: "events", label: "Evento" },
  { value: "certifications", label: "Certificación" },
];

const CTA_OPTIONS = [
  { value: "", label: "Sin botón extra" },
  { value: "/contacto", label: "Contacto" },
  { value: "/servicios/training-center", label: "Training Center" },
  { value: "/soluciones/robodk", label: "RoboDK" },
  { value: "/soluciones/collaborative-station", label: "Estación colaborativa" },
];

const MAX_GALLERY_IMAGES = 12;
const UPLOAD_URL = "/api/blog/admin/upload";
const POSTS_URL = "/api/blog/posts";
const STORE_URL = "/api/blog/admin/store";
const SESSION_URL = "/api/blog/admin/session";

type BlogAdminFormProps = {
  editPost?: BlogPost | null;
  loginRedirect?: string;
  onDirtyChange?: (dirty: boolean) => void;
};

function hydrateFormFromInput(
  post: CreateBlogPostInput,
  refs: {
    bentoSizeRef: React.RefObject<HTMLSelectElement | null>;
    publishedAtRef: React.RefObject<HTMLInputElement | null>;
    ctaHrefRef: React.RefObject<HTMLSelectElement | null>;
    idRef: React.RefObject<HTMLInputElement | null>;
  },
  setters: {
    setCategory: (c: BlogPostCategory) => void;
    setCertificationCapacity: (v: string) => void;
    setCourseDate: (v: string) => void;
    setImageUrls: (v: string[]) => void;
    setCoverUrl: (v: string | null) => void;
    setObjectiveKeywordsEs: (v: string) => void;
    setObjectiveKeywordsEn: (v: string) => void;
    setReportTags: (v: string) => void;
    setReportRelevanceEs: (v: string) => void;
    setReportRelevanceEn: (v: string) => void;
    setReportSections: (v: ReportSectionDraft[]) => void;
  },
  locale: {
    applyGeneratedContent: (content: {
      title: { es: string; en: string };
      excerpt: { es: string; en: string };
      body?: { es: string; en: string };
    }) => void;
  },
  reportFieldsRef: React.RefObject<BlogAdminReportFieldsHandle | null>,
) {
  setters.setCategory(post.category);
  if (post.certificationCapacity !== undefined) {
    setters.setCertificationCapacity(String(post.certificationCapacity));
  }
  if (refs.bentoSizeRef.current) {
    refs.bentoSizeRef.current.value = post.bentoSize ?? "";
  }
  if (refs.publishedAtRef.current) {
    refs.publishedAtRef.current.value = post.publishedAt;
  }
  if (post.courseDate) setters.setCourseDate(post.courseDate);
  if (refs.ctaHrefRef.current && post.category !== "certifications") {
    refs.ctaHrefRef.current.value = post.ctaHref ?? "";
  }
  if (refs.idRef.current && post.id) {
    refs.idRef.current.value = post.id;
  }
  locale.applyGeneratedContent({
    title: post.title,
    excerpt: post.excerpt,
    body: post.body,
  });
  const urls = post.imageUrls ?? (post.imageUrl ? [post.imageUrl] : []);
  setters.setImageUrls(urls);
  setters.setCoverUrl(urls[0] ?? null);
  if (post.category === "htl-report") {
    applyReportFieldsFromPost(post, {
      setObjectiveKeywordsEs: setters.setObjectiveKeywordsEs,
      setObjectiveKeywordsEn: setters.setObjectiveKeywordsEn,
      setReportTags: setters.setReportTags,
      setReportRelevanceEs: setters.setReportRelevanceEs,
      setReportRelevanceEn: setters.setReportRelevanceEn,
      setSections: setters.setReportSections,
    });
    reportFieldsRef.current?.markAllEnManual();
  }
}

function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

async function ensureAdminSession(): Promise<boolean> {
  const res = await fetch(SESSION_URL, {
    cache: "no-store",
    credentials: "same-origin",
  });
  const data = (await res.json()) as { ok?: boolean };
  return Boolean(data.ok);
}

export const BlogAdminForm = forwardRef<BlogAdminFormHandle, BlogAdminFormProps>(
  function BlogAdminForm(
    { editPost, loginRedirect = "/admin/htl/blog/nueva", onDirtyChange },
    ref,
  ) {
  const router = useRouter();
  const notify = useStaffNotify();
  const { setUploading } = useBlogAdminUpload();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const publishedAtRef = useRef<HTMLInputElement>(null);
  const courseDateRef = useRef<HTMLInputElement>(null);
  const bentoSizeRef = useRef<HTMLSelectElement>(null);
  const ctaHrefRef = useRef<HTMLSelectElement>(null);
  const idRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [uploadPending, setUploadPending] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [pendingPreviews, setPendingPreviews] = useState<
    { id: string; url: string; name: string }[]
  >([]);

  const locale = useBlogAdminAutoTranslate();
  const [category, setCategory] = useState<BlogPostCategory>("htl-news");
  const [certificationCapacity, setCertificationCapacity] = useState("12");
  const [courseDate, setCourseDate] = useState("");
  const [objectiveKeywordsEs, setObjectiveKeywordsEs] = useState("");
  const [objectiveKeywordsEn, setObjectiveKeywordsEn] = useState("");
  const [reportTags, setReportTags] = useState("");
  const [reportRelevanceEs, setReportRelevanceEs] = useState("");
  const [reportRelevanceEn, setReportRelevanceEn] = useState("");
  const [reportSections, setReportSections] = useState<ReportSectionDraft[]>(
    () => reportSectionsToDrafts(undefined),
  );
  const reportFieldsRef = useRef<BlogAdminReportFieldsHandle>(null);
  const [reportTranslateState, setReportTranslateState] = useState<{
    notice: string | null;
    error: string | null;
  }>({ notice: null, error: null });
  const handleReportTranslateState = useCallback(
    (state: { notice: string | null; error: string | null }) => {
      setReportTranslateState(state);
      if (state.error) notify.error(state.error);
      if (state.notice) notify.info(state.notice);
    },
    [notify],
  );

  const isReport = category === "htl-report";
  const isEdit = Boolean(editPost?.id);
  const hydratedEditIdRef = useRef<string | null>(null);
  const hydratingRef = useRef(false);
  const applyGeneratedContent = locale.applyGeneratedContent;
  const [isDirty, setIsDirty] = useState(false);
  const [mfaOpen, setMfaOpen] = useState(false);
  const [mfaError, setMfaError] = useState<string | null>(null);
  const pendingPayloadRef = useRef<Record<string, unknown> | null>(null);

  const markDirty = useCallback(() => {
    if (hydratingRef.current) return;
    setIsDirty(true);
    onDirtyChange?.(true);
  }, [onDirtyChange]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    if (locale.translateError) notify.error(locale.translateError);
  }, [locale.translateError, notify]);

  useEffect(() => {
    if (locale.translateNotice) notify.info(locale.translateNotice);
  }, [locale.translateNotice, notify]);

  useLayoutEffect(() => {
    if (!editPost?.id) {
      hydratedEditIdRef.current = null;
      return;
    }
    if (hydratedEditIdRef.current === editPost.id) return;

    hydratingRef.current = true;
    hydrateFormFromInput(
      blogPostToCreateInput(editPost),
      { bentoSizeRef, publishedAtRef, ctaHrefRef, idRef },
      {
        setCategory,
        setCertificationCapacity,
        setCourseDate,
        setImageUrls,
        setCoverUrl,
        setObjectiveKeywordsEs,
        setObjectiveKeywordsEn,
        setReportTags,
        setReportRelevanceEs,
        setReportRelevanceEn,
        setReportSections,
      },
      { applyGeneratedContent },
      reportFieldsRef,
    );
    hydratedEditIdRef.current = editPost.id;
    hydratingRef.current = false;
    setIsDirty(false);
    onDirtyChange?.(false);
  }, [editPost, applyGeneratedContent, onDirtyChange]);

  useImperativeHandle(
    ref,
    () => ({
      applyGeneratedPost(post: CreateBlogPostInput) {
        hydrateFormFromInput(
          post,
          { bentoSizeRef, publishedAtRef, ctaHrefRef, idRef },
          {
            setCategory,
            setCertificationCapacity,
            setCourseDate,
            setImageUrls,
            setCoverUrl,
            setObjectiveKeywordsEs,
            setObjectiveKeywordsEn,
            setReportTags,
            setReportRelevanceEs,
            setReportRelevanceEn,
            setReportSections,
          },
          { applyGeneratedContent },
          reportFieldsRef,
        );
      },
      getFormSnapshot() {
        const snapshot: BlogAdminFormSnapshot = {
          category,
          publishedAt:
            category === "certifications"
              ? todayIso()
              : publishedAtRef.current?.value || undefined,
          courseDate:
            category === "certifications" ? courseDate || undefined : undefined,
          id: idRef.current?.value.trim() || undefined,
          certificationCapacity:
            category === "certifications" ? certificationCapacity : undefined,
          bentoSize: bentoSizeRef.current?.value || undefined,
          titleEs: locale.titleEs.trim() || undefined,
          titleEn: locale.titleEn.trim() || undefined,
          excerptEs: locale.excerptEs.trim() || undefined,
          excerptEn: locale.excerptEn.trim() || undefined,
          bodyEs: locale.bodyEs.trim() || undefined,
          bodyEn: locale.bodyEn.trim() || undefined,
        };

        if (category === "htl-report") {
          snapshot.objectiveKeywordsEs = objectiveKeywordsEs.trim() || undefined;
          snapshot.objectiveKeywordsEn = objectiveKeywordsEn.trim() || undefined;
          snapshot.reportTags = reportTags.trim() || undefined;
          snapshot.reportRelevanceEs = reportRelevanceEs.trim() || undefined;
          snapshot.reportRelevanceEn = reportRelevanceEn.trim() || undefined;
          snapshot.reportSections = reportSections;
        }

        return snapshot;
      },
    }),
    [
      category,
      courseDate,
      locale,
      objectiveKeywordsEs,
      objectiveKeywordsEn,
      reportRelevanceEs,
      reportRelevanceEn,
      reportSections,
      reportTags,
    ],
  );

  const effectiveCover =
    coverUrl && imageUrls.includes(coverUrl) ? coverUrl : imageUrls[0] ?? null;

  async function onImagesSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;

    const slotsLeft = MAX_GALLERY_IMAGES - imageUrls.length;
    if (slotsLeft <= 0) {
      notify.error(`Máximo ${MAX_GALLERY_IMAGES} imágenes por publicación.`);
      return;
    }

    const batch = files.slice(0, slotsLeft);
    setUploadPending(true);
    setUploading(true);
    setUploadNotice("Subiendo imágenes…");

    const previewItems = batch.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}`,
      url: URL.createObjectURL(file),
      name: file.name,
    }));
    setPendingPreviews(previewItems);

    if (!(await ensureAdminSession())) {
      for (const p of previewItems) URL.revokeObjectURL(p.url);
      setPendingPreviews([]);
      setUploadPending(false);
      setUploading(false);
      setUploadNotice(null);
      notify.error("La sesión expiró. Vuelve a iniciar sesión.");
      router.replace("/admin/blog/login");
      return;
    }

    const uploaded: string[] = [];
    for (let i = 0; i < batch.length; i++) {
      const file = batch[i];
      const fd = new FormData();
      fd.set("file", file);

      let res: Response;
      try {
        res = await fetch(UPLOAD_URL, {
          method: "POST",
          body: fd,
          credentials: "same-origin",
        });
      } catch {
        for (const p of previewItems) URL.revokeObjectURL(p.url);
        setPendingPreviews([]);
        notify.error("Error de red al subir la imagen.");
        setUploadPending(false);
        setUploading(false);
        setUploadNotice(null);
        return;
      }

      let data: { ok?: boolean; imageUrl?: string; error?: string };
      try {
        data = (await res.json()) as typeof data;
      } catch {
        for (const p of previewItems) URL.revokeObjectURL(p.url);
        setPendingPreviews([]);
        notify.error("Respuesta inválida del servidor al subir.");
        setUploadPending(false);
        setUploading(false);
        setUploadNotice(null);
        return;
      }

      if (res.status === 401) {
        for (const p of previewItems) URL.revokeObjectURL(p.url);
        setPendingPreviews([]);
        setUploadPending(false);
        setUploading(false);
        setUploadNotice(null);
        notify.error("La sesión expiró. Vuelve a iniciar sesión.");
        router.replace("/admin/blog/login");
        return;
      }

      if (!res.ok || !data.ok || !data.imageUrl) {
        for (const p of previewItems) URL.revokeObjectURL(p.url);
        setPendingPreviews([]);
        const serverError =
          data.error ??
          (res.status === 413
            ? "La imagen supera el límite del servidor (máx. 4 MB)."
            : `No se pudo subir la imagen ${i + 1}.`);
        notify.error(serverError);
        setUploadPending(false);
        setUploading(false);
        setUploadNotice(null);
        return;
      }

      uploaded.push(data.imageUrl);
      setUploadNotice(`Subida ${i + 1} de ${batch.length}…`);
    }

    for (const p of previewItems) URL.revokeObjectURL(p.url);
    setPendingPreviews([]);
    setImageUrls((prev) => {
      const next = [...prev, ...uploaded];
      if (!coverUrl && next.length > 0) {
        setCoverUrl(next[0]);
      }
      return next;
    });
    setUploadPending(false);
    setUploading(false);
    const doneMsg =
      uploaded.length === 1
        ? "1 imagen lista para publicar."
        : `${uploaded.length} imágenes listas para publicar.`;
    setUploadNotice(doneMsg);
    notify.success(doneMsg);
  }

  function removeImage(url: string) {
    markDirty();
    setImageUrls((prev) => {
      const next = prev.filter((u) => u !== url);
      setCoverUrl((current) => {
        if (current === url) return next[0] ?? null;
        return current;
      });
      setUploadNotice(
        next.length === 0
          ? null
          : next.length === 1
            ? "1 imagen lista para publicar."
            : `${next.length} imágenes listas para publicar.`,
      );
      return next;
    });
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (uploadPending) {
      notify.error("Espera a que terminen de subirse las imágenes.");
      return;
    }

    const form = e.currentTarget;
    const bentoSize = (form.elements.namedItem("bentoSize") as HTMLSelectElement)
      .value;
    const publishedAtInput = form.elements.namedItem(
      "publishedAt",
    ) as HTMLInputElement | null;
    const publishedAt =
      category === "certifications"
        ? todayIso()
        : (publishedAtInput?.value ?? "");
    const id = (form.elements.namedItem("id") as HTMLInputElement).value.trim();
    const ctaEl = form.elements.namedItem("ctaHref") as HTMLSelectElement | null;
    const ctaHref = ctaEl?.value.trim() ?? "";

    const payload: Record<string, unknown> = {
      category,
      title: { es: locale.titleEs.trim(), en: locale.titleEn.trim() },
      excerpt: { es: locale.excerptEs.trim(), en: locale.excerptEn.trim() },
      publishedAt,
    };

    if (bentoSize) payload.bentoSize = bentoSize;
    if (id) payload.id = id;
    if (category !== "certifications" && ctaHref) {
      payload.ctaHref = ctaHref;
    }
    if (category === "htl-report") {
      if (!objectiveKeywordsEs.trim()) {
        notify.error("Indica al menos una keyword objetivo en español.");
        return;
      }
      if (!objectiveKeywordsEn.trim()) {
        notify.error("Indica al menos una keyword objetivo en inglés.");
        return;
      }
      const hasSection = reportSections.some(
        (s) => s.headingEs.trim() && s.contentEs.trim(),
      );
      if (!hasSection) {
        notify.error("Añade al menos una sección del temario con título y desarrollo.");
        return;
      }
      Object.assign(
        payload,
        buildReportPayloadFields(
          objectiveKeywordsEs,
          objectiveKeywordsEn,
          reportTags,
          reportRelevanceEs,
          reportRelevanceEn,
          reportSections,
        ),
      );
    }
    if (category === "certifications") {
      const cap = Number.parseInt(certificationCapacity, 10);
      if (!Number.isInteger(cap) || cap < 1) {
        notify.error("Indica el cupo (número entero mayor que 0).");
        return;
      }
      const courseDateValue = courseDate.trim();
      if (!courseDateValue) {
        notify.error("Indica la fecha estimada del curso.");
        return;
      }
      payload.certificationCapacity = cap;
      payload.courseDate = courseDateValue;
    }
    if (locale.bodyEs.trim() || locale.bodyEn.trim()) {
      payload.body = {
        es: locale.bodyEs.trim(),
        en: locale.bodyEn.trim(),
      };
    }
    if (category === "htl-report" && !payload.body) {
      const sections = draftsToReportSections(reportSections);
      payload.body = {
        es: buildReportBodyFromSections(sections, "es"),
        en: buildReportBodyFromSections(sections, "en"),
      };
    }
    if (imageUrls.length > 0) {
      const ordered = orderGalleryWithCover(imageUrls, effectiveCover);
      payload.imageUrls = ordered.imageUrls;
      payload.imageUrl = ordered.imageUrl;
    }

    pendingPayloadRef.current = isEdit
      ? { ...payload, archived: editPost?.archived === true }
      : payload;
    setMfaError(null);
    setMfaOpen(true);
  }

  function mapMfaError(code: string): string {
    if (code === "mfa_invalid") return "Código MFA inválido o expirado.";
    if (code === "mfa_not_enrolled") return "Tu cuenta staff no tiene MFA activo.";
    if (code === "mfa_code_required") return "Ingresa el código de 6 dígitos.";
    return code;
  }

  function executeSaveWithMfa(code: string) {
    const bodyPayload = pendingPayloadRef.current;
    if (!bodyPayload) return;

    startTransition(async () => {
      setMfaError(null);
      if (!(await ensureAdminSession())) {
        notify.error("La sesión expiró. Vuelve a iniciar sesión.");
        router.replace(loginRedirect);
        return;
      }

      const targetUrl = isEdit
        ? `${STORE_URL}/${editPost!.id}`
        : POSTS_URL;
      const method = isEdit ? "PUT" : "POST";

      let res: Response;
      try {
        res = await fetch(targetUrl, {
          method,
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ ...bodyPayload, code }),
        });
      } catch {
        setMfaError(
          isEdit ? "Error de red al guardar." : "Error de red al publicar.",
        );
        return;
      }

      let data: {
        ok?: boolean;
        error?: string;
        detailUrl?: string;
        post?: { id?: string };
      };
      try {
        data = (await res.json()) as typeof data;
      } catch {
        setMfaError(
          isEdit
            ? "Respuesta inválida al guardar."
            : "Respuesta inválida del servidor al publicar.",
        );
        return;
      }

      if (res.status === 401) {
        notify.error("La sesión expiró. Vuelve a iniciar sesión.");
        setMfaOpen(false);
        router.replace(loginRedirect);
        return;
      }

      if (!res.ok || data.ok === false) {
        const err =
          typeof data.error === "string"
            ? data.error
            : typeof (data as { error?: string }).error === "string"
              ? (data as { error: string }).error
              : "save_failed";
        if (err.startsWith("mfa_")) {
          setMfaError(mapMfaError(err));
          return;
        }
        setMfaOpen(false);
        notify.error(typeof data.error === "string" ? data.error : "No se pudo guardar.");
        return;
      }

      setMfaOpen(false);
      pendingPayloadRef.current = null;
      setIsDirty(false);
      onDirtyChange?.(false);

      const detailUrl = data.detailUrl ?? `/blog/${data.post?.id ?? editPost?.id ?? ""}`;
      if (isEdit) {
        notify.success(`Cambios guardados. Ver en ${detailUrl}`);
        router.refresh();
        return;
      }

      notify.success(`Publicación creada. Ver en ${detailUrl}`);
      setImageUrls([]);
      setCoverUrl(null);
      setUploadNotice(null);
      locale.resetLocaleFields();
      const form = document.querySelector("form");
      if (form instanceof HTMLFormElement) form.reset();
      if (publishedAtRef.current) {
        publishedAtRef.current.value = todayIso();
      }
      setCourseDate("");
      setObjectiveKeywordsEs("");
      setObjectiveKeywordsEn("");
      setReportTags("");
      setReportRelevanceEs("");
      setReportRelevanceEn("");
      setReportSections(reportSectionsToDrafts(undefined));
      reportFieldsRef.current?.resetTranslate();
      setReportTranslateState({ notice: null, error: null });
      router.refresh();
    });
  }

  const translateNotice =
    locale.translateNotice ?? reportTranslateState.notice;

  return (
    <>
    <form
      onSubmit={onSubmit}
      onInput={markDirty}
      className="min-w-0 space-y-6 sm:space-y-8"
    >
      <section className="space-y-4">
        <h2 className="font-display text-base font-semibold text-heading sm:text-lg">
          Tipo y fecha
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm text-steel">
            Categoría
            <select
              name="category"
              required
              className={blogAdminInputClass}
              value={category}
              onChange={(e) => {
                markDirty();
                setCategory(e.target.value as BlogPostCategory);
              }}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          {category === "certifications" ? (
            <label className="block text-sm text-steel sm:col-span-2">
              Cupo previsto (plazas)
              <input
                type="number"
                name="certificationCapacity"
                required
                min={1}
                max={9999}
                value={certificationCapacity}
                onChange={(e) => setCertificationCapacity(e.target.value)}
                className={blogAdminInputClass}
              />
              <span className="mt-1 block text-xs text-steel/80">
                Se muestra en el blog y «Me interesa» lleva a contacto con el
                nombre de la certificación.
              </span>
            </label>
          ) : null}
          <label className="block text-sm text-steel">
            Tamaño en el grid
            <select
              ref={bentoSizeRef}
              name="bentoSize"
              className={blogAdminInputClass}
              defaultValue=""
            >
              <option value="">Automático</option>
              <option value="compact">Compacto</option>
              <option value="featured">Destacado</option>
              <option value="tall">Alto</option>
            </select>
          </label>
          {category === "certifications" ? (
            <>
              <input
                ref={publishedAtRef}
                type="hidden"
                name="publishedAt"
                defaultValue={todayIso()}
              />
              <label className="block text-sm text-steel sm:col-span-2">
                Fecha estimada del curso
                <input
                  ref={courseDateRef}
                  type="date"
                  name="courseDate"
                  required
                  value={courseDate}
                  onChange={(e) => setCourseDate(e.target.value)}
                  className={blogAdminInputClass}
                />
                <span className="mt-1 block text-xs text-steel/80">
                  Es la fecha que verán los visitantes en el blog (no la de
                  publicación del anuncio).
                </span>
              </label>
            </>
          ) : (
            <label className="block text-sm text-steel">
              Fecha de publicación
              <input
                ref={publishedAtRef}
                type="date"
                name="publishedAt"
                required
                defaultValue={todayIso()}
                className={blogAdminInputClass}
              />
            </label>
          )}
          <label className="block text-sm text-steel">
            ID en la URL {isEdit ? "(no editable)" : "(opcional)"}
            <input
              ref={idRef}
              name="id"
              readOnly={isEdit}
              placeholder="local-mi-evento-2026"
              className={blogAdminInputClass}
            />
          </label>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-base font-semibold text-heading sm:text-lg">
          Títulos y resumen
        </h2>
        <p className="text-xs text-steel/85">
          Escribe en español: el inglés se completa solo. Si editas el inglés a
          mano, deja de actualizarse ese campo.
        </p>
          {translateNotice ? (
            <p className="text-xs font-medium text-accent-glow">
              {translateNotice}
            </p>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-steel">
              Título (español)
              <input
                required
                value={locale.titleEs}
                onChange={(e) => locale.setTitleEs(e.target.value)}
                className={blogAdminInputClass}
              />
            </label>
            <label className="block text-sm text-steel">
              Título (inglés)
              <input
                required
                value={locale.titleEn}
                onChange={(e) => {
                  locale.markEnManual("title");
                  locale.setTitleEn(e.target.value);
                }}
                className={blogAdminInputClass}
              />
            </label>
            <label className="block text-sm text-steel sm:col-span-2">
              {isReport ? "Resumen / Idea de contenido (español)" : "Resumen (español)"}
              <textarea
                required
                rows={2}
                value={locale.excerptEs}
                onChange={(e) => locale.setExcerptEs(e.target.value)}
                className={blogAdminInputClass}
              />
            </label>
            <label className="block text-sm text-steel sm:col-span-2">
              {isReport ? "Resumen / Idea de contenido (inglés)" : "Resumen (inglés)"}
              <textarea
                required
                rows={2}
                value={locale.excerptEn}
                onChange={(e) => {
                  locale.markEnManual("excerpt");
                  locale.setExcerptEn(e.target.value);
                }}
                className={blogAdminInputClass}
              />
            </label>
          </div>
        </section>

        {isReport ? (
          <BlogAdminReportFields
            ref={reportFieldsRef}
            objectiveKeywordsEs={objectiveKeywordsEs}
            objectiveKeywordsEn={objectiveKeywordsEn}
            onObjectiveKeywordsEsChange={setObjectiveKeywordsEs}
            onObjectiveKeywordsEnChange={setObjectiveKeywordsEn}
            reportTags={reportTags}
            onReportTagsChange={setReportTags}
            reportRelevanceEs={reportRelevanceEs}
            reportRelevanceEn={reportRelevanceEn}
            onReportRelevanceEsChange={setReportRelevanceEs}
            onReportRelevanceEnChange={setReportRelevanceEn}
            sections={reportSections}
            onSectionsChange={setReportSections}
            onTranslateState={handleReportTranslateState}
          />
        ) : (
        <section className="space-y-4">
          <h2 className="font-display text-base font-semibold text-heading sm:text-lg">
            Contenido completo (opcional)
          </h2>
          <label className="block text-sm text-steel">
            Texto (español)
            <textarea
              rows={5}
              value={locale.bodyEs}
              onChange={(e) => locale.setBodyEs(e.target.value)}
              className={blogAdminInputClass}
            />
          </label>
          <label className="block text-sm text-steel">
            Texto (inglés)
            <textarea
              rows={5}
              value={locale.bodyEn}
              onChange={(e) => {
                locale.markEnManual("body");
                locale.setBodyEn(e.target.value);
              }}
              className={blogAdminInputClass}
            />
          </label>
      </section>
        )}

      <section className="space-y-4">
        <h2 className="font-display text-base font-semibold text-heading sm:text-lg">
          Imágenes y enlace
        </h2>
        <p className="text-xs text-steel/85">
          Con varias imágenes, pulsa «Usar como portada» en la que quieras. Espera
          el mensaje verde antes de publicar.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
          multiple
          className="sr-only"
          onChange={onImagesSelected}
        />
        <button
          type="button"
          disabled={uploadPending || imageUrls.length >= MAX_GALLERY_IMAGES}
          onClick={() => fileInputRef.current?.click()}
          className={blogAdminBtnSecondaryClass}
        >
          {uploadPending ? "Subiendo imágenes…" : "Añadir imágenes"}
        </button>

        {uploadNotice ? (
          <p className="text-sm font-medium text-accent-glow">{uploadNotice}</p>
        ) : null}

        {pendingPreviews.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {pendingPreviews.map((item) => (
              <li
                key={item.id}
                className="overflow-hidden rounded-lg border border-dashed border-accent/40 bg-graphite/40 opacity-80"
              >
                <div className="relative aspect-video bg-night/80">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-night/50 text-xs font-medium text-frost">
                    Subiendo…
                  </span>
                </div>
                <p className="truncate p-2 font-mono text-[9px] text-steel">
                  {item.name}
                </p>
              </li>
            ))}
          </ul>
        ) : null}

        {imageUrls.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {imageUrls.map((url, index) => {
              const isCover = url === effectiveCover;
              return (
                <li
                  key={`${url}-${index}`}
                  className={`overflow-hidden rounded-lg border bg-graphite/40 ${
                    isCover
                      ? "border-accent/40 ring-1 ring-accent/25"
                      : "border-onSurface/15"
                  }`}
                >
                  <div className="relative aspect-video bg-night/80">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Imagen ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {isCover ? (
                      <span className="absolute left-2 top-2 rounded bg-accent/25 px-2 py-0.5 text-[10px] font-semibold text-accent-glow">
                        Portada
                      </span>
                    ) : null}
                  </div>
                  <div className="space-y-1 p-2">
                    {!isCover && imageUrls.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => setCoverUrl(url)}
                        className="touch-manipulation block min-h-9 w-full py-1.5 text-left text-xs font-medium text-accent-glow hover:underline active:opacity-80"
                      >
                        Usar como portada
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => removeImage(url)}
                      className="touch-manipulation block min-h-9 w-full py-1.5 text-left text-xs text-ember hover:underline active:opacity-80"
                    >
                      Quitar
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : pendingPreviews.length === 0 ? (
          <p className="text-xs text-steel">Aún no hay imágenes subidas.</p>
        ) : null}

        {category !== "certifications" ? (
          <label className="block text-sm text-steel">
            Botón «Continuar en el sitio»
            <select
              ref={ctaHrefRef}
              name="ctaHref"
              className={blogAdminInputClass}
              defaultValue=""
            >
              {CTA_OPTIONS.map((o) => (
                <option key={o.value || "none"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="text-xs text-steel/85">
            Las certificaciones usan el botón «Me interesa» hacia la página de
            contacto (no hace falta enlace extra).
          </p>
        )}
      </section>

      <button
        type="submit"
        disabled={pending || uploadPending}
        className={blogAdminBtnPrimaryClass}
      >
        {pending
          ? isEdit
            ? "Guardando…"
            : "Publicando…"
          : isEdit
            ? "Guardar cambios"
            : "Publicar en el blog"}
      </button>
    </form>
    <BlogStaffMfaModal
      open={mfaOpen}
      title={isEdit ? "Confirmar cambios" : "Confirmar publicación"}
      description="Ingresa un código MFA nuevo para guardar en el blog."
      confirmLabel={isEdit ? "Guardar" : "Publicar"}
      cancelLabel="Cancelar"
      busy={pending}
      error={mfaError}
      onClose={() => {
        setMfaOpen(false);
        setMfaError(null);
        pendingPayloadRef.current = null;
      }}
      onConfirm={(code) => {
        if (!/^\d{6}$/.test(code)) {
          setMfaError("Ingresa el código de 6 dígitos.");
          return;
        }
        executeSaveWithMfa(code);
      }}
    />
    </>
  );
});

BlogAdminForm.displayName = "BlogAdminForm";
