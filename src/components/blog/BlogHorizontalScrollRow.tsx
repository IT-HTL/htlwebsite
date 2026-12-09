"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Award, Calendar, ChevronLeft, ChevronRight, FileText, Newspaper } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { BlogBentoCard } from "@/components/blog/BlogBentoGrid";
import { blogCopy } from "@/data/blog-content";
import type { BlogFilter, BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";

const easOut = [0.22, 1, 0.36, 1] as const;

export type BlogScrollSectionId = Exclude<BlogFilter, "all"> | "filter";

type SectionTheme = {
  accent: string;
  bar: string;
  icon: ReactNode;
};

function LinkedInGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function YouTubeGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

const SECTION_THEMES: Record<BlogScrollSectionId, SectionTheme> = {
  "htl-news": {
    accent: "text-accent-glow",
    bar: "bg-accent",
    icon: <Newspaper className="h-3.5 w-3.5" aria-hidden />,
  },
  "htl-report": {
    accent: "text-accent-glow",
    bar: "bg-accent",
    icon: <FileText className="h-3.5 w-3.5" aria-hidden />,
  },
  events: {
    accent: "text-ember",
    bar: "bg-ember",
    icon: <Calendar className="h-3.5 w-3.5" aria-hidden />,
  },
  certifications: {
    accent: "text-accent-glow",
    bar: "bg-accent",
    icon: <Award className="h-3.5 w-3.5" aria-hidden />,
  },
  linkedin: {
    accent: "text-[#6eb5ff]",
    bar: "bg-[#0A66C2]",
    icon: <LinkedInGlyph className="h-3.5 w-3.5" aria-hidden />,
  },
  youtube: {
    accent: "text-red-300",
    bar: "bg-red-500",
    icon: <YouTubeGlyph className="h-3.5 w-3.5" aria-hidden />,
  },
  filter: {
    accent: "text-accent-glow",
    bar: "bg-accent",
    icon: <Newspaper className="h-3.5 w-3.5" aria-hidden />,
  },
};

type Props = {
  posts: BlogPost[];
  locale: Locale;
  label: string;
  sectionId?: BlogScrollSectionId;
  showHeader?: boolean;
};

export function BlogHorizontalScrollRow({
  posts,
  locale,
  label,
  sectionId = "filter",
  showHeader = true,
}: Props) {
  const reduceMotion = useReducedMotion();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [progress, setProgress] = useState(0);
  const [thumbWidth, setThumbWidth] = useState(100);

  const theme = SECTION_THEMES[sectionId];

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScroll = scrollWidth - clientWidth;
    setCanLeft(scrollLeft > 8);
    setCanRight(maxScroll > 8 && scrollLeft < maxScroll - 8);
    setProgress(maxScroll > 0 ? scrollLeft / maxScroll : 0);
    setThumbWidth(
      scrollWidth > 0 ? Math.max(16, (clientWidth / scrollWidth) * 100) : 100,
    );
  }, []);

  useEffect(() => {
    updateScrollState();
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateScrollState, { passive: true });
    const ro = new ResizeObserver(updateScrollState);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", updateScrollState);
      ro.disconnect();
    };
  }, [updateScrollState, posts.length]);

  const scrollBy = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = el.querySelector("li")?.clientWidth ?? 300;
    el.scrollBy({
      left: direction * (cardWidth + 16),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const scrollPrev = blogCopy.scrollPrev[locale];
  const scrollNext = blogCopy.scrollNext[locale];

  return (
    <section aria-label={label} className="border-t border-onSurface/8 pt-5 first:border-t-0 first:pt-0 sm:pt-6">
      {showHeader ? (
        <div className="mb-3 flex items-center justify-between gap-2 sm:gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className={`shrink-0 ${theme.accent}`}>{theme.icon}</span>
              <h2 className="truncate font-display text-sm font-semibold text-heading sm:text-lg">
                {label}
              </h2>
            </div>
            <p className="mt-0.5 font-mono text-[10px] text-steel/55 sm:hidden">
              {posts.length}{" "}
              {posts.length === 1
                ? locale === "es"
                  ? "publicación"
                  : "post"
                : blogCopy.results[locale]}
            </p>
          </div>
          {canLeft || canRight ? (
            <div className="flex shrink-0 items-center gap-2">
              <p className="hidden font-mono text-[10px] text-steel/55 sm:inline">
                {posts.length}{" "}
                {posts.length === 1
                  ? locale === "es"
                    ? "publicación"
                    : "post"
                  : blogCopy.results[locale]}
              </p>
              <div className="flex gap-1">
              <button
                type="button"
                onClick={() => scrollBy(-1)}
                disabled={!canLeft}
                aria-label={scrollPrev}
                className="flex h-7 w-7 items-center justify-center rounded-full text-steel transition hover:bg-onSurface/8 hover:text-frost disabled:pointer-events-none disabled:opacity-25"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => scrollBy(1)}
                disabled={!canRight}
                aria-label={scrollNext}
                className="flex h-7 w-7 items-center justify-center rounded-full text-steel transition hover:bg-onSurface/8 hover:text-frost disabled:pointer-events-none disabled:opacity-25"
              >
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="relative">
        {canLeft ? (
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-void to-transparent sm:w-10"
            aria-hidden
          />
        ) : null}
        {canRight ? (
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-void to-transparent sm:w-10"
            aria-hidden
          />
        ) : null}

        <div
          ref={scrollerRef}
          className="-mx-3 overflow-x-auto scroll-smooth px-3 pb-1 [touch-action:pan-x] [-ms-overflow-style:none] [scrollbar-width:none] sm:-mx-1 sm:px-1 [&::-webkit-scrollbar]:hidden"
          role="region"
          aria-label={label}
        >
          <motion.ul
            className="flex snap-x snap-mandatory gap-3 pr-3 sm:gap-4 sm:pr-0"
            role="list"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={reduceMotion ? undefined : { opacity: 1 }}
            transition={{ duration: 0.3, ease: easOut }}
          >
            {posts.map((post) => (
              <li
                key={post.id}
                className="w-[min(calc(100vw-2.5rem),288px)] shrink-0 snap-start sm:w-[280px]"
              >
                <div className="h-full min-h-[360px] sm:min-h-[380px]">
                  <BlogBentoCard post={post} locale={locale} layout="scroll" />
                </div>
              </li>
            ))}
          </motion.ul>
        </div>
      </div>

      {(canLeft || canRight) && posts.length > 1 ? (
        <div className="mt-2 px-1">
          <div className="relative h-0.5 overflow-hidden rounded-full bg-onSurface/8">
            <div
              className={`absolute inset-y-0 rounded-full ${theme.bar} opacity-80 transition-[left,width] duration-150`}
              style={{
                width: `${thumbWidth}%`,
                left: `${progress * (100 - thumbWidth)}%`,
              }}
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function resolveScrollSectionId(
  filter: BlogFilter,
): BlogScrollSectionId {
  if (filter === "all") return "filter";
  return filter;
}
