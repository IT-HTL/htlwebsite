import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogPostDetailClient } from "@/components/blog/BlogPostDetailClient";
import { blogCopy } from "@/data/blog-content";
import { getBlogPostByIdServer } from "@/lib/blog-server";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const revalidate = 3600;

export async function generateStaticParams() {
  const { getAllBlogPostsServer } = await import("@/lib/blog-server");
  const posts = await getAllBlogPostsServer();
  return posts.map((post) => ({ id: post.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await getBlogPostByIdServer(id);
  if (!post) {
    return { title: blogCopy.postNotFound.es };
  }

  const path = `/blog/${id}`;
  const enPath = `/en/blog/${id}`;

  return {
    title: post.title.es,
    description: post.excerpt.es,
    keywords:
      post.category === "htl-report"
        ? post.objectiveKeywords?.es
        : undefined,
    alternates: canonicalAlternatesBilingual(path, enPath, "es"),
    openGraph: post.imageUrl
      ? { images: [{ url: post.imageUrl }] }
      : undefined,
  };
}

export default async function BlogPostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getBlogPostByIdServer(id);
  if (!post) notFound();

  return <BlogPostDetailClient post={post} blogListPath="/blog" />;
}
