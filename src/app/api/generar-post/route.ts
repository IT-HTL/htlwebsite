import { NextResponse } from "next/server";

import type { BlogPostCategory } from "@/data/blog-types";
import { isStaffBlogWriter, verifyBlogApiAuth } from "@/lib/blog-api-auth";
import {
  generateBlogPostFromChat,
  parseGeminiApiError,
  type BlogAdminChatTurn,
  type BlogAdminFormSnapshot,
} from "@/lib/gemini-generate-post";

export const runtime = "nodejs";

const LOCAL_CATEGORIES = new Set<BlogPostCategory>([
  "htl-news",
  "htl-report",
  "events",
  "certifications",
]);

function parseCategory(value: unknown): BlogPostCategory | undefined {
  if (typeof value !== "string") return undefined;
  return LOCAL_CATEGORIES.has(value as BlogPostCategory)
    ? (value as BlogPostCategory)
    : undefined;
}

function parseMessages(value: unknown): BlogAdminChatTurn[] | null {
  if (!Array.isArray(value)) return null;

  const out: BlogAdminChatTurn[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const role = (item as Record<string, unknown>).role;
    const content = (item as Record<string, unknown>).content;
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string" || !content.trim()) return null;
    out.push({ role, content: content.trim() });
  }

  return out.length > 0 ? out : null;
}

function parseFormSnapshot(value: unknown): BlogAdminFormSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const o = value as Record<string, unknown>;
  const category = parseCategory(o.category);
  if (!category) return null;

  const str = (key: string) =>
    typeof o[key] === "string" && (o[key] as string).trim()
      ? (o[key] as string).trim()
      : undefined;

  const snapshot: BlogAdminFormSnapshot = {
    category,
    publishedAt: str("publishedAt"),
    courseDate: str("courseDate"),
    id: str("id"),
    certificationCapacity: str("certificationCapacity"),
    bentoSize: str("bentoSize"),
    titleEs: str("titleEs"),
    titleEn: str("titleEn"),
    excerptEs: str("excerptEs"),
    excerptEn: str("excerptEn"),
    bodyEs: str("bodyEs"),
    bodyEn: str("bodyEn"),
    objectiveKeywordsEs: str("objectiveKeywordsEs"),
    objectiveKeywordsEn: str("objectiveKeywordsEn"),
    reportTags: str("reportTags"),
    reportRelevanceEs: str("reportRelevanceEs"),
    reportRelevanceEn: str("reportRelevanceEn"),
  };

  if (Array.isArray(o.reportSections)) {
    snapshot.reportSections = o.reportSections
      .filter((item) => item && typeof item === "object")
      .map((item) => {
        const s = item as Record<string, unknown>;
        return {
          id: typeof s.id === "string" ? s.id : "",
          headingEs: typeof s.headingEs === "string" ? s.headingEs : "",
          headingEn: typeof s.headingEn === "string" ? s.headingEn : "",
          contentEs: typeof s.contentEs === "string" ? s.contentEs : "",
          contentEn: typeof s.contentEn === "string" ? s.contentEn : "",
          imageUrl: typeof s.imageUrl === "string" ? s.imageUrl : undefined,
          videoUrl: typeof s.videoUrl === "string" ? s.videoUrl : undefined,
          mediaCaptionEs:
            typeof s.mediaCaptionEs === "string" ? s.mediaCaptionEs : undefined,
          mediaCaptionEn:
            typeof s.mediaCaptionEn === "string" ? s.mediaCaptionEn : undefined,
        };
      });
  }

  return snapshot;
}

export async function POST(request: Request) {
  const staff = await isStaffBlogWriter();
  if (!staff) {
    const authError = verifyBlogApiAuth(request);
    if (authError) return authError;
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON inválido." },
      { status: 400 },
    );
  }

  const record =
    body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : null;

  const messages = parseMessages(record?.messages);
  const formSnapshot = parseFormSnapshot(record?.formSnapshot);

  if (!messages || !formSnapshot) {
    return NextResponse.json(
      {
        ok: false,
        error: "Se requieren messages (historial) y formSnapshot válidos.",
      },
      { status: 400 },
    );
  }

  try {
    const result = await generateBlogPostFromChat({ messages, formSnapshot });
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    const message = parseGeminiApiError(err);
    const status = message.includes("GEMINI_API_KEY") ? 503 : 502;
    return NextResponse.json({ ok: false, error: message }, { status });
  }
}
