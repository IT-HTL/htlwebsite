"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Calendar, ExternalLink, Share2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { BlogCertificationCapacity } from "@/components/blog/BlogCertificationCapacity";
import { BlogPostGallery } from "@/components/blog/BlogGalleryCarousel";
import { BlogReportDetail } from "@/components/blog/BlogReportDetail";
import { BlogYouTubeEmbed } from "@/components/blog/BlogYouTubeEmbed";
import { useLanguage } from "@/contexts/language-context";
import {
  blogCategoryLabels,
  blogCopy,
} from "@/data/blog-content";
import type { BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";
import {
  formatBlogDate,
  resolveBlogDisplayDate,
  resolveCertificationCapacity,
  resolvePostGallery,
} from "@/lib/blog-utils";
import { buildCertificationContactHref } from "@/lib/contact-utils";

const easOut = [0.22, 1, 0.36, 1] as const;

function DetailScrollPanel({
  title,
  subtitle,
  children,
  maxHeight = "max-h-36",
  accent,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  maxHeight?: string;
  accent?: "linkedin" | "htl" | "default";
}) {
  const headerClass =
    accent === "linkedin"
      ? "border-[#0A66C2]/20 bg-[#0A66C2]/8"
      : accent === "htl"
        ? "border-accent/20 bg-accent/5"
        : "border-onSurface/10 bg-onSurface/4";

  return (
    <div className={`mt-4 overflow-hidden rounded-xl border ${headerClass}`}>
      <div className="border-b border-inherit px-3 py-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
          {title}
        </p>
        {subtitle ? (
          <p className="mt-0.5 truncate text-xs font-medium text-heading">
            {subtitle}
          </p>
        ) : null}
      </div>
      <div
        className={`${maxHeight} overflow-y-auto overscroll-contain px-3 py-2.5 text-sm leading-relaxed text-steel [scrollbar-width:thin]`}
      >
        {children}
      </div>
    </div>
  );
}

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

type Props = {
  post: BlogPost;
  blogListPath: string;
};

export function BlogPostDetailClient({ post, blogListPath }: Props) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();

  if (post.category === "htl-report") {
    return <BlogReportDetail post={post} blogListPath={blogListPath} />;
  }

  const L: Locale = locale === "es" ? "es" : "en";

  const body = post.body?.[L] ?? post.excerpt[L];
  const originalBody = post.originalBody?.[L] ?? body;
  const htlCommentary = post.htlCommentary?.[L];
  const gallery = resolvePostGallery(post);
  const certificationCapacity = resolveCertificationCapacity(post);

  const displayDate = resolveBlogDisplayDate(post);

  return (
    <div className="blog-post-theme-scope relative min-h-full flex-1">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-[length:48px_48px] opacity-15" />

      <article className="relative mx-auto max-w-4xl px-3 py-10 sm:px-4 sm:py-20 md:py-24 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: easOut }}
        >
          <Link
            href={blogListPath}
            className="inline-flex text-sm font-medium text-accent-glow hover:underline"
          >
            {blogCopy.backToBlog[L]}
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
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
              dateTime={displayDate}
              className="inline-flex items-center gap-1 font-mono text-[10px] text-steel/80"
            >
              <Calendar className="h-3 w-3" aria-hidden />
              {post.category === "certifications"
                ? `${blogCopy.certificationCourseDate[L]}: ${formatBlogDate(displayDate, L)}`
                : formatBlogDate(displayDate, L)}
            </time>
          </div>

          <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl md:text-4xl">
            {post.title[L]}
          </h1>

          {certificationCapacity ? (
            <BlogCertificationCapacity
              capacity={certificationCapacity}
              locale={L}
              variant="inline"
            />
          ) : null}

          {post.isSharedPost ? (
            <div
              className="mt-5 overflow-hidden rounded-xl border border-[#0A66C2]/30 bg-[#0A66C2]/10"
              role="note"
            >
              <div className="flex items-start gap-3 px-3 py-3">
                <Share2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#6eb5ff]"
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ember">
                    {blogCopy.sharedPostBadge[L]}
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-heading">
                    {post.sharedFrom?.[L]
                      ? blogCopy.sharedPostBannerWithSource[L].replace(
                          "{source}",
                          post.sharedFrom[L],
                        )
                      : blogCopy.sharedPostBanner[L]}
                  </p>
                  {post.sharedFromUrl ? (
                    <a
                      href={post.sharedFromUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#6eb5ff] hover:underline"
                    >
                      <LinkedInIcon className="h-3 w-3" aria-hidden />
                      {blogCopy.sharedPostViewProfile[L]}
                      <ExternalLink className="h-3 w-3 opacity-70" aria-hidden />
                    </a>
                  ) : null}
                </div>
              </div>
            </div>
          ) : null}

          {post.youtubeVideoId ? (
            <BlogYouTubeEmbed
              videoId={post.youtubeVideoId}
              title={post.title[L]}
              locale={L}
            />
          ) : post.videoUrl ? (
            <div className="mt-8 overflow-hidden rounded-2xl border border-onSurface/10 bg-night/80 shadow-glass">
              <p className="border-b border-onSurface/8 px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-steel">
                {blogCopy.video[L]}
              </p>
              <video
                controls
                playsInline
                preload="metadata"
                poster={post.imageUrl}
                className="aspect-video w-full bg-black"
              >
                <source src={post.videoUrl} type="video/mp4" />
              </video>
            </div>
          ) : null}

          {gallery.length > 0 && !post.videoUrl && !post.youtubeVideoId ? (
            <BlogPostGallery
              images={gallery}
              postSource={post.source}
              locale={L}
            />
          ) : null}

          {post.isSharedPost && htlCommentary ? (
            <DetailScrollPanel
              title={blogCopy.sharedPostHtlComment[L]}
              maxHeight="max-h-28"
              accent="htl"
            >
              <p className="whitespace-pre-wrap text-frost">{htlCommentary}</p>
            </DetailScrollPanel>
          ) : null}

          {post.isSharedPost ? (
            <DetailScrollPanel
              title={blogCopy.sharedPostOriginal[L]}
              subtitle={post.sharedFrom?.[L]}
              maxHeight="max-h-48 sm:max-h-56"
              accent="linkedin"
            >
              <p className="whitespace-pre-wrap">{originalBody}</p>
            </DetailScrollPanel>
          ) : post.source === "linkedin" ? (
            <DetailScrollPanel
              title={blogCategoryLabels[post.category][L]}
              maxHeight="max-h-48 sm:max-h-56"
            >
              <p className="whitespace-pre-wrap">{body}</p>
            </DetailScrollPanel>
          ) : (
            <div className="prose prose-invert mt-8 max-w-none">
              <div className="whitespace-pre-wrap text-base leading-relaxed text-steel sm:text-lg">
                {body}
              </div>
            </div>
          )}

          {gallery.length > 0 && post.videoUrl ? (
            <BlogPostGallery
              images={gallery}
              postSource={post.source}
              locale={L}
            />
          ) : null}

          <div className="mt-8 flex flex-col gap-2 border-t border-onSurface/10 pt-6 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-3 sm:pt-8">
            {post.category === "certifications" ? (
              <Link
                href={buildCertificationContactHref(
                  post.title[L],
                  L,
                  certificationCapacity,
                )}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ember/15 px-4 py-2.5 text-sm font-semibold text-ember ring-1 ring-ember/30 transition hover:bg-ember/25 sm:w-auto sm:py-2"
              >
                {blogCopy.certificationInterest[L]}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : null}
            {post.linkedInUrl ? (
              <a
                href={post.linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0A66C2]/15 px-4 py-2.5 text-sm font-semibold text-[#6eb5ff] ring-1 ring-[#0A66C2]/30 transition hover:bg-[#0A66C2]/25 sm:w-auto sm:py-2"
              >
                {blogCopy.viewOnLinkedIn[L]}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
            {post.youtubeUrl ? (
              <a
                href={post.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-red-500/15 px-4 py-2.5 text-sm font-semibold text-red-300 ring-1 ring-red-500/30 transition hover:bg-red-500/25 sm:w-auto sm:py-2"
              >
                {blogCopy.viewOnYouTube[L]}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </a>
            ) : null}
            {post.ctaHref ? (
              <Link
                href={post.ctaHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent/15 px-4 py-2.5 text-sm font-semibold text-accent-glow ring-1 ring-accent/30 transition hover:bg-accent/25 sm:w-auto sm:py-2"
              >
                {blogCopy.continueReading[L]}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : null}
          </div>
        </motion.div>
      </article>
    </div>
  );
}
