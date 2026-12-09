import "server-only";

import { localBlogPosts } from "@/data/blog-posts";
import type { BlogPost } from "@/data/blog-types";
import { readBlogStorePosts } from "@/lib/blog-store";
import { mergeBlogPosts } from "@/lib/blog-utils";
import { getLinkedInBlogPosts } from "@/lib/linkedin-feed";
import { getYouTubeBlogPosts } from "@/lib/youtube-feed";

export async function getAllBlogPostsServer(): Promise<BlogPost[]> {
  const [storePosts, linkedInPosts, youtubePosts] = await Promise.all([
    readBlogStorePosts(),
    getLinkedInBlogPosts(),
    getYouTubeBlogPosts(),
  ]);
  const visibleStore = storePosts.filter((p) => !p.archived);
  const localPosts = [...localBlogPosts, ...visibleStore];
  return mergeBlogPosts(localPosts, linkedInPosts, youtubePosts);
}

export async function getBlogPostByIdServer(
  id: string,
): Promise<BlogPost | undefined> {
  const posts = await getAllBlogPostsServer();
  return posts.find((p) => p.id === id);
}
