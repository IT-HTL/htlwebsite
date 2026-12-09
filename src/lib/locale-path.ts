export type Locale = "es" | "en";

/** Preferencia explícita del visitante (botones ES/EN y cuenta). */
export const LOCALE_STORAGE_KEY = "htl-locale";
export const LOCALE_COOKIE = "htl-locale";

/** Rutas ES → EN (excepciones con slug distinto al prefijo `/en`). */
const EN_PATH_BY_ES: Record<string, string> = {
  "/sobre-nosotros": "/en/about",
  "/contacto": "/en/contact",
  "/documentacion": "/en/documentation",
  "/recursos/calculadora-roi": "/en/resources/roi-calculator",
  "/blog": "/en/blog",
};

const ES_PATH_BY_EN: Record<string, string> = Object.fromEntries(
  Object.entries(EN_PATH_BY_ES).map(([es, en]) => [en, es]),
);

/** Pares de cuenta que sí tienen página en inglés. */
const ACCOUNT_EN_BY_ES: Record<string, string> = {
  "/cuenta/login": "/en/account/login",
  "/cuenta/registro": "/en/account/register",
};

const ACCOUNT_ES_BY_EN: Record<string, string> = Object.fromEntries(
  Object.entries(ACCOUNT_EN_BY_ES).map(([es, en]) => [en, es]),
);

/** Prefijos con página `/en/...` equivalente (el resto del path se conserva). */
const TRANSLATED_PREFIXES = [
  "/productos",
  "/servicios",
  "/soluciones",
  "/partners",
  "/blog",
];

export function normalizePathname(pathname: string): string {
  const path = pathname.split("?")[0]?.split("#")[0] || "/";
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path || "/";
}

/** Catálogo EC: una sola URL; el idioma vive en la preferencia, no en el path. */
export function isLocaleNeutralPath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return (
    path === "/electronic-components" ||
    path.startsWith("/electronic-components/")
  );
}

function isLocaleLockedPath(pathname: string): boolean {
  const path = normalizePathname(pathname);
  return (
    path.startsWith("/admin") ||
    path.startsWith("/api") ||
    path.startsWith("/_next") ||
    path.startsWith("/cuenta/auth") ||
    path.startsWith("/en/account/auth")
  );
}

function hasEnglishRoute(path: string): boolean {
  if (path === "/") return true;
  if (EN_PATH_BY_ES[path]) return true;
  if (ACCOUNT_EN_BY_ES[path]) return true;
  return TRANSLATED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

/**
 * Ruta equivalente en el idioma pedido.
 * Páginas sin versión traducida (admin, API, cuenta interna, catálogo EC) no cambian.
 */
export function pathForLocale(pathname: string, locale: Locale): string {
  const path = normalizePathname(pathname);
  if (isLocaleNeutralPath(path) || isLocaleLockedPath(path)) return path;

  if (locale === "en") {
    if (path === "/en" || path.startsWith("/en/")) return path;
    const mapped = EN_PATH_BY_ES[path];
    if (mapped) return mapped;
    const account = ACCOUNT_EN_BY_ES[path];
    if (account) return account;
    if (!hasEnglishRoute(path)) return path;
    return `/en${path === "/" ? "" : path}`;
  }

  if (path === "/en") return "/";
  if (!path.startsWith("/en/")) return path;
  const mapped = ES_PATH_BY_EN[path];
  if (mapped) return mapped;
  const account = ACCOUNT_ES_BY_EN[path];
  if (account) return account;
  if (path.startsWith("/en/account")) return path;
  return path.slice(3) || "/";
}

/** `null` si la URL ya está en el idioma preferido o no hay preferencia. */
export function localeRedirectTarget(
  pathname: string,
  preferred: Locale | null | undefined,
): string | null {
  if (preferred !== "es" && preferred !== "en") return null;
  const current = normalizePathname(pathname);
  const target = pathForLocale(current, preferred);
  return target === current ? null : target;
}

/**
 * Prefija `/en` o mapea excepciones bilingües.
 * Conserva query y hash. Rutas EC, admin y cuenta sin par EN se dejan igual.
 */
export function localePath(href: string, locale: Locale): string {
  if (
    !href ||
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#")
  ) {
    return href;
  }

  const hashAt = href.indexOf("#");
  const hash = hashAt >= 0 ? href.slice(hashAt) : "";
  const beforeHash = hashAt >= 0 ? href.slice(0, hashAt) : href;
  const queryAt = beforeHash.indexOf("?");
  const query = queryAt >= 0 ? beforeHash.slice(queryAt) : "";
  const path = queryAt >= 0 ? beforeHash.slice(0, queryAt) : beforeHash;
  if (!path.startsWith("/")) return href;
  return `${pathForLocale(path || "/", locale)}${query}${hash}`;
}

export function localeFromPathname(pathname: string | null | undefined): Locale {
  return pathname?.startsWith("/en") ? "en" : "es";
}

export function readLocalePreference(): Locale | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === "es" || stored === "en") return stored;
  } catch {
    /* storage bloqueado */
  }

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${LOCALE_COOKIE}=(es|en)(?:;|$)`),
  );
  if (match?.[1] === "es" || match?.[1] === "en") {
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, match[1]);
    } catch {
      /* ignore */
    }
    return match[1];
  }

  return null;
}

export function persistLocalePreference(locale: Locale) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* ignore */
  }
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}
