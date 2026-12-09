"use client";

import { ImagePlus, Loader2, Trash2, Video } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import { useBlogAdminUpload } from "@/components/admin/blog-admin-upload-context";
import {
  blogAdminBtnSecondaryClass,
  blogAdminInputClass,
} from "@/components/admin/blog-admin-styles";

const UPLOAD_URL = "/api/blog/admin/upload";
const SESSION_URL = "/api/blog/admin/session";

type Props = {
  sectionIndex: number;
  imageUrl?: string;
  videoUrl?: string;
  mediaCaptionEs?: string;
  mediaCaptionEn?: string;
  onChange: (patch: {
    imageUrl?: string;
    videoUrl?: string;
    mediaCaptionEs?: string;
    mediaCaptionEn?: string;
  }) => void;
  onError: (message: string) => void;
  onMediaCaptionEnManual?: () => void;
};

async function ensureAdminSession(): Promise<boolean> {
  const res = await fetch(SESSION_URL, {
    cache: "no-store",
    credentials: "same-origin",
  });
  const data = (await res.json()) as { ok?: boolean };
  return Boolean(data.ok);
}

export function ReportSectionMediaField({
  sectionIndex,
  imageUrl,
  videoUrl,
  mediaCaptionEs,
  mediaCaptionEn,
  onChange,
  onError,
  onMediaCaptionEnManual,
}: Props) {
  const router = useRouter();
  const { setUploading } = useBlogAdminUpload();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);

  const hasMedia = Boolean(imageUrl || videoUrl);
  const previewUrl = videoUrl || imageUrl;
  const isVideo = Boolean(videoUrl);

  async function onFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPending(true);
    setUploading(true);
    onError("");

    if (!(await ensureAdminSession())) {
      setPending(false);
      setUploading(false);
      onError("La sesión expiró. Vuelve a iniciar sesión.");
      router.replace("/admin/blog/login");
      return;
    }

    const fd = new FormData();
    fd.set("file", file);

    try {
      const res = await fetch(UPLOAD_URL, {
        method: "POST",
        body: fd,
        credentials: "same-origin",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        kind?: "image" | "video";
        imageUrl?: string;
        videoUrl?: string;
      };

      if (res.status === 401) {
        onError("La sesión expiró. Vuelve a iniciar sesión.");
        router.replace("/admin/blog/login");
        return;
      }

      if (!res.ok || !data.ok) {
        onError(data.error ?? "No se pudo subir el archivo.");
        return;
      }

      if (data.kind === "video" && data.videoUrl) {
        onChange({ imageUrl: undefined, videoUrl: data.videoUrl });
      } else if (data.imageUrl) {
        onChange({ videoUrl: undefined, imageUrl: data.imageUrl });
      }
    } catch {
      onError("Error de red al subir el archivo.");
    } finally {
      setPending(false);
      setUploading(false);
    }
  }

  function clearMedia() {
    onChange({ imageUrl: undefined, videoUrl: undefined });
  }

  return (
    <div className="space-y-3 rounded-lg border border-dashed border-onSurface/15 bg-night/30 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-steel">
          Ilustración opcional (imagen o vídeo)
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,.jpg,.jpeg,.png,.webp,.gif,.mp4,.webm"
            className="sr-only"
            onChange={onFileSelected}
          />
          <button
            type="button"
            disabled={pending}
            onClick={() => fileRef.current?.click()}
            className={blogAdminBtnSecondaryClass}
          >
            {pending ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                Subiendo…
              </>
            ) : (
              <>
                <ImagePlus className="h-3.5 w-3.5" aria-hidden />
                Adjuntar archivo
              </>
            )}
          </button>
          {hasMedia ? (
            <button
              type="button"
              onClick={clearMedia}
              className="inline-flex items-center gap-1 text-xs text-ember hover:underline"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden />
              Quitar
            </button>
          ) : null}
        </div>
      </div>

      {previewUrl ? (
        <div className="overflow-hidden rounded-lg border border-onSurface/12 bg-void/60">
          {isVideo ? (
            <div className="relative aspect-video w-full bg-black">
              <video
                controls
                playsInline
                preload="metadata"
                className="h-full w-full object-contain"
                src={previewUrl}
              />
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-void/80 px-1.5 py-0.5 font-mono text-[10px] text-steel">
                <Video className="h-3 w-3" aria-hidden />
                Vídeo
              </span>
            </div>
          ) : (
            <div className="relative aspect-[16/10] w-full">
              <Image
                src={previewUrl}
                alt={`Vista previa sección ${sectionIndex + 1}`}
                fill
                unoptimized
                className="object-contain p-2"
                sizes="320px"
              />
            </div>
          )}
        </div>
      ) : (
        <p className="text-[11px] leading-relaxed text-steel/75">
          JPEG, PNG, WebP, GIF (máx. 4 MB) o MP4/WebM (máx. 12 MB). Se muestra
          entre el título y el desarrollo del apartado.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs text-steel">
          Pie de foto / vídeo (español)
          <input
            value={mediaCaptionEs ?? ""}
            onChange={(e) => onChange({ mediaCaptionEs: e.target.value })}
            placeholder="Ej. Celda UR10e en aplicación de paletizado"
            className={blogAdminInputClass}
          />
        </label>
        <label className="block text-xs text-steel">
          Pie de foto / vídeo (inglés)
          <input
            value={mediaCaptionEn ?? ""}
            onChange={(e) => {
              onMediaCaptionEnManual?.();
              onChange({ mediaCaptionEn: e.target.value });
            }}
            className={blogAdminInputClass}
          />
        </label>
      </div>
    </div>
  );
}
