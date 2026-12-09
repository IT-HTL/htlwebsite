const TME_API_BASE = "https://api.tme.eu";
const TOKEN_REFRESH_AHEAD_MS = 30_000;
const PAGE_SIZE = 20;

export type TmeApiConfig = {
  token: string;
  secret: string;
  country: string;
  language: string;
  currency: string;
  /**
   * `anonymous` = precios de catálogo público (como tme.eu sin login).
   * `account` = precios del cliente vinculado al token (pueden incluir descuento).
   */
  priceContext: "anonymous" | "account";
};

export type TmeV2SearchElement = {
  symbol: string;
  customer_symbol?: string;
  manufacturer_symbols?: string[];
  manufacturer?: { id?: number; name?: string };
  description?: string;
  category?: { id?: number; name?: string };
  minimal_amount?: number;
  multiples?: number;
  /** Estados TME (p. ej. EXTERNAL_WAREHOUSE, HARDLY_AVAILABLE). */
  product_status?: string[];
  unit?: {
    short_name?: string;
    singular_translation?: string;
  };
  assets?: {
    primary_photo?: {
      prime?: string | null;
      thumbnail?: string | null;
    };
  };
};

export type TmeV2PriceElement = {
  amount: number;
  price: number;
  special?: boolean;
};

export type TmeV2DataElement = {
  symbol: string;
  stock_quantity?: number;
  prices?: {
    elements?: TmeV2PriceElement[];
    currency?: string;
    type?: "NET" | "GROSS" | string;
  };
};

export type TmeV2ParameterValue = {
  id?: number;
  value?: string;
};

export type TmeV2ParameterElement = {
  id?: number;
  name?: string;
  values?: TmeV2ParameterValue[];
};

export type TmeV2ParametersElement = {
  symbol: string;
  parameters?: { elements?: TmeV2ParameterElement[] };
};

type TmeEnvelope<T> = {
  status?: string;
  data?: T;
  code?: string;
  message?: string;
};

type TokenResponse = {
  access_token?: string;
  expires_in?: number;
};

let cachedAccessToken: string | null = null;
let tokenExpiresAtMs = 0;
let tokenInflight: Promise<string> | null = null;

export function getTmeApiConfig(): TmeApiConfig | null {
  const token = process.env.TME_API_TOKEN?.trim();
  const secret =
    process.env.TME_API_SECRET?.trim() ||
    process.env.TME_API_PRIVATE_KEY?.trim();
  if (!token || !secret) return null;

  const priceContextRaw = process.env.TME_API_PRICE_CONTEXT?.trim().toLowerCase();
  const priceContext =
    priceContextRaw === "account" ? "account" : "anonymous";

  return {
    token,
    secret,
    // HTL solo vende a México: precios públicos TME región MX + USD
    // (p. ej. tme.com con bandera México). Requiere request-context anonymous.
    // No usar PL: lista doméstica polaca convertida a USD (más baja).
    country: process.env.TME_API_COUNTRY?.trim() || "MX",
    language: process.env.TME_API_LANGUAGE?.trim().toLowerCase() || "es",
    currency: process.env.TME_API_CURRENCY?.trim() || "USD",
    priceContext,
  };
}

/** Idioma de catálogo TME a partir del locale del website (`es` | `en`). */
export function resolveTmeLanguage(
  locale?: string | null,
): "es" | "en" {
  const normalized = locale?.trim().toLowerCase();
  if (normalized === "en" || normalized?.startsWith("en")) return "en";
  if (normalized === "es" || normalized?.startsWith("es")) return "es";
  const fallback = getTmeApiConfig()?.language;
  return fallback === "en" ? "en" : "es";
}

export function isTmeApiConfigured(): boolean {
  return getTmeApiConfig() !== null;
}

export class TmeApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly httpStatus?: number,
  ) {
    super(message);
    this.name = "TmeApiError";
  }
}

function invalidateTokenCache(): void {
  cachedAccessToken = null;
  tokenExpiresAtMs = 0;
  tokenInflight = null;
}

async function fetchAccessToken(): Promise<string> {
  const config = getTmeApiConfig();
  if (!config) {
    throw new TmeApiError(
      "TME_API_NOT_CONFIGURED",
      "Configura TME_API_TOKEN y TME_API_SECRET (o TME_API_PRIVATE_KEY) en .env.local",
    );
  }

  const basic = Buffer.from(`${config.token}:${config.secret}`).toString(
    "base64",
  );

  const response = await fetch(`${TME_API_BASE}/auth/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${basic}`,
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });

  const json = (await response.json()) as TokenResponse & {
    code?: string;
    message?: string;
  };

  if (!response.ok || !json.access_token) {
    throw new TmeApiError(
      json.code ?? "E_AUTHORIZATION_FAILED",
      json.message ??
        "No se pudo autenticar con TME. Verifica TME_API_TOKEN y TME_API_SECRET.",
      response.status,
    );
  }

  cachedAccessToken = json.access_token;
  const expiresIn = Number(json.expires_in ?? 300);
  tokenExpiresAtMs = Date.now() + expiresIn * 1000;
  return cachedAccessToken;
}

async function getAccessToken(): Promise<string> {
  if (
    cachedAccessToken &&
    Date.now() < tokenExpiresAtMs - TOKEN_REFRESH_AHEAD_MS
  ) {
    return cachedAccessToken;
  }

  if (!tokenInflight) {
    tokenInflight = fetchAccessToken().finally(() => {
      tokenInflight = null;
    });
  }

  return tokenInflight;
}

function buildQuery(
  query: Record<string, string | number | boolean | undefined>,
): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined) continue;
    parts.push(
      `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
    );
  }
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}

function buildArrayQuery(
  base: Record<string, string | number | boolean | undefined>,
  arrays: Record<string, string[]>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(base)) {
    if (value === undefined) continue;
    params.set(key, String(value));
  }
  for (const [key, values] of Object.entries(arrays)) {
    values.forEach((value, index) => {
      params.set(`${key}[${index}]`, value);
    });
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

async function tmeGet<T>(
  path: string,
  query: Record<string, string | number | boolean | undefined> = {},
  arrayQuery: Record<string, string[]> = {},
  retryOn401 = true,
): Promise<T> {
  const config = getTmeApiConfig();
  if (!config) {
    throw new TmeApiError(
      "TME_API_NOT_CONFIGURED",
      "Configura TME_API_TOKEN y TME_API_SECRET en .env.local",
    );
  }

  const qs = Object.keys(arrayQuery).length
    ? buildArrayQuery(query, arrayQuery)
    : buildQuery(query);
  const url = `${TME_API_BASE}${path}${qs}`;
  const accessToken = await getAccessToken();

  // TME prioriza Accept-Language sobre el query `language`.
  // Debe coincidir con el idioma pedido o las fichas quedan en ES aunque se pida EN.
  const requestLanguage = resolveTmeLanguage(
    typeof query.language === "string" ? query.language : config.language,
  );

  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    "Accept-Language": requestLanguage,
  };
  // Catálogo público del website: siempre precios de mercado (como tme.eu sin login).
  // Sin este header, TME puede devolver la lista del cliente del token (descuentos
  // privados) y el precio ya no coincide con el sitio público de TME.
  // `/products/data` nunca debe usar precios de cuenta en la vitrina HTL.
  const forcePublicCatalogPrices =
    config.priceContext === "anonymous" || path === "/products/data";
  if (forcePublicCatalogPrices) {
    headers["request-context"] = "anonymous";
  }

  const response = await fetch(url, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  if (response.status === 401 && retryOn401) {
    invalidateTokenCache();
    return tmeGet<T>(path, query, arrayQuery, false);
  }

  const json = (await response.json()) as TmeEnvelope<T>;

  if (response.ok && json.status === "OK") {
    return (json.data ?? ({} as T)) as T;
  }

  throw new TmeApiError(
    json.code ?? `E_HTTP_${response.status}`,
    json.message ?? `TME API respondió ${response.status}`,
    response.status,
  );
}

export async function tmePing(): Promise<{ ok: boolean }> {
  await getAccessToken();
  return { ok: true };
}

export type TmeManufacturer = {
  id: number;
  name: string;
  products_count?: number;
};

export type TmeCategory = {
  id: number;
  name: string;
  parent_id?: number;
  products_count?: number;
};

type ManufacturersCache = {
  expiresAt: number;
  items: TmeManufacturer[];
};

let manufacturersCache: ManufacturersCache | null = null;
const MANUFACTURERS_CACHE_MS = 60 * 60 * 1000;

function normalizeTmeName(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export async function tmeListManufacturers(): Promise<TmeManufacturer[]> {
  const config = getTmeApiConfig();
  if (!config) {
    throw new TmeApiError("TME_API_NOT_CONFIGURED", "TME no configurado");
  }

  if (
    manufacturersCache &&
    Date.now() < manufacturersCache.expiresAt &&
    manufacturersCache.items.length > 0
  ) {
    return manufacturersCache.items;
  }

  const data = await tmeGet<{ elements?: TmeManufacturer[] }>(
    "/products/manufacturers",
    {
      country: config.country,
      language: config.language,
    },
  );

  const items = (data.elements ?? []).filter(
    (item): item is TmeManufacturer =>
      typeof item.id === "number" && Boolean(item.name?.trim()),
  );

  manufacturersCache = {
    items,
    expiresAt: Date.now() + MANUFACTURERS_CACHE_MS,
  };

  return items;
}

/** Resuelve si la frase de búsqueda corresponde a un fabricante TME. */
export async function tmeResolveManufacturer(
  query: string,
): Promise<TmeManufacturer | null> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return null;

  const manufacturers = await tmeListManufacturers();
  const normalizedQuery = normalizeTmeName(trimmed);
  if (!normalizedQuery) return null;

  const exact = manufacturers.find(
    (item) => normalizeTmeName(item.name) === normalizedQuery,
  );
  if (exact) return exact;

  const scored = manufacturers
    .map((item) => {
      const name = normalizeTmeName(item.name);
      if (!name) return null;

      let score = 0;
      if (name.startsWith(normalizedQuery) && normalizedQuery.length >= 3) {
        score = 80 + Math.min(normalizedQuery.length, 20);
      } else if (
        normalizedQuery.startsWith(name) &&
        name.length >= 5 &&
        name.length / normalizedQuery.length >= 0.6
      ) {
        score = 60 + Math.min(name.length, 20);
      } else {
        return null;
      }

      return {
        item,
        score: score + Math.min(item.products_count ?? 0, 10_000) / 10_000,
      };
    })
    .filter((row): row is { item: TmeManufacturer; score: number } =>
      Boolean(row),
    )
    .sort((a, b) => b.score - a.score);

  return scored[0]?.item ?? null;
}

function pickManufacturerCategoryFilters(
  categories: TmeCategory[],
): TmeCategory[] {
  const named = categories.filter(
    (item) => item.name.trim().length > 0 && (item.products_count ?? 0) > 0,
  );
  if (named.length === 0) return [];

  const root =
    categories.find((item) => item.id === item.parent_id) ??
    categories.find((item) => !item.name.trim()) ??
    null;
  const rootId = root?.id;

  const topLevel = named.filter(
    (item) =>
      item.id !== rootId &&
      (rootId == null ? false : item.parent_id === rootId),
  );

  const uniqueById = (list: TmeCategory[]) => {
    const seen = new Set<number>();
    const out: TmeCategory[] = [];
    for (const item of list) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
    return out;
  };

  if (topLevel.length === 0) {
    return uniqueById(
      named
        .slice()
        .sort((a, b) => (b.products_count ?? 0) - (a.products_count ?? 0))
        .slice(0, 24),
    );
  }

  const totalTop = topLevel.reduce(
    (sum, item) => sum + (item.products_count ?? 0),
    0,
  );
  const dominant = topLevel
    .slice()
    .sort((a, b) => (b.products_count ?? 0) - (a.products_count ?? 0))[0];

  const dominantShare =
    totalTop > 0 ? (dominant.products_count ?? 0) / totalTop : 0;

  if (dominant && (topLevel.length <= 3 || dominantShare >= 0.7)) {
    const children = named
      .filter((item) => item.parent_id === dominant.id)
      .sort((a, b) => (b.products_count ?? 0) - (a.products_count ?? 0));
    const others = topLevel.filter((item) => item.id !== dominant.id);
    const merged = [...children, ...others];
    if (merged.length > 0) return uniqueById(merged.slice(0, 24));
  }

  return uniqueById(
    topLevel
      .slice()
      .sort((a, b) => (b.products_count ?? 0) - (a.products_count ?? 0))
      .slice(0, 24),
  );
}

export async function tmeGetManufacturerCategories(
  manufacturerId: number,
  language?: string,
): Promise<TmeCategory[]> {
  const config = getTmeApiConfig();
  if (!config) {
    throw new TmeApiError("TME_API_NOT_CONFIGURED", "TME no configurado");
  }

  const data = await tmeGet<{ elements?: TmeCategory[] }>(
    "/products/categories/list",
    {
      country: config.country,
      language: resolveTmeLanguage(language ?? config.language),
      manufacturer_id: manufacturerId,
    },
  );

  return pickManufacturerCategoryFilters(data.elements ?? []);
}

export async function tmeSearchProducts(options: {
  query: string;
  page?: number;
  withStock?: boolean;
  manufacturerId?: number;
  categoryId?: number;
  language?: string;
}): Promise<{
  products: TmeV2SearchElement[];
  total: number;
  page: number;
  hasMore: boolean;
}> {
  const config = getTmeApiConfig();
  if (!config) {
    throw new TmeApiError("TME_API_NOT_CONFIGURED", "TME no configurado");
  }

  const page = options.page ?? 1;
  const phrase = options.query.trim();
  const queryParams: Record<string, string | number | boolean | undefined> = {
    country: config.country,
    language: resolveTmeLanguage(options.language ?? config.language),
    page,
  };

  // La API exige phrase o category_id (o ambos).
  if (options.categoryId) {
    queryParams.category_id = options.categoryId;
  } else if (phrase) {
    queryParams.phrase = phrase;
  } else {
    throw new TmeApiError(
      "E_INPUT_PARAMS_VALIDATION_ERROR",
      "Se requiere frase de búsqueda o categoría.",
      400,
    );
  }

  if (options.manufacturerId) {
    queryParams.manufacturer_id = options.manufacturerId;
  }

  const data = await tmeGet<{
    products?: { elements?: TmeV2SearchElement[] };
    counters?: { count?: number; pages?: number; page?: number };
  }>(
    "/products/search",
    queryParams,
    {
      scope: ["products", "counters"],
    },
  );

  let products = data.products?.elements ?? [];

  if (options.withStock && products.length > 0) {
    const stockMap = await tmeGetProductData(products.map((p) => p.symbol));
    products = products.filter(
      (product) =>
        (getTmeDataBySymbol(stockMap, product.symbol)?.stock_quantity ?? 0) > 0,
    );
  }

  const rawCount = data.products?.elements?.length ?? 0;
  const counterTotal = data.counters?.count;
  const hasMore =
    typeof counterTotal === "number"
      ? page * PAGE_SIZE < counterTotal
      : rawCount >= PAGE_SIZE;

  const total =
    typeof counterTotal === "number"
      ? counterTotal
      : hasMore
        ? page * PAGE_SIZE + 1
        : (page - 1) * PAGE_SIZE + products.length;

  return {
    products,
    total,
    page,
    hasMore,
  };
}

/** Lookup tolerante a mayúsculas/minúsculas del símbolo TME. */
export function getTmeDataBySymbol(
  map: Map<string, TmeV2DataElement>,
  symbol: string,
): TmeV2DataElement | undefined {
  const direct = map.get(symbol);
  if (direct) return direct;
  const upper = symbol.toUpperCase();
  const byUpper = map.get(upper);
  if (byUpper) return byUpper;
  const lower = symbol.toLowerCase();
  const byLower = map.get(lower);
  if (byLower) return byLower;
  for (const [key, value] of map) {
    if (key.toUpperCase() === upper) return value;
  }
  return undefined;
}

function buildTmeSymbolDataMap(
  elements: readonly TmeV2DataElement[] | undefined,
): Map<string, TmeV2DataElement> {
  const map = new Map<string, TmeV2DataElement>();
  for (const item of elements ?? []) {
    if (!item?.symbol) continue;
    map.set(item.symbol, item);
    map.set(item.symbol.toUpperCase(), item);
  }
  return map;
}

export async function tmeGetProductData(
  symbols: string[],
): Promise<Map<string, TmeV2DataElement>> {
  const config = getTmeApiConfig();
  if (!config || symbols.length === 0) return new Map();

  // Deduplicar conservando orden; TME indexa por símbolo exacto en la petición.
  const uniqueSymbols: string[] = [];
  const seen = new Set<string>();
  for (const raw of symbols) {
    const symbol = raw?.trim();
    if (!symbol) continue;
    const key = symbol.toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueSymbols.push(symbol);
  }
  if (uniqueSymbols.length === 0) return new Map();

  const data = await tmeGet<{ elements?: TmeV2DataElement[] }>(
    "/products/data",
    {
      country: config.country,
      currency: config.currency,
    },
    {
      scope: ["prices", "stock"],
      symbols: uniqueSymbols.slice(0, 50),
    },
  );

  return buildTmeSymbolDataMap(data.elements);
}

export async function tmeGetParameters(
  symbols: string[],
  language?: string,
): Promise<Map<string, TmeV2ParametersElement>> {
  const config = getTmeApiConfig();
  if (!config || symbols.length === 0) return new Map();

  const data = await tmeGet<{ elements?: TmeV2ParametersElement[] }>(
    "/products/parameters",
    {
      country: config.country,
      language: resolveTmeLanguage(language ?? config.language),
    },
    {
      symbols: symbols.slice(0, 50),
    },
  );

  return new Map((data.elements ?? []).map((item) => [item.symbol, item]));
}

export async function tmeGetProductBySymbol(
  symbol: string,
  language?: string,
): Promise<{
  product: TmeV2SearchElement | null;
  data?: TmeV2DataElement;
  parameters?: TmeV2ParametersElement;
}> {
  const config = getTmeApiConfig();
  if (!config) {
    throw new TmeApiError("TME_API_NOT_CONFIGURED", "TME no configurado");
  }

  const lang = resolveTmeLanguage(language ?? config.language);

  const search = await tmeGet<{
    products?: { elements?: TmeV2SearchElement[] };
  }>(
    "/products/search",
    {
      country: config.country,
      language: lang,
      phrase: symbol,
      page: 1,
    },
    {
      scope: ["products"],
    },
  );

  const product =
    search.products?.elements?.find((item) => item.symbol === symbol) ??
    search.products?.elements?.[0] ??
    null;

  if (!product) {
    return { product: null };
  }

  const [dataMap, parametersMap] = await Promise.all([
    tmeGetProductData([product.symbol]),
    tmeGetParameters([product.symbol], lang),
  ]);

  return {
    product,
    data: getTmeDataBySymbol(dataMap, product.symbol),
    parameters: parametersMap.get(product.symbol),
  };
}

export function resetTmeApiSession(): void {
  invalidateTokenCache();
}
