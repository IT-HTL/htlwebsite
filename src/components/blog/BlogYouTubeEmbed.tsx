"use client";

import { blogCopy } from "@/data/blog-content";
import type { Locale } from "@/data/navigation";

type Props = {
  videoId: string;
  title: string;
  locale: Locale;
};

export function BlogYouTubeEmbed({ videoId, title, locale: L }: Props) {
  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-onSurface/10 bg-night/80 shadow-glass">
      <p className="border-b border-onSurface/8 px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-steel">
        {blogCopy.video[L]}
      </p>
      <div className="aspect-video bg-black">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    </div>
  );
}
