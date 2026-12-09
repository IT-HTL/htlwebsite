"use client";

import { motion, useReducedMotion } from "framer-motion";

import {
  BlogHorizontalScrollRow,
  type BlogScrollSectionId,
} from "@/components/blog/BlogHorizontalScrollRow";
import { blogFilters } from "@/data/blog-content";
import type { BlogPost, BlogPostCategory } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";

const easOut = [0.22, 1, 0.36, 1] as const;

const ALL_SECTION_ORDER: BlogPostCategory[] = [
  "htl-news",
  "htl-report",
  "events",
  "certifications",
  "linkedin",
  "youtube",
];

type Section = {
  id: BlogScrollSectionId;
  label: string;
  posts: BlogPost[];
};

function buildSections(posts: BlogPost[], locale: Locale): Section[] {
  return ALL_SECTION_ORDER.map((category) => ({
    id: category,
    label: blogFilters[category][locale],
    posts: posts.filter((p) => p.category === category),
  })).filter((section) => section.posts.length > 0);
}

type Props = {
  posts: BlogPost[];
  locale: Locale;
};

export function BlogScrollSections({ posts, locale }: Props) {
  const reduceMotion = useReducedMotion();
  const sections = buildSections(posts, locale);

  return (
    <div>
      {sections.map((section, sectionIndex) => (
        <motion.div
          key={section.id}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: reduceMotion ? 0 : sectionIndex * 0.05,
            ease: easOut,
          }}
        >
          <BlogHorizontalScrollRow
            posts={section.posts}
            locale={locale}
            label={section.label}
            sectionId={section.id}
          />
        </motion.div>
      ))}
    </div>
  );
}
