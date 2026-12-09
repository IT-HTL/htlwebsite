/**
 * Origen de exploración (landing/catálogos) para “Seguir explorando” en el carrito.
 * sessionStorage + ?from= en el enlace al carrito (más fiable al navegar).
 */

export type ShopBrowseKind =
  | "tme-landing"
  | "tme-catalog"
  | "tme-manufacturer"
  | "tme-product"
  | "htl"
  | "mir"
  | "ur";

export type ShopBrowseReturn = {
  href: string;
  kind: ShopBrowseKind;
  labelEs: string;
  labelEn: string;
  savedAt: number;
};

const STORAGE_KEY = "htl-shop-browse-return";

const ALLOWED_PREFIXES = [
  "/electronic-components/tme",
  "/electronic-components/catalogo-tme",
  "/electronic-components/tienda",
  "/partners/mir",
  "/partners/universal-robots",
] as const;

function normalizePath(href: string): { path: string; search: string } {
  const raw = href.startsWith("http")
    ? (() => {
        try {
          const u = new URL(href);
          return `${u.pathname}${u.search}`;
        } catch {
          return href;
        }
      })()
    : href;
  const q = raw.indexOf("?");
  if (q < 0) return { path: raw.split("#")[0] || raw, search: "" };
  return {
    path: raw.slice(0, q).split("#")[0] || raw,
    search: raw.slice(q + 1).split("#")[0] || "",
  };
}

export function isAllowedShopBrowseHref(href: string): boolean {
  try {
    const { path } = normalizePath(href);
    return ALLOWED_PREFIXES.some(
      (p) => path === p || path.startsWith(`${p}/`),
    );
  } catch {
    return false;
  }
}

export function shopBrowseKindFromTiendaLine(
  line: string,
): Pick<ShopBrowseReturn, "kind" | "labelEs" | "labelEn"> {
  if (line === "mir") {
    return {
      kind: "mir",
      labelEs: "catálogo MiR",
      labelEn: "MiR catalog",
    };
  }
  if (line === "e-series" || line === "ur-series" || line === "g-series") {
    return {
      kind: "ur",
      labelEs: "catálogo Universal Robots",
      labelEn: "Universal Robots catalog",
    };
  }
  if (line === "components") {
    return {
      kind: "htl",
      labelEs: "catálogo HTL Components",
      labelEn: "HTL Components catalog",
    };
  }
  return {
    kind: "htl",
    labelEs: "catálogo HTL Components",
    labelEn: "HTL Components catalog",
  };
}

/** Infiera kind/labels desde un href permitido (tienda, TME, partners). */
export function resolveShopBrowseFromHref(
  href: string,
): Omit<ShopBrowseReturn, "savedAt"> | null {
  if (!isAllowedShopBrowseHref(href)) return null;
  const { path, search } = normalizePath(href);
  const params = new URLSearchParams(search);
  const full = search ? `${path}?${search}` : path;

  if (path === "/partners/mir" || path.startsWith("/partners/mir/")) {
    return {
      href: full,
      kind: "mir",
      labelEs: "catálogo MiR",
      labelEn: "MiR catalog",
    };
  }
  if (
    path === "/partners/universal-robots" ||
    path.startsWith("/partners/universal-robots/")
  ) {
    return {
      href: full,
      kind: "ur",
      labelEs: "catálogo Universal Robots",
      labelEn: "Universal Robots catalog",
    };
  }
  if (path === "/electronic-components/tienda") {
    const line = params.get("line") || "all";
    const meta = shopBrowseKindFromTiendaLine(line);
    return { href: full, ...meta };
  }
  if (path.startsWith("/electronic-components/tme/manufacturers/")) {
    return {
      href: full,
      kind: "tme-manufacturer",
      labelEs: "catálogo fabricante TME",
      labelEn: "TME manufacturer catalog",
    };
  }
  if (path.startsWith("/electronic-components/tme/producto")) {
    return {
      href: full,
      kind: "tme-product",
      labelEs: "ficha TME",
      labelEn: "TME product",
    };
  }
  if (path === "/electronic-components/catalogo-tme") {
    return {
      href: full,
      kind: "tme-catalog",
      labelEs: "catálogo TME",
      labelEn: "TME catalog",
    };
  }
  if (path === "/electronic-components/tme" || path.startsWith("/electronic-components/tme/")) {
    return {
      href: path === "/electronic-components/tme" ? full : path,
      kind: "tme-landing",
      labelEs: "landing TME",
      labelEn: "TME landing",
    };
  }
  return null;
}

export function rememberShopBrowse(
  input: Omit<ShopBrowseReturn, "savedAt">,
): void {
  if (typeof window === "undefined") return;
  if (!isAllowedShopBrowseHref(input.href)) return;
  const payload: ShopBrowseReturn = {
    ...input,
    href: input.href.startsWith("/") ? input.href : `/${input.href}`,
    savedAt: Date.now(),
  };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    /* ignore quota / private mode */
  }
}

/** Guarda el origen actual (pathname+search) si es un catálogo permitido. */
export function rememberShopBrowseFromLocation(
  pathname: string,
  search = "",
): void {
  const qs = search.startsWith("?") ? search.slice(1) : search;
  const href = qs ? `${pathname}?${qs}` : pathname;
  const resolved = resolveShopBrowseFromHref(href);
  if (resolved) rememberShopBrowse(resolved);
}

export function readShopBrowseReturn(): ShopBrowseReturn | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ShopBrowseReturn;
    if (
      !parsed ||
      typeof parsed.href !== "string" ||
      !isAllowedShopBrowseHref(parsed.href)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/** Prioriza ?from= del carrito; si no, sessionStorage. */
export function resolveBrowseReturnForCart(
  fromQuery: string | null | undefined,
): ShopBrowseReturn | null {
  if (fromQuery?.trim()) {
    let decoded = fromQuery.trim();
    try {
      decoded = decodeURIComponent(decoded);
    } catch {
      /* keep raw */
    }
    const resolved = resolveShopBrowseFromHref(decoded);
    if (resolved) {
      rememberShopBrowse(resolved);
      return { ...resolved, savedAt: Date.now() };
    }
  }
  return readShopBrowseReturn();
}

/** Enlace al carrito con origen para “Seguir explorando”. */
export function cartHrefWithReturn(returnHref: string): string {
  if (!isAllowedShopBrowseHref(returnHref)) return "/cuenta/carrito";
  return `/cuenta/carrito?from=${encodeURIComponent(returnHref)}`;
}
