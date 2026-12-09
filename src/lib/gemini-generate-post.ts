import {
  GoogleGenerativeAI,
  SchemaType,
  type ResponseSchema,
} from "@google/generative-ai";

import type { BlogPostCategory } from "@/data/blog-types";
import {
  slugifyId,
  validateCreateBlogPostInput,
  type CreateBlogPostInput,
} from "@/lib/blog-api-validation";

const DEFAULT_MODEL = "gemini-2.5-flash";
const FALLBACK_MODELS = ["gemini-2.0-flash-lite", "gemini-2.0-flash"] as const;
const MAX_IDEAS_LENGTH = 8_000;
const MAX_CHAT_MESSAGES = 24;
const MAX_CHAT_CHARS = 24_000;

function resolveModelCandidates(): string[] {
  const primary = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const chain = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];
  return [...new Set(chain)];
}

/** Convierte errores crudos del SDK en mensajes claros para el editor. */
export function parseGeminiApiError(err: unknown): string {
  const raw =
    err instanceof Error ? err.message : "Error desconocido al llamar a Gemini.";

  if (raw.includes("denied access") || raw.includes("[403")) {
    return (
      "Google bloqueó el acceso de tu proyecto al modelo Gemini solicitado (403). " +
      "Crea una API key nueva en Google AI Studio (https://aistudio.google.com/apikey), " +
      "vincúlala a un proyecto con facturación activa y la API «Generative Language» habilitada. " +
      "Si el problema continúa, contacta al soporte de Google AI."
    );
  }

  if (raw.includes("[429") || raw.includes("quota") || raw.includes("Quota exceeded")) {
    return (
      "Tu proyecto de Gemini no tiene cuota disponible (plan gratuito agotado o límite en 0). " +
      "Activa facturación en Google Cloud Console o revisa el uso en https://ai.dev/rate-limit."
    );
  }

  if (raw.includes("[401") || raw.includes("invalid authentication")) {
    return (
      "La API key de Gemini no es válida. Revisa GEMINI_API_KEY en .env.local y reinicia el servidor."
    );
  }

  if (raw.includes("GEMINI_API_KEY")) {
    return raw;
  }

  return `No se pudo generar el borrador con Gemini: ${raw.replace(/^\[GoogleGenerativeAI Error\]:\s*/i, "")}`;
}

const LOCALE_TEXT_SCHEMA: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    es: {
      type: SchemaType.STRING,
      description: "Texto en español, claro y profesional.",
    },
    en: {
      type: SchemaType.STRING,
      description: "Equivalente en inglés, natural y listo para publicar.",
    },
  },
  required: ["es", "en"],
};

const LOCALE_KEYWORDS_SCHEMA: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    es: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "Keywords objetivo SEO en español.",
    },
    en: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      description: "Keywords objetivo SEO en inglés.",
    },
  },
  required: ["es", "en"],
};

const REPORT_SECTION_SCHEMA: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    id: {
      type: SchemaType.STRING,
      description:
        "Slug corto para ancla HTML (minúsculas, guiones). Derívalo del título H2.",
    },
    heading: LOCALE_TEXT_SCHEMA,
    content: {
      ...LOCALE_TEXT_SCHEMA,
      description:
        "Desarrollo del apartado en ambos idiomas. Párrafos con doble salto de línea; viñetas con '- '.",
    },
  },
  required: ["id", "heading", "content"],
};

export const GEMINI_BLOG_POST_RESPONSE_SCHEMA: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    category: {
      type: SchemaType.STRING,
      format: "enum",
      enum: ["htl-news", "htl-report", "events", "certifications"],
      description:
        "Tipo de publicación: htl-news, htl-report (informe técnico SEO), events o certifications.",
    },
    bentoSize: {
      type: SchemaType.STRING,
      format: "enum",
      enum: ["compact", "tall", "featured"],
      description:
        "Tamaño en el grid: compact (noticias), featured (eventos destacados), tall (opcional).",
      nullable: true,
    },
    title: LOCALE_TEXT_SCHEMA,
    excerpt: {
      type: SchemaType.OBJECT,
      properties: {
        es: {
          type: SchemaType.STRING,
          description:
            "Resumen corto en español (1-2 frases). Para htl-report: idea de contenido / resumen ejecutivo.",
        },
        en: {
          type: SchemaType.STRING,
          description:
            "Resumen corto en inglés. Para htl-report: content idea / executive summary.",
        },
      },
      required: ["es", "en"],
    },
    body: {
      ...LOCALE_TEXT_SCHEMA,
      nullable: true,
      description:
        "Cuerpo completo en ambos idiomas. Párrafos separados por doble salto de línea; viñetas con guión y espacio (- item). Sin HTML ni Markdown.",
    },
    publishedAt: {
      type: SchemaType.STRING,
      description:
        "Fecha ISO YYYY-MM-DD: anuncio en el blog (hoy si no se indica) o fecha del evento para events/htl-news.",
    },
    courseDate: {
      type: SchemaType.STRING,
      description:
        "Solo certifications: fecha estimada del curso (YYYY-MM-DD). Obligatorio si category es certifications.",
      nullable: true,
    },
    ctaHref: {
      type: SchemaType.STRING,
      description:
        "Ruta interna opcional: /contacto, /servicios/training-center, /soluciones/robodk o /soluciones/collaborative-station.",
      nullable: true,
    },
    certificationCapacity: {
      type: SchemaType.INTEGER,
      description:
        "Plazas previstas. Obligatorio cuando category es certifications (entero 1-9999).",
      nullable: true,
    },
    id: {
      type: SchemaType.STRING,
      description:
        "Slug único para la URL del post. Debe empezar con local- y usar solo minúsculas, números y guiones (p. ej. local-curso-ur-core-sep-2026).",
    },
    objectiveKeywords: {
      ...LOCALE_KEYWORDS_SCHEMA,
      nullable: true,
      description:
        "Obligatorio para htl-report: keywords SEO objetivo por idioma (arreglos de strings).",
    },
    reportSections: {
      type: SchemaType.ARRAY,
      items: REPORT_SECTION_SCHEMA,
      nullable: true,
      description:
        "Obligatorio para htl-report: temario estructurado; cada ítem es un H2 con su desarrollo.",
    },
    reportRelevance: {
      ...LOCALE_TEXT_SCHEMA,
      nullable: true,
      description:
        "Solo htl-report: por qué es relevante estratégicamente para HTL (uso interno del editor).",
    },
    reportTags: {
      type: SchemaType.ARRAY,
      items: { type: SchemaType.STRING },
      nullable: true,
      description:
        "Solo htl-report: etiquetas temáticas (automatización, cobots, logística, AMR…).",
    },
  },
  required: ["category", "title", "excerpt", "publishedAt", "id"],
};

export const GEMINI_CHAT_RESPONSE_SCHEMA: ResponseSchema = {
  type: SchemaType.OBJECT,
  properties: {
    action: {
      type: SchemaType.STRING,
      format: "enum",
      enum: ["reply", "apply_draft"],
      description:
        "reply: solo conversar o responder dudas sin tocar el formulario. apply_draft: generar o actualizar el borrador completo.",
    },
    reply: {
      type: SchemaType.STRING,
      description:
        "Mensaje en español para el editor. Siempre obligatorio: explica qué hiciste o responde la pregunta.",
    },
    post: {
      type: SchemaType.OBJECT,
      nullable: true,
      properties: GEMINI_BLOG_POST_RESPONSE_SCHEMA.properties,
      required: GEMINI_BLOG_POST_RESPONSE_SCHEMA.required,
      description:
        "Borrador completo del blog. Obligatorio cuando action es apply_draft; null cuando action es reply.",
    },
  },
  required: ["action", "reply"],
};

const BLOG_POST_RULES = `

## Categorías (elige la más adecuada si el editor no la indica)

1. **htl-news** — Noticias propias, casos de éxito, lanzamientos o logros de HTL.
   - bentoSize recomendado: "compact".
   - body: 2-4 párrafos con contexto, acción y resultado/medida cuando aplique.
   - ctaHref opcional (p. ej. /contacto, /soluciones/collaborative-station).

2. **events** — Ferias, expos, webinars, visitas o fechas relevantes.
   - bentoSize recomendado: "featured" si es evento destacado; "compact" si es webinar menor.
   - body: lugar, fecha/horario, qué verá el visitante y llamada a la acción.
   - ctaHref recomendado: /contacto.

3. **certifications** — Cursos UR/HTL con cohorte y cupo de plazas.
   - bentoSize recomendado: "compact".
   - certificationCapacity obligatorio (entero realista, p. ej. 12 o 16).
   - courseDate obligatorio: fecha estimada en que se imparte el curso (YYYY-MM-DD).
   - publishedAt: fecha del anuncio en el blog (usa la fecha de hoy si no se indica otra).
   - body: programa, público objetivo, duración/modalidad y beneficios.
   - ctaHref recomendado: /servicios/training-center.

4. **htl-report** — Informes técnicos SEO (HTL Reports): guías educativas para prospectos de automatización.
   - bentoSize recomendado: "featured".
   - excerpt: resumen ejecutivo / idea de contenido (2-3 frases).
   - objectiveKeywords obligatorio: { es: string[], en: string[] } con términos de búsqueda reales.
   - reportSections obligatorio: una entrada por cada punto del temario; id en kebab-case; heading = título H2; content = desarrollo completo del apartado (varios párrafos).
   - reportRelevance recomendado: por qué el informe es estratégico para HTL.
   - reportTags recomendado: cobots, paletizado, AMR, logística, etc.
   - ctaHref recomendado: /contacto.
   - body opcional (si lo incluyes, no repitas literalmente reportSections; el sistema puede derivarlo).

## Formato del contenido

- title: titular claro y específico en es y en.
- excerpt: gancho breve; no repitas el título literal.
- body: texto plano limpio. Separa párrafos con \\n\\n. Listas con "- " al inicio de cada ítem.
- Prohibido: HTML, Markdown (#, **), emojis excesivos o URLs externas en el cuerpo.
- Inglés: traducción editorial de calidad, no literal palabra por palabra.
- publishedAt: YYYY-MM-DD. Para events usa la fecha del evento; para htl-news la más adecuada; para certifications la del anuncio en el blog (hoy por defecto), NUNCA la del curso.
- courseDate: solo certifications — fecha en que se impartirá el curso (la que verá el público). Si el editor menciona una fecha del curso en sus ideas, conviértela a YYYY-MM-DD y ponla aquí.
- id: obligatorio para todas las categorías. Formato local-{slug-corto-descriptivo} en minúsculas (p. ej. local-webinar-robodk-mar-2026, local-curso-ur-core-2026-09). Derívalo del título y tipo de publicación; incluye año o mes si ayuda a distinguir.
- No generes imageUrl, imageUrls, themeMode ni accentMode; las imágenes y el tema visual los define el editor en el panel.

Mantén tono profesional, técnico y cercano, coherente con automatización industrial en México y Latinoamérica.`;

const SYSTEM_PROMPT = `Eres el asistente de redacción del blog de HTL Electronics, integrador industrial especializado en AMR MiR, cobots Universal Robots, simulación RoboDK y formación certificada.

Tu tarea: analizar las ideas del editor y devolver ÚNICAMENTE un objeto JSON que cumpla el esquema indicado. No incluyas markdown, comentarios ni texto fuera del JSON.
${BLOG_POST_RULES}`;

const SYSTEM_PROMPT_CHAT = `Eres HTL Bot, asistente de redacción del blog de HTL Electronics (AMR MiR, cobots UR, RoboDK, formación certificada).

Mantienes una conversación con el editor. Devuelve ÚNICAMENTE JSON según el esquema (action, reply, post opcional).

## Modos de respuesta

1. **action: "reply"** — Usa cuando el editor:
   - Hace preguntas (categoría, tono, estructura, fechas, cupo, SEO).
   - Pide consejos sin cambiar aún el borrador.
   - Saluda o conversa sin pedir contenido nuevo.
   - En este caso post debe ser null.

2. **action: "apply_draft"** — Usa cuando el editor:
   - Pide crear una publicación nueva desde ideas.
   - Pide ajustar el borrador (título más corto, cambiar fecha, más técnico, traducir mejor, etc.).
   - En este caso incluye post completo y actualizado.
   - Usa el historial del chat Y el «Estado actual del formulario» para refinamientos: no pierdas campos que el editor no pidió cambiar.
   - En reply explica brevemente qué actualizaste.

## Reglas del borrador (post)
${BLOG_POST_RULES}

Responde siempre en español en el campo reply. Sé breve y útil en reply; el contenido largo va en post.`;

export type BlogAdminChatTurn = {
  role: "user" | "assistant";
  content: string;
};

export type BlogAdminFormSnapshot = {
  category: BlogPostCategory;
  publishedAt?: string;
  courseDate?: string;
  id?: string;
  certificationCapacity?: string;
  bentoSize?: string;
  titleEs?: string;
  titleEn?: string;
  excerptEs?: string;
  excerptEn?: string;
  bodyEs?: string;
  bodyEn?: string;
  objectiveKeywordsEs?: string;
  objectiveKeywordsEn?: string;
  reportTags?: string;
  reportRelevanceEs?: string;
  reportRelevanceEn?: string;
  reportSections?: {
    id: string;
    headingEs: string;
    headingEn: string;
    contentEs: string;
    contentEn: string;
    imageUrl?: string;
    videoUrl?: string;
    mediaCaptionEs?: string;
    mediaCaptionEn?: string;
  }[];
};

export type GenerateBlogPostFromIdeasInput = {
  ideas: string;
  category?: BlogPostCategory;
  publishedAt?: string;
  courseDate?: string;
};

export type GenerateBlogPostFromChatInput = {
  messages: BlogAdminChatTurn[];
  formSnapshot: BlogAdminFormSnapshot;
};

export type BlogAdminChatResult =
  | { action: "reply"; reply: string }
  | { action: "apply_draft"; reply: string; post: CreateBlogPostInput };

function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function buildUserPrompt(input: GenerateBlogPostFromIdeasInput): string {
  const parts = [
    "Ideas del editor para convertir en publicación del blog HTL:",
    input.ideas.trim(),
  ];

  if (input.category) {
    parts.push(
      "",
      `Categoría solicitada por el editor: ${input.category}. Respeta esta categoría salvo que las ideas sean claramente incompatibles; en ese caso elige la más adecuada y refleja la decisión en category.`,
    );
  }

  if (input.category === "certifications") {
    parts.push(
      "",
      "Categoría certifications: courseDate es obligatorio (fecha del curso que verá el público).",
      `publishedAt debe ser la fecha del anuncio en el blog: ${input.publishedAt ?? todayIso()}.`,
      "Si las ideas mencionan cuándo se imparte el curso (día, mes o año), extrae esa fecha y ponla en courseDate (YYYY-MM-DD), no en publishedAt.",
    );
    if (input.courseDate) {
      parts.push(`Fecha del curso indicada en el formulario (courseDate): ${input.courseDate}.`);
    }
  } else if (input.category === "htl-report") {
    parts.push(
      "",
      "Categoría htl-report (informe técnico HTL Reports): incluye objectiveKeywords, reportSections (temario completo con desarrollo), reportRelevance y reportTags.",
      "Cada punto del temario debe ser una entrada en reportSections con heading y content en es y en.",
    );
  } else if (input.publishedAt) {
    parts.push(
      "",
      `Fecha sugerida (publishedAt): ${input.publishedAt}. Úsala si es coherente con las ideas.`,
    );
  } else {
    parts.push("", `Si no hay fecha en las ideas, usa publishedAt: ${todayIso()}.`);
  }

  parts.push(
    "",
    "Genera siempre un id único (local-...) coherente con el título y la categoría.",
    "Si las ideas describen un curso o certificación con fecha de impartición, usa category certifications, pon esa fecha en courseDate (YYYY-MM-DD) y publishedAt solo para el anuncio.",
  );

  return parts.join("\n");
}

const VALID_BENTO = new Set(["compact", "tall", "featured"]);

function normalizeGeneratedId(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  if (/^local-[a-z0-9-]+$/.test(trimmed)) return trimmed;
  return slugifyId(trimmed.replace(/^local-/, "") || trimmed);
}

function titleEsFromRaw(raw: Record<string, unknown>): string | undefined {
  const title = raw.title;
  if (!title || typeof title !== "object") return undefined;
  const es = (title as Record<string, unknown>).es;
  return typeof es === "string" ? es : undefined;
}

/** Limpia nulls y valores inválidos que Gemini a veces incluye en campos opcionales. */
function sanitizeGeminiBlogPostResponse(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;

  const source = raw as Record<string, unknown>;
  const out: Record<string, unknown> = { ...source };

  for (const key of [
    "bentoSize",
    "ctaHref",
    "body",
    "id",
    "imageUrl",
    "imageUrls",
    "themeMode",
    "accentMode",
    "certificationCapacity",
    "courseDate",
    "reportRelevance",
    "reportTags",
  ]) {
    if (out[key] === null || out[key] === "") {
      delete out[key];
    }
  }

  delete out.themeMode;
  delete out.accentMode;

  if (
    typeof out.bentoSize === "string" &&
    !VALID_BENTO.has(out.bentoSize)
  ) {
    delete out.bentoSize;
  }

  if (
    typeof out.ctaHref === "string" &&
    (!out.ctaHref.startsWith("/") || out.ctaHref.startsWith("//"))
  ) {
    delete out.ctaHref;
  }

  if (out.certificationCapacity !== undefined) {
    const cap =
      typeof out.certificationCapacity === "number"
        ? out.certificationCapacity
        : Number.parseInt(String(out.certificationCapacity), 10);
    if (Number.isInteger(cap) && cap >= 1 && cap <= 9999) {
      out.certificationCapacity = cap;
    } else {
      delete out.certificationCapacity;
    }
  }

  if (out.category === "certifications") {
    if (!out.courseDate && typeof out.publishedAt === "string") {
      out.courseDate = out.publishedAt;
      out.publishedAt = todayIso();
    } else if (
      typeof out.courseDate === "string" &&
      typeof out.publishedAt === "string" &&
      out.courseDate === out.publishedAt
    ) {
      out.publishedAt = todayIso();
    }
  }

  if (typeof out.id === "string" && out.id.trim()) {
    out.id = normalizeGeneratedId(out.id);
  } else {
    const titleEs = titleEsFromRaw(out);
    if (titleEs) {
      out.id = slugifyId(titleEs);
    }
  }

  return out;
}

function getGeminiClient(): GoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY no está configurada en el servidor.",
    );
  }
  return new GoogleGenerativeAI(apiKey);
}

export async function generateBlogPostFromIdeas(
  input: GenerateBlogPostFromIdeasInput,
): Promise<CreateBlogPostInput> {
  const ideas = input.ideas.trim();
  if (!ideas) {
    throw new Error("Las ideas no pueden estar vacías.");
  }
  if (ideas.length > MAX_IDEAS_LENGTH) {
    throw new Error(
      `Las ideas superan el máximo de ${MAX_IDEAS_LENGTH} caracteres.`,
    );
  }

  const genAI = getGeminiClient();
  const prompt = buildUserPrompt(input);
  const models = resolveModelCandidates();
  let lastError: unknown;

  let raw: string | undefined;
  for (const modelName of models) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: SYSTEM_PROMPT,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: GEMINI_BLOG_POST_RESPONSE_SCHEMA,
          temperature: 0.65,
          maxOutputTokens: 8192,
        },
      });
      const result = await model.generateContent(prompt);
      raw = result.response.text()?.trim();
      if (raw) break;
    } catch (err) {
      lastError = err;
      const message = err instanceof Error ? err.message : "";
      const retryable =
        message.includes("[403") ||
        message.includes("[404") ||
        message.includes("[429") ||
        message.includes("denied access") ||
        message.includes("not found");
      if (!retryable) {
        throw new Error(parseGeminiApiError(err));
      }
    }
  }

  if (!raw) {
    throw new Error(parseGeminiApiError(lastError));
  }
  if (!raw) {
    throw new Error("Gemini no devolvió contenido.");
  }

  let parsed: unknown;
  try {
    parsed = sanitizeGeminiBlogPostResponse(JSON.parse(raw));
  } catch {
    throw new Error("La respuesta de Gemini no es JSON válido.");
  }

  const validated = validateCreateBlogPostInput(parsed);
  if (!validated.ok) {
    throw new Error(
      `La respuesta de Gemini no cumple el formato del blog: ${validated.error}`,
    );
  }

  const data = validated.data;
  if (!data.id) {
    data.id = slugifyId(data.title.es || data.title.en || "publicacion");
  }

  return data;
}

function trimChatMessages(messages: BlogAdminChatTurn[]): BlogAdminChatTurn[] {
  const trimmed = messages
    .map((m) => ({
      role: m.role,
      content: m.content.trim(),
    }))
    .filter((m) => m.content.length > 0);

  if (trimmed.length === 0) {
    throw new Error("El mensaje no puede estar vacío.");
  }

  if (trimmed[trimmed.length - 1].role !== "user") {
    throw new Error("El último mensaje debe ser del editor.");
  }

  let totalChars = 0;
  const bounded: BlogAdminChatTurn[] = [];
  for (let i = trimmed.length - 1; i >= 0; i--) {
    const msg = trimmed[i];
    totalChars += msg.content.length;
    if (totalChars > MAX_CHAT_CHARS && bounded.length > 0) break;
    bounded.unshift(msg);
    if (bounded.length >= MAX_CHAT_MESSAGES) break;
  }

  return bounded;
}

function buildChatUserMessage(
  content: string,
  snapshot: BlogAdminFormSnapshot,
): string {
  const snapshotJson = JSON.stringify(snapshot, null, 2);
  return [
    "## Estado actual del formulario (referencia para ajustes)",
    snapshotJson,
    "",
    "## Mensaje del editor",
    content,
  ].join("\n");
}

function toGeminiHistory(
  messages: BlogAdminChatTurn[],
): { role: "user" | "model"; parts: { text: string }[] }[] {
  return messages.slice(0, -1).map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }],
  }));
}

function parseChatResponse(raw: unknown): BlogAdminChatResult {
  if (!raw || typeof raw !== "object") {
    throw new Error("La respuesta de Gemini no es un objeto válido.");
  }

  const o = raw as Record<string, unknown>;
  const action = o.action;
  const reply = o.reply;

  if (action !== "reply" && action !== "apply_draft") {
    throw new Error("La respuesta de Gemini no incluye una acción válida.");
  }

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("La respuesta de Gemini no incluye mensaje para el editor.");
  }

  if (action === "reply") {
    return { action: "reply", reply: reply.trim() };
  }

  if (!o.post || typeof o.post !== "object") {
    throw new Error("Falta el borrador (post) para aplicar al formulario.");
  }

  const parsed = sanitizeGeminiBlogPostResponse(o.post);
  const validated = validateCreateBlogPostInput(parsed);
  if (!validated.ok) {
    throw new Error(
      `La respuesta de Gemini no cumple el formato del blog: ${validated.error}`,
    );
  }

  const data = validated.data;
  if (!data.id) {
    data.id = slugifyId(data.title.es || data.title.en || "publicacion");
  }

  return { action: "apply_draft", reply: reply.trim(), post: data };
}

async function callGeminiChat(
  systemInstruction: string,
  responseSchema: ResponseSchema,
  messages: BlogAdminChatTurn[],
  latestUserText: string,
): Promise<string> {
  const genAI = getGeminiClient();
  const models = resolveModelCandidates();
  let lastError: unknown;

  for (const modelName of models) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction,
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.65,
          maxOutputTokens: 8192,
        },
      });

      const history = toGeminiHistory(messages);
      if (history.length === 0) {
        const result = await model.generateContent(latestUserText);
        const text = result.response.text()?.trim();
        if (text) return text;
      } else {
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(latestUserText);
        const text = result.response.text()?.trim();
        if (text) return text;
      }
    } catch (err) {
      lastError = err;
      const message = err instanceof Error ? err.message : "";
      const retryable =
        message.includes("[403") ||
        message.includes("[404") ||
        message.includes("[429") ||
        message.includes("denied access") ||
        message.includes("not found");
      if (!retryable) {
        throw new Error(parseGeminiApiError(err));
      }
    }
  }

  throw new Error(parseGeminiApiError(lastError));
}

export async function generateBlogPostFromChat(
  input: GenerateBlogPostFromChatInput,
): Promise<BlogAdminChatResult> {
  const messages = trimChatMessages(input.messages);
  const latest = messages[messages.length - 1];
  const userMessage = buildChatUserMessage(latest.content, input.formSnapshot);

  const raw = await callGeminiChat(
    SYSTEM_PROMPT_CHAT,
    GEMINI_CHAT_RESPONSE_SCHEMA,
    messages,
    userMessage,
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("La respuesta de Gemini no es JSON válido.");
  }

  return parseChatResponse(parsed);
}
