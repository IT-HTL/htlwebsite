"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  Calendar,
  FileText,
  Newspaper,
  Play,
  Share2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import {
  blogCategoryLabels,
  blogCopy,
} from "@/data/blog-content";
import type { BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";
import { BlogCertificationCapacity } from "@/components/blog/BlogCertificationCapacity";
import {
  blogBentoGridClass,
  blogDetailPath,
  formatBlogDate,
  resolveBlogDisplayDate,
  isLinkedInMediaImage,
  isSparseBlogPost,
  isYouTubeThumbnail,
  linkedInImagePreview,
  resolveCertificationCapacity,
  resolvePostCoverUrl,
} from "@/lib/blog-utils";
import { buildCertificationContactHref } from "@/lib/contact-utils";

const easOut = [0.22, 1, 0.36, 1] as const;

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

const CATEGORY_RING: Record<BlogPost["category"], string> = {
  "htl-news": "border-onSurface/10 hover:border-accent/30",
  "htl-report":
    "border-accent/25 hover:border-accent/45 hover:shadow-[0_0_28px_rgba(56,189,248,0.1)]",
  linkedin:
    "border-[#0A66C2]/25 hover:border-[#0A66C2]/45 hover:shadow-[0_0_28px_rgba(10,102,194,0.12)]",
  youtube:
    "border-red-500/25 hover:border-red-500/45 hover:shadow-[0_0_28px_rgba(239,68,68,0.12)]",
  events:
    "border-ember/30 hover:border-ember/45 hover:shadow-[0_0_28px_rgba(251,146,60,0.12)]",
  certifications:
    "border-accent/30 hover:border-accent/45 hover:shadow-glow-bento",
};

const PLACEHOLDER_SURFACE: Record<BlogPost["category"], string> = {
  "htl-news": "from-accent/20 via-night/70 to-void/90",
  "htl-report": "from-accent/15 via-night/75 to-void/90",
  linkedin: "from-[#0A66C2]/25 via-night/70 to-void/90",
  youtube: "from-red-600/25 via-night/70 to-void/90",
  events: "from-ember/25 via-night/70 to-void/90",
  certifications: "from-accent/20 via-night/70 to-void/90",
};

function CategoryPlaceholder({
  post,
  large,
}: {
  post: BlogPost;
  large?: boolean;
}) {
  const Icon =
    post.source === "linkedin"
      ? LinkedInIcon
      : post.source === "youtube"
        ? YouTubeIcon
        : post.category === "events"
          ? Calendar
          : post.category === "certifications"
            ? Award
            : post.category === "htl-report"
              ? FileText
            : post.category === "htl-news"
              ? Newspaper
              : null;

  if (!Icon) {
    return (
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-steel/60">
        HTL
      </span>
    );
  }

  const iconClass = large ? "h-12 w-12 sm:h-14 sm:w-14" : "h-10 w-10";
  const toneClass =
    post.category === "linkedin"
      ? "text-[#6eb5ff]"
      : post.category === "youtube"
        ? "text-red-400"
        : post.category === "events"
          ? "text-ember"
          : post.category === "certifications"
            ? "text-accent-glow"
            : "text-steel/80";

  return <Icon className={`${iconClass} ${toneClass}`} aria-hidden />;
}

type CardProps = {
  post: BlogPost;
  locale: Locale;
  layout?: "bento" | "scroll";
};

export function BlogBentoCard({
  post,
  locale: L,
  layout = "bento",
}: CardProps) {
  const isScroll = layout === "scroll";
  const isFeatured = !isScroll && post.bentoSize === "featured";
  const isTall = !isScroll && post.bentoSize === "tall";
  const isLargeCell = isFeatured || isTall;
  const sparse = !isScroll && isSparseBlogPost(post, L);
  const detailHref = blogDetailPath(post.id, L);
  const coverBase = resolvePostCoverUrl(post);
  const initialCover =
    coverBase && post.source === "linkedin"
      ? linkedInImagePreview(coverBase)
      : coverBase;
  const [coverSrc, setCoverSrc] = useState(initialCover);
  const coverIsMedia =
    coverSrc != null &&
    (isLinkedInMediaImage(coverSrc) ||
      isYouTubeThumbnail(coverSrc) ||
      post.source === "local");
  const certificationCapacity = resolveCertificationCapacity(post);

  const handleCoverError = () => {
    if (!coverBase || post.source !== "linkedin") return;
    if (coverSrc !== coverBase) {
      setCoverSrc(coverBase);
      return;
    }
    if (coverSrc.includes("feedshare-shrink_1280")) {
      setCoverSrc(
        coverSrc.replace("feedshare-shrink_1280", "feedshare-shrink_800"),
      );
    }
  };

  const heroClass =
    isScroll || (!isLargeCell && !sparse)
      ? "relative aspect-[16/10]"
      : sparse
        ? isLargeCell
          ? "relative min-h-[168px] flex-1 sm:min-h-[200px]"
          : "relative aspect-[16/10]"
        : isLargeCell
          ? "relative min-h-[140px]"
          : "relative aspect-[16/10]";

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-graphite/45 shadow-glass backdrop-blur-xl transition-colors ${isScroll || sparse ? "h-full" : "h-full"} ${CATEGORY_RING[post.category]}`}
    >
      {post.isSharedPost ? (
        <div className="flex items-center gap-1.5 border-b border-[#0A66C2]/25 bg-[#0A66C2]/10 px-3 py-1.5">
          <Share2 className="h-3.5 w-3.5 shrink-0 text-[#6eb5ff]" aria-hidden />
          <p className="truncate font-mono text-[10px] font-semibold uppercase tracking-wide text-[#6eb5ff]">
            {post.sharedFrom?.[L]
              ? `${blogCopy.sharedPostBadge[L]} · ${post.sharedFrom[L]}`
              : blogCopy.sharedPostBadge[L]}
          </p>
        </div>
      ) : null}
      <Link
        href={detailHref}
        className={`relative block overflow-hidden border-b border-onSurface/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
          sparse && isLargeCell
            ? "flex min-h-0 flex-1 flex-col bg-gradient-to-b " +
              PLACEHOLDER_SURFACE[post.category]
            : "bg-gradient-to-b from-night/80 to-void/50"
        }`}
      >
        <div className={heroClass}>
          {coverSrc ? (
            <Image
              src={coverSrc}
              alt=""
              fill
              onError={handleCoverError}
              unoptimized={
                post.source === "linkedin" ||
                coverSrc.startsWith("/api/blog/media/") ||
                /\.blob\.vercel-storage\.com/i.test(coverSrc)
              }
              className={`transition-transform duration-500 group-hover:scale-[1.03] ${
                coverIsMedia || post.source === "local"
                  ? "object-cover"
                  : "object-contain p-4"
              }`}
              sizes={
                isFeatured
                  ? "(max-width: 640px) 100vw, 50vw"
                  : "(max-width: 640px) 50vw, 25vw"
              }
            />
          ) : (
            <div
              className={`flex h-full min-h-[inherit] items-center justify-center bg-gradient-to-br ${PLACEHOLDER_SURFACE[post.category]}`}
            >
              <CategoryPlaceholder post={post} large={sparse && isLargeCell} />
            </div>
          )}
          {post.source === "youtube" && post.imageUrl ? (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600/90 text-white shadow-lg">
                <Play className="h-5 w-5 fill-current pl-0.5" aria-hidden />
              </span>
            </div>
          ) : null}
        </div>
        {!sparse || coverSrc ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-graphite/90 via-transparent to-transparent" />
        ) : null}
      </Link>

      <div
        className={`flex flex-col p-3 sm:p-5 ${isScroll ? "min-h-0 flex-1" : sparse ? "shrink-0" : "min-h-0 flex-1"}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
              post.category === "linkedin"
                ? "bg-[#0A66C2]/15 text-[#6eb5ff]"
                : post.category === "youtube"
                  ? "bg-red-500/15 text-red-300"
                  : post.category === "events"
                    ? "bg-ember/15 text-ember"
                    : post.category === "certifications"
                      ? "bg-accent/15 text-accent-glow"
                      : "bg-onSurface/8 text-steel"
            }`}
          >
            {post.source === "linkedin" ? (
              <LinkedInIcon className="h-3 w-3" />
            ) : post.source === "youtube" ? (
              <YouTubeIcon className="h-3 w-3" />
            ) : null}
            {blogCategoryLabels[post.category][L]}
          </span>
          <time
            dateTime={resolveBlogDisplayDate(post)}
            className="inline-flex items-center gap-1 font-mono text-[10px] text-steel/80"
          >
            <Calendar className="h-3 w-3" aria-hidden />
            {post.category === "certifications"
              ? `${blogCopy.certificationCourseDate[L]}: ${formatBlogDate(resolveBlogDisplayDate(post), L)}`
              : formatBlogDate(resolveBlogDisplayDate(post), L)}
          </time>
          {certificationCapacity ? (
            <BlogCertificationCapacity
              capacity={certificationCapacity}
              locale={L}
            />
          ) : null}
        </div>

        <Link href={detailHref} className="group/title mt-3 block">
          <h2
            className={`font-display font-semibold leading-snug text-heading transition group-hover/title:text-accent-glow ${
              isFeatured
                ? "text-xl sm:text-2xl"
                : isTall
                  ? "text-lg sm:text-xl"
                  : "text-base sm:text-lg"
            }`}
          >
            {post.title[L]}
          </h2>
        </Link>

        <p
          className={`mt-2 text-sm leading-relaxed text-steel ${
            isScroll
              ? "line-clamp-3"
              : sparse
                ? "line-clamp-2"
                : `line-clamp-3 ${isLargeCell ? "sm:line-clamp-4" : ""}`
          }`}
        >
          {post.excerpt[L]}
        </p>

        <div
          className={`flex flex-wrap items-center gap-2 ${isScroll || sparse ? "mt-auto pt-3 sm:pt-4" : "mt-auto pt-3 sm:pt-4"}`}
        >
          <Link
            href={detailHref}
            className="inline-flex max-w-full items-center gap-1 rounded-full bg-accent/15 px-3 py-1.5 text-xs font-semibold text-accent-glow ring-1 ring-accent/25 transition hover:bg-accent/25"
          >
            {blogCopy.readMore[L]}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          {post.category === "certifications" ? (
            <Link
              href={buildCertificationContactHref(
                post.title[L],
                L,
                certificationCapacity,
              )}
              className="inline-flex max-w-full items-center gap-1 rounded-full bg-ember/12 px-3 py-1.5 text-xs font-semibold text-ember ring-1 ring-ember/25 transition hover:bg-ember/20"
            >
              {blogCopy.certificationInterest[L]}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ) : null}
          {post.linkedInUrl ? (
            <a
              href={post.linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1 rounded-full bg-[#0A66C2]/12 px-3 py-1.5 text-xs font-semibold text-[#6eb5ff] ring-1 ring-[#0A66C2]/25 transition hover:bg-[#0A66C2]/20"
            >
              {blogCopy.viewOnLinkedIn[L]}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          ) : null}
          {post.youtubeUrl ? (
            <a
              href={post.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-1 rounded-full bg-red-500/12 px-3 py-1.5 text-xs font-semibold text-red-300 ring-1 ring-red-500/25 transition hover:bg-red-500/20"
            >
              {blogCopy.viewOnYouTube[L]}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

type GridProps = {
  posts: BlogPost[];
  locale: Locale;
};

export function BlogBentoGrid({ posts, locale }: GridProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.ul
      layout
      className="grid auto-rows-[minmax(120px,auto)] grid-cols-1 items-start gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4"
      role="list"
    >
      <AnimatePresence mode="popLayout">
        {posts.map((post) => {
          const sparse = isSparseBlogPost(post, locale);
          return (
            <motion.li
              key={post.id}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.28, ease: easOut }}
              className={`${blogBentoGridClass[post.bentoSize]} ${sparse ? "self-start" : ""}`}
            >
              <BlogBentoCard post={post} locale={locale} />
            </motion.li>
          );
        })}
      </AnimatePresence>
    </motion.ul>
  );
}
