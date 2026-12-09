"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ImageIcon, Play } from "lucide-react";
import Image from "next/image";

const easOut = [0.22, 1, 0.36, 1] as const;

type Props = {
  imageUrl?: string;
  videoUrl?: string;
  caption?: string;
  heading: string;
};

export function ReportSectionMedia({
  imageUrl,
  videoUrl,
  caption,
  heading,
}: Props) {
  const reduceMotion = useReducedMotion();
  const hasVideo = Boolean(videoUrl?.trim());
  const hasImage = Boolean(imageUrl?.trim());

  if (!hasVideo && !hasImage) return null;

  return (
    <motion.figure
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8%" }}
      transition={{ duration: 0.5, ease: easOut }}
      className="my-6 overflow-hidden rounded-2xl border border-onSurface/12 bg-night/50 shadow-glass sm:my-7"
    >
      {hasVideo ? (
        <div className="relative aspect-video w-full bg-black/80">
          <video
            controls
            playsInline
            preload="metadata"
            poster={hasImage ? imageUrl : undefined}
            className="h-full w-full object-contain"
          >
            <source src={videoUrl} type="video/mp4" />
            <source src={videoUrl} type="video/webm" />
          </video>
          <div
            className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-onSurface/15 bg-void/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-steel backdrop-blur-sm"
            aria-hidden
          >
            <Play className="h-3 w-3" />
            Video
          </div>
        </div>
      ) : (
        <div className="relative w-full bg-gradient-to-br from-graphite/60 via-night/80 to-void">
          <div className="relative mx-auto max-h-[min(420px,58vw)] w-full">
            <Image
              src={imageUrl!}
              alt={caption?.trim() || heading}
              width={1200}
              height={675}
              unoptimized
              className="mx-auto h-auto max-h-[min(420px,58vw)] w-full object-contain p-3 sm:p-4"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 720px"
            />
          </div>
          <div
            className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-onSurface/15 bg-void/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-steel backdrop-blur-sm"
            aria-hidden
          >
            <ImageIcon className="h-3 w-3" />
            Fig.
          </div>
        </div>
      )}

      {caption?.trim() ? (
        <figcaption className="border-t border-onSurface/10 px-4 py-3 text-xs leading-relaxed text-steel/90 sm:px-5">
          {caption}
        </figcaption>
      ) : null}
    </motion.figure>
  );
}
