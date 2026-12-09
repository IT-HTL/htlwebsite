import type { Metadata } from "next";

import { BlogPageClient } from "@/components/blog/BlogPageClient";
import { getAllBlogPostsServer } from "@/lib/blog-server";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Artículos, eventos, certificaciones, vídeos y publicaciones de HTL Electronics sobre tecnologías colaborativas e intralogística.",
  alternates: canonicalAlternatesBilingual("/blog", "/en/blog", "es"),
};

export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await getAllBlogPostsServer();
  return <BlogPageClient posts={posts} />;
}
