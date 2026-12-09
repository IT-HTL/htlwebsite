const TRANSLATE_URL = "/api/blog/admin/translate";

export async function requestBlogAdminTranslation(text: string): Promise<string> {
  const res = await fetch(TRANSLATE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify({ text }),
  });
  const data = (await res.json()) as {
    ok?: boolean;
    translated?: string;
    error?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(data.error ?? "No se pudo traducir.");
  }
  return data.translated ?? "";
}

/** Traduce una lista separada por comas preservando el formato keyword, keyword. */
export async function translateKeywordListEsToEn(source: string): Promise<string> {
  const parts = source
    .split(/[,;\n]+/)
    .map((k) => k.trim())
    .filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return requestBlogAdminTranslation(parts[0]);
  const translated = await Promise.all(
    parts.map((part) => requestBlogAdminTranslation(part)),
  );
  return translated.join(", ");
}
