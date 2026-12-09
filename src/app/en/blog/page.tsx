import type { Metadata } from "next";

import { BlogPageClient } from "@/components/blog/BlogPageClient";
import { getAllBlogPostsServer } from "@/lib/blog-server";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Articles, events, certifications, videos and posts from HTL Electronics about collaborative technologies and intralogistics.",
  alternates: canonicalAlternatesBilingual("/blog", "/en/blog", "en"),
};

export const revalidate = 3600;

export default async function EnBlogPage() {
  const posts = await getAllBlogPostsServer();
  return <BlogPageClient posts={posts} />;
}
