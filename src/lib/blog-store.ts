import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { BlogPost } from "@/data/blog-types";
import {
  blobToken,
  putBlob,
  readBlobText,
} from "@/lib/vercel-blob-access";

const STORE_PATH = path.join(process.cwd(), "data", "blog-posts-store.json");
const BLOB_STORE_PATH = "blog/blog-posts-store.json";

/** En desarrollo usa disco por defecto; Blob solo si BLOG_USE_BLOB_LOCAL=true. */
function shouldUseBlobStorage(): boolean {
  const token = blobToken();
  if (!token) return false;
  if (process.env.NODE_ENV === "development") {
    return process.env.BLOG_USE_BLOB_LOCAL === "true";
  }
  return true;
}

async function readBlogStoreFromBlob(): Promise<BlogPost[]> {
  if (!blobToken()) return [];

  try {
    const raw = await readBlobText(BLOB_STORE_PATH);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as BlogPost[]) : [];
  } catch {
    return [];
  }
}

async function writeBlogStoreToBlob(posts: BlogPost[]): Promise<void> {
  if (!blobToken()) throw new Error("BLOB_NOT_CONFIGURED");

  const json = JSON.stringify(posts, null, 2);
  await putBlob(BLOB_STORE_PATH, json, {
    contentType: "application/json",
    allowOverwrite: true,
    addRandomSuffix: false,
  });
}

async function readBlogStoreFromDisk(): Promise<BlogPost[]> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed as BlogPost[];
  } catch {
    return [];
  }
}

async function writeBlogStoreToDisk(posts: BlogPost[]): Promise<void> {
  const json = `${JSON.stringify(posts, null, 2)}\n`;
  await writeFile(STORE_PATH, json, "utf8");
}

export async function readBlogStorePosts(): Promise<BlogPost[]> {
  if (shouldUseBlobStorage()) return readBlogStoreFromBlob();
  return readBlogStoreFromDisk();
}

export async function writeBlogStorePosts(posts: BlogPost[]): Promise<void> {
  if (shouldUseBlobStorage()) {
    await writeBlogStoreToBlob(posts);
    return;
  }
  await writeBlogStoreToDisk(posts);
}

export async function appendBlogStorePost(post: BlogPost): Promise<BlogPost> {
  const posts = await readBlogStorePosts();
  if (posts.some((p) => p.id === post.id)) {
    throw new Error(`DUPLICATE_ID:${post.id}`);
  }
  posts.push(post);
  await writeBlogStorePosts(posts);
  return post;
}

export async function getBlogStorePostById(
  id: string,
): Promise<BlogPost | null> {
  const posts = await readBlogStorePosts();
  return posts.find((p) => p.id === id) ?? null;
}

export async function updateBlogStorePost(post: BlogPost): Promise<BlogPost> {
  const posts = await readBlogStorePosts();
  const index = posts.findIndex((p) => p.id === post.id);
  if (index < 0) {
    throw new Error(`NOT_FOUND:${post.id}`);
  }
  posts[index] = post;
  await writeBlogStorePosts(posts);
  return post;
}

export async function deleteBlogStorePost(id: string): Promise<boolean> {
  const posts = await readBlogStorePosts();
  const next = posts.filter((p) => p.id !== id);
  if (next.length === posts.length) return false;
  await writeBlogStorePosts(next);
  return true;
}
