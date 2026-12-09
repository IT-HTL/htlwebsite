import "server-only";

const MYMEMORY_URL = "https://api.mymemory.translated.net/get";
const MAX_CHUNK = 450;

export async function translateEsToEn(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return "";

  if (trimmed.length <= MAX_CHUNK) {
    return fetchChunk(trimmed);
  }

  const parts: string[] = [];
  let rest = trimmed;
  while (rest.length > 0) {
    let slice = rest.slice(0, MAX_CHUNK);
    if (rest.length > MAX_CHUNK) {
      const breakAt = Math.max(
        slice.lastIndexOf("\n"),
        slice.lastIndexOf(". "),
        slice.lastIndexOf(" "),
      );
      if (breakAt > MAX_CHUNK * 0.4) {
        slice = rest.slice(0, breakAt + 1);
      }
    }
    parts.push(await fetchChunk(slice.trim()));
    rest = rest.slice(slice.length).trim();
  }
  return parts.join("\n\n");
}

async function fetchChunk(text: string): Promise<string> {
  const params = new URLSearchParams({
    q: text,
    langpair: "es|en",
  });
  const res = await fetch(`${MYMEMORY_URL}?${params}`, {
    next: { revalidate: 0 },
  });
  if (!res.ok) {
    throw new Error("El servicio de traducción no respondió.");
  }
  const data = (await res.json()) as {
    responseStatus?: number;
    responseData?: { translatedText?: string };
  };
  const translated = data.responseData?.translatedText?.trim();
  if (!translated) {
    throw new Error("No se pudo traducir el texto.");
  }
  if (data.responseStatus && data.responseStatus !== 200) {
    throw new Error(translated);
  }
  return translated;
}
