"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { ArrowUpRight, Calendar, ChevronRight, FileText } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { ReportSectionBlock } from "@/components/blog/ReportSectionBlock";
import { ProductHeroImage } from "@/components/product/ProductHeroImage";
import { useLanguage } from "@/contexts/language-context";
import { blogCategoryLabels, blogCopy } from "@/data/blog-content";
import type { BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";
import {
  getReportHeroImageConfig,
  REPORT_HERO_MIN_HEIGHT,
  REPORT_HERO_MIN_HEIGHT_SM,
} from "@/lib/blog-report-media";
import { formatReportSectionNumber, resolveReportSections } from "@/lib/blog-report-utils";
import { formatBlogDate, resolveBlogDisplayDate, resolvePostCoverUrl } from "@/lib/blog-utils";

const easOut = [0.22, 1, 0.36, 1] as const;

type Props = {
  post: BlogPost;
  blogListPath: string;
};

function ReportTableOfContents({
  sections,
  activeId,
  locale,
  onNavigate,
}: {
  sections: { id: string; title: string; index: number }[];
  activeId: string | null;
  locale: Locale;
  onNavigate: (id: string) => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <nav
      aria-label={blogCopy.reportTocTitle[locale]}
      className="rounded-2xl border border-onSurface/10 bg-night/70 p-4 shadow-glass backdrop-blur-md sm:p-5"
    >
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-glow/90">
        {blogCopy.reportTocTitle[locale]}
      </p>
      <ol className="relative mt-4 space-y-1">
        {sections.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id} className="relative">
              <button
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative flex w-full items-start gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm transition duration-300 ${
                  isActive
                    ? "text-accent-glow"
                    : "text-steel hover:bg-onSurface/6 hover:text-heading"
                }`}
              >
                {isActive && !reduceMotion ? (
                  <motion.span
                    layoutId="report-toc-active"
                    className="absolute inset-0 rounded-xl bg-accent/12 ring-1 ring-accent/25"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                ) : isActive ? (
                  <span className="absolute inset-0 rounded-xl bg-accent/12 ring-1 ring-accent/25" />
                ) : null}
                <span
                  className={`relative z-[1] mt-0.5 font-mono text-[10px] font-bold tabular-nums ${
                    isActive ? "text-accent-glow" : "text-steel/60"
                  }`}
                >
                  {formatReportSectionNumber(item.index)}
                </span>
                <span
                  className={`relative z-[1] min-w-0 flex-1 leading-snug ${
                    isActive ? "font-medium" : ""
                  }`}
                >
                  {item.title}
                </span>
                <ChevronRight
                  className={`relative z-[1] mt-0.5 h-3.5 w-3.5 shrink-0 transition ${
                    isActive ? "translate-x-0.5 opacity-100" : "opacity-0"
                  }`}
                  aria-hidden
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ReportHeroFallback({ title }: { title: string }) {
  return (
    <div className="mir-amr-hero-root pointer-events-none absolute inset-0 z-0" aria-hidden>
      <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-accent/12 via-night to-void">
        <div className="absolute -right-16 top-1/4 h-64 w-64 rounded-full bg-accent/20 blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 h-48 w-48 rounded-full bg-ember/10 blur-[80px]" />
      </div>
      <div className="absolute inset-0 flex items-center justify-end pe-8 opacity-[0.07] sm:pe-16">
        <FileText className="h-48 w-48 sm:h-64 sm:w-64" strokeWidth={0.75} />
      </div>
      <div className="mir-amr-hero-overlay-h absolute inset-0 bg-gradient-to-r from-void from-0% via-void/95 via-[38%] to-transparent to-[90%]" />
      <div className="mir-amr-hero-overlay-v absolute inset-0 bg-gradient-to-b from-void/55 via-void/10 to-void/95" />
      <span className="sr-only">{title}</span>
    </div>
  );
}

export function BlogReportDetail({ post, blogListPath }: Props) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  const sections = resolveReportSections(post.reportSections, L);
  const tocItems = sections.map((s, index) => ({
    id: s.id,
    title: s.heading[L],
    index,
  }));

  const [activeId, setActiveId] = useState<string | null>(
    tocItems[0]?.id ?? null,
  );
  const observerRef = useRef<IntersectionObserver | null>(null);
  const articleRef = useRef<HTMLElement>(null);

  const displayDate = resolveBlogDisplayDate(post);
  const ctaHref = post.ctaHref ?? "/contacto";
  const keywords = post.objectiveKeywords?.[L] ?? [];
  const coverUrl = resolvePostCoverUrl(post);
  const heroImageConfig = coverUrl ? getReportHeroImageConfig(coverUrl) : null;

  const { scrollYProgress } = useScroll({
    target: articleRef,
    offset: ["start end", "end start"],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });
  const heroBlurY = useTransform(smoothProgress, [0, 0.35], [0, -24]);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveId(id);
  }, []);

  useEffect(() => {
    observerRef.current?.disconnect();

    const ids = tocItems.map((t) => t.id);
    if (ids.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-22% 0px -52% 0px", threshold: [0, 0.2, 0.45, 0.75] },
    );

    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    observerRef.current = observer;
    return () => observer.disconnect();
  }, [tocItems]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title[L],
    description: post.excerpt[L],
    datePublished: post.publishedAt,
    keywords: keywords.join(", "),
    articleSection: post.reportTags?.join(", "),
    image: coverUrl,
  };

  const heroStyle = {
    "--hero-banner-min-h": REPORT_HERO_MIN_HEIGHT,
    "--hero-banner-min-h-sm": REPORT_HERO_MIN_HEIGHT_SM,
  } as React.CSSProperties;

  return (
    <div className="blog-post-theme-scope relative min-h-full flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Barra de progreso de lectura */}
      <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset))] z-50 h-0.5 origin-left bg-transparent">
        <motion.div
          className="h-full bg-gradient-to-r from-accent via-accent-glow to-accent/60 shadow-[0_0_12px_rgba(56,189,248,0.45)]"
          style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        />
      </div>

      {/* Hero con portada (estilo página de producto) */}
      <section className="relative z-[1] w-full overflow-hidden border-b border-onSurface/8">
        <div className="absolute inset-0 bg-void" aria-hidden />
        {heroImageConfig ? (
          <ProductHeroImage config={heroImageConfig} />
        ) : (
          <ReportHeroFallback title={post.title[L]} />
        )}

        <motion.div
          style={{
            ...heroStyle,
            ...(reduceMotion ? {} : { y: heroBlurY }),
          }}
          className="mir-amr-hero-content relative z-10 mx-auto max-w-6xl px-3 pb-10 pt-10 sm:px-4 sm:pb-12 sm:pt-14 lg:px-8 lg:pt-16"
          data-hero-banner-height=""
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: easOut }}
          >
            <Link
              href={blogListPath}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-glow transition hover:underline"
            >
              {blogCopy.backToBlog[L]}
            </Link>

            <div className="mt-5 flex flex-wrap items-center gap-2 sm:mt-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow backdrop-blur-sm">
                <FileText className="h-3 w-3" aria-hidden />
                {blogCategoryLabels[post.category][L]}
              </span>
              <time
                dateTime={displayDate}
                className="inline-flex items-center gap-1 rounded-full border border-onSurface/12 bg-night/50 px-2.5 py-1 font-mono text-[10px] text-steel/90 backdrop-blur-sm"
              >
                <Calendar className="h-3 w-3" aria-hidden />
                {formatBlogDate(displayDate, L)}
              </time>
              {post.reportTags?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-onSurface/10 bg-onSurface/8 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-steel backdrop-blur-sm"
                >
                  {tag}
                </span>
              ))}
            </div>

            <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-accent-glow/80 sm:mt-6">
              {blogCopy.reportHeroEyebrow[L]}
            </p>

            <h1 className="mt-2 max-w-3xl font-display text-3xl font-semibold tracking-tight text-heading sm:text-4xl lg:text-[2.65rem] lg:leading-[1.08]">
              {post.title[L]}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-frost/90 sm:mt-5 sm:text-lg sm:leading-relaxed">
              {post.excerpt[L]}
            </p>

            {keywords.length > 0 ? (
              <div className="mt-5 flex max-w-2xl flex-wrap gap-1.5 sm:mt-6">
                {keywords.slice(0, 4).map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md border border-onSurface/10 bg-void/40 px-2 py-0.5 text-[10px] text-steel/85 backdrop-blur-sm"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      </section>

      <article
        ref={articleRef}
        className="relative z-[1] mx-auto max-w-6xl px-3 pb-16 pt-8 sm:px-4 sm:pb-20 sm:pt-10 lg:px-8 lg:pb-24"
      >
        <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-[length:48px_48px] opacity-[0.06]" />

        {tocItems.length > 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: easOut }}
            className="relative mb-8 lg:hidden"
          >
            <ReportTableOfContents
              sections={tocItems}
              activeId={activeId}
              locale={L}
              onNavigate={scrollToSection}
            />
          </motion.div>
        ) : null}

        <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0 space-y-6 sm:space-y-8">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={reduceMotion ? undefined : { opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="flex items-center gap-3"
            >
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
              <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-steel/70">
                {blogCopy.reportBodyStart[L]}
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
            </motion.div>

            {sections.map((section, index) => (
              <ReportSectionBlock
                key={section.id}
                id={section.id}
                index={index}
                heading={section.heading[L]}
                content={section.content[L]}
                sectionLabel={blogCopy.reportSectionLabel[L]}
                imageUrl={section.imageUrl}
                videoUrl={section.videoUrl}
                mediaCaption={section.mediaCaption?.[L]}
              />
            ))}

            <motion.aside
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.55, ease: easOut }}
              className="relative overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/12 via-night/85 to-void shadow-glass"
            >
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-accent/20 blur-3xl"
                aria-hidden
              />
              <div className="relative p-6 sm:p-8">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-glow">
                  HTL Electronics
                </p>
                <h2 className="mt-2 font-display text-xl font-semibold text-heading sm:text-2xl">
                  {blogCopy.reportCtaTitle[L]}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
                  {blogCopy.reportCtaBody[L]}
                </p>
                <motion.div whileHover={reduceMotion ? undefined : { scale: 1.02 }} whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
                  <Link
                    href={ctaHref}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent/25 px-5 py-3.5 text-sm font-semibold text-accent-glow ring-1 ring-accent/40 transition hover:bg-accent/35 sm:w-auto"
                  >
                    {blogCopy.reportCtaButton[L]}
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </Link>
                </motion.div>
              </div>
            </motion.aside>
          </div>

          {tocItems.length > 0 ? (
            <aside className="hidden lg:block">
              <div className="sticky top-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+1.25rem)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeId ?? "toc"}
                    initial={reduceMotion ? false : { opacity: 0.92 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ReportTableOfContents
                      sections={tocItems}
                      activeId={activeId}
                      locale={L}
                      onNavigate={scrollToSection}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </aside>
          ) : null}
        </div>
      </article>
    </div>
  );
}
