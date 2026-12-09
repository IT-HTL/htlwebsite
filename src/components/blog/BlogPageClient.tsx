"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useMemo, useState } from "react";

import { BlogScrollSections } from "@/components/blog/BlogScrollSections";
import {
  BlogHorizontalScrollRow,
  resolveScrollSectionId,
} from "@/components/blog/BlogHorizontalScrollRow";
import { ProductHeroImage } from "@/components/product/ProductHeroImage";
import { useLanguage } from "@/contexts/language-context";
import {
  BLOG_FILTER_IDS,
  blogCopy,
  blogFilters,
} from "@/data/blog-content";
import type { BlogFilter, BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";
import {
  BLOG_HERO_MIN_HEIGHT,
  BLOG_HERO_MIN_HEIGHT_SM,
  getBlogHeroImageConfig,
} from "@/lib/blog-page-media";
import { SOCIAL_LINKEDIN_URL, SOCIAL_YOUTUBE_URL } from "@/lib/constants";
import { filterBlogPosts } from "@/lib/blog-utils";

const easOut = [0.22, 1, 0.36, 1] as const;

function FilterPill({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:px-3.5 ${
        active
          ? "bg-accent/20 text-accent-glow ring-1 ring-accent/40"
          : "bg-onSurface/4 text-steel hover:bg-onSurface/8 hover:text-frost"
      }`}
    >
      {label}
    </button>
  );
}

type Props = {
  posts: BlogPost[];
};

export function BlogPageClient({ posts }: Props) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  const [activeFilter, setActiveFilter] = useState<BlogFilter>("all");

  const filteredPosts = useMemo(
    () => filterBlogPosts(posts, activeFilter),
    [posts, activeFilter],
  );

  const hasLinkedIn = posts.some((p) => p.source === "linkedin");
  const hasYouTube = posts.some((p) => p.source === "youtube");
  const socialUnavailable =
    !hasLinkedIn &&
    !hasYouTube &&
    (activeFilter === "all" ||
      activeFilter === "linkedin" ||
      activeFilter === "youtube");

  const heroConfig = getBlogHeroImageConfig();

  return (
    <div className="relative flex-1">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-[length:48px_48px] opacity-[0.04]" />

      <section className="relative z-[1] w-full overflow-hidden border-b border-onSurface/8">
        <div className="absolute inset-0 bg-void" aria-hidden />
        <ProductHeroImage config={heroConfig} />
        <div
          className="mir-amr-hero-content relative z-10 mx-auto max-w-7xl px-3 pb-10 pt-12 sm:px-4 sm:pb-12 sm:pt-16 lg:px-8 lg:pt-20"
          style={
            {
              "--hero-banner-min-h": BLOG_HERO_MIN_HEIGHT,
              "--hero-banner-min-h-sm": BLOG_HERO_MIN_HEIGHT_SM,
            } as React.CSSProperties
          }
          data-hero-banner-height=""
        >
          <motion.header
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easOut }}
            className="max-w-3xl"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent-glow sm:text-xs sm:tracking-[0.26em]">
              {blogCopy.eyebrow[L]}
            </p>
            <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl md:text-4xl lg:text-5xl">
              {blogCopy.title[L]}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-steel sm:text-lg">
              {blogCopy.subtitle[L]}
            </p>
          </motion.header>
        </div>
      </section>

      <div className="relative z-[1] mx-auto max-w-7xl px-3 pb-14 sm:px-4 sm:pb-20 md:pb-24 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{
            duration: 0.45,
            delay: reduceMotion ? 0 : 0.08,
            ease: easOut,
          }}
          className="mt-8 sm:mt-10"
        >
          <nav
            className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
            aria-label={L === "es" ? "Filtrar publicaciones" : "Filter posts"}
          >
            {BLOG_FILTER_IDS.map((id) => (
              <FilterPill
                key={id}
                active={activeFilter === id}
                onClick={() => setActiveFilter(id)}
                label={blogFilters[id][L]}
              />
            ))}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="font-mono text-[11px] text-steel">
              {filteredPosts.length} {blogCopy.results[L]}
            </p>
            {hasLinkedIn ? (
              <a
                href={SOCIAL_LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-accent-glow hover:underline"
              >
                {blogCopy.linkedInViewAll[L]}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            ) : null}
            {hasYouTube ? (
              <a
                href={SOCIAL_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] text-accent-glow hover:underline"
              >
                {blogCopy.youtubeViewAll[L]}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </a>
            ) : null}
          </div>

          {hasLinkedIn || hasYouTube ? (
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-steel/75">
              {blogCopy.socialSyncNotice[L]}
            </p>
          ) : socialUnavailable ? (
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-steel/75">
              {blogCopy.linkedInSyncError[L]}
            </p>
          ) : null}
        </motion.div>

        <div className="mt-8 sm:mt-10">
          {filteredPosts.length > 0 ? (
            activeFilter === "all" ? (
              <BlogScrollSections posts={filteredPosts} locale={L} />
            ) : (
              <BlogHorizontalScrollRow
                posts={filteredPosts}
                locale={L}
                label={blogFilters[activeFilter][L]}
                sectionId={resolveScrollSectionId(activeFilter)}
              />
            )
          ) : (
            <p className="rounded-2xl border border-onSurface/10 bg-graphite/40 px-6 py-12 text-center text-sm text-steel">
              {blogCopy.empty[L]}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
