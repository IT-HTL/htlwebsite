"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { BlogPostCategory } from "@/data/blog-types";
import {
  buildBlogPostFromInput,
  type CreateBlogPostInput,
  validateCreateBlogPostInput,
} from "@/lib/blog-api-validation";
import {
  clearBlogAdminSession,
  isBlogAdminAuthenticated,
  setBlogAdminSession,
  verifyBlogAdminPassword,
} from "@/lib/blog-admin-session";
import { saveBlogImage } from "@/lib/blog-image-upload";
import { appendBlogStorePost } from "@/lib/blog-store";

export type BlogAdminActionResult =
  | { ok: true; id: string; detailUrl: string }
  | { ok: false; error: string };

async function requireAdmin(): Promise<void> {
  if (!(await isBlogAdminAuthenticated())) {
    redirect("/admin/blog/login");
  }
}

async function requireAdminForAction(): Promise<string | null> {
  if (!(await isBlogAdminAuthenticated())) {
    return "Sesión expirada. Vuelve a iniciar sesión.";
  }
  return null;
}

export async function loginBlogAdmin(
  _prev: { error?: string; ok?: boolean } | null,
  formData: FormData,
): Promise<{ error?: string; ok?: boolean }> {
  const password = formData.get("password");
  if (typeof password !== "string" || !password.trim()) {
    return { error: "Introduce la clave de acceso." };
  }

  if (!verifyBlogAdminPassword(password)) {
    return { error: "Clave incorrecta." };
  }

  try {
    await setBlogAdminSession();
  } catch {
    return {
      error:
        "El servidor no tiene BLOG_API_SECRET configurado. Reinicia npm run dev o revisa Vercel.",
    };
  }

  return { ok: true };
}

export async function logoutBlogAdmin(): Promise<void> {
  await clearBlogAdminSession();
  redirect("/admin/blog/login");
}

export async function uploadBlogAdminImage(
  formData: FormData,
): Promise<{ ok: true; imageUrl: string } | { ok: false; error: string }> {
  const authError = await requireAdminForAction();
  if (authError) return { ok: false, error: authError };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Selecciona una imagen." };
  }

  try {
    const { imageUrl } = await saveBlogImage(file);
    return { ok: true, imageUrl };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al subir.";
    return { ok: false, error: message };
  }
}

export async function createBlogAdminPost(
  formData: FormData,
): Promise<BlogAdminActionResult> {
  const authError = await requireAdminForAction();
  if (authError) return { ok: false, error: authError };

  const category = formData.get("category");
  const bentoSize = formData.get("bentoSize");
  const publishedAt = formData.get("publishedAt");
  const id = formData.get("id");
  const ctaHref = formData.get("ctaHref");
  const imageUrls = formData
    .getAll("imageUrls")
    .filter((v): v is string => typeof v === "string")
    .map((v) => v.trim())
    .filter(Boolean);

  const input: CreateBlogPostInput = {
    category: category as BlogPostCategory,
    title: {
      es: String(formData.get("titleEs") ?? "").trim(),
      en: String(formData.get("titleEn") ?? "").trim(),
    },
    excerpt: {
      es: String(formData.get("excerptEs") ?? "").trim(),
      en: String(formData.get("excerptEn") ?? "").trim(),
    },
    body: {
      es: String(formData.get("bodyEs") ?? "").trim(),
      en: String(formData.get("bodyEn") ?? "").trim(),
    },
    publishedAt: String(publishedAt ?? "").trim(),
  };

  if (typeof bentoSize === "string" && bentoSize) {
    input.bentoSize = bentoSize as CreateBlogPostInput["bentoSize"];
  }
  if (typeof id === "string" && id.trim()) input.id = id.trim();
  if (imageUrls.length > 0) {
    input.imageUrls = imageUrls;
    input.imageUrl = imageUrls[0];
  }
  if (typeof ctaHref === "string" && ctaHref.trim()) {
    input.ctaHref = ctaHref.trim();
  }

  const hasBody = input.body?.es || input.body?.en;
  if (!hasBody) delete input.body;

  const validated = validateCreateBlogPostInput(input);
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const post = buildBlogPostFromInput(validated.data);

  try {
    await appendBlogStorePost(post);
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (message.startsWith("DUPLICATE_ID:")) {
      return { ok: false, error: "Ese identificador (id) ya existe. Usa otro." };
    }
    const detail =
      process.env.NODE_ENV === "development" && message
        ? ` (${message})`
        : "";
    return {
      ok: false,
      error: `No se pudo guardar la publicación.${detail}`,
    };
  }

  revalidatePath("/blog");
  revalidatePath("/en/blog");
  revalidatePath(`/blog/${post.id}`);
  revalidatePath(`/en/blog/${post.id}`);

  return {
    ok: true,
    id: post.id,
    detailUrl: `/blog/${post.id}`,
  };
}
