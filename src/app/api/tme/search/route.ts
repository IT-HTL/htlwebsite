import { NextResponse } from "next/server";

import { getTmeManufacturerPage } from "@/data/tme-manufacturer-pages";
import {
  getTmeApiConfig,
  getTmeDataBySymbol,
  isTmeApiConfigured,
  resolveTmeLanguage,
  TmeApiError,
  tmeGetManufacturerCategories,
  tmeGetProductData,
  tmeResolveManufacturer,
  tmeSearchProducts,
} from "@/lib/tme-api";
import { mapTmeSearchProductToEcShopProduct } from "@/lib/tme-mapper";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIN_QUERY_LENGTH = 2;
const PAGE_SIZE = 20;

export async function GET(request: Request) {
  if (!isTmeApiConfigured()) {
    return NextResponse.json(
      {
        error:
          "API TME no configurada. Añade TME_API_TOKEN y TME_API_SECRET en .env.local",
        configured: false,
      },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const manufacturerSlug = searchParams.get("manufacturer")?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const withStock = searchParams.get("stock") === "1";
  const language = resolveTmeLanguage(
    searchParams.get("lang") ?? searchParams.get("locale"),
  );
  const categoryParam = searchParams.get("category");
  const categoryId = categoryParam
    ? Math.max(0, Number(categoryParam) || 0) || undefined
    : undefined;

  const manufacturerPage = manufacturerSlug
    ? getTmeManufacturerPage(manufacturerSlug)
    : undefined;

  // Con fabricante oficial fijado se permite q vacío (se usa el nombre TME).
  if (!manufacturerPage && query.length < MIN_QUERY_LENGTH) {
    return NextResponse.json(
      {
        error: `Escribe al menos ${MIN_QUERY_LENGTH} caracteres para buscar.`,
        products: [],
        total: 0,
        page: 1,
        pageSize: PAGE_SIZE,
        manufacturer: null,
        categories: [],
      },
      { status: 400 },
    );
  }

  if (manufacturerSlug && !manufacturerPage) {
    return NextResponse.json(
      {
        error: "Fabricante no disponible en el sitio HTL.",
        products: [],
        total: 0,
        page: 1,
        pageSize: PAGE_SIZE,
        manufacturer: null,
        categories: [],
      },
      { status: 404 },
    );
  }

  try {
    const config = getTmeApiConfig();

    const manufacturer = manufacturerPage
      ? await tmeResolveManufacturer(manufacturerPage.tmeSearchName)
      : await tmeResolveManufacturer(query);

    if (manufacturerPage && !manufacturer) {
      return NextResponse.json(
        {
          error: `No se encontró el fabricante «${manufacturerPage.displayName}» en TME.`,
          products: [],
          total: 0,
          page: 1,
          pageSize: PAGE_SIZE,
          manufacturer: null,
          categories: [],
          configured: true,
        },
        { status: 404 },
      );
    }

    const categories = manufacturer
      ? await tmeGetManufacturerCategories(manufacturer.id, language)
      : [];

    const selectedCategoryId =
      manufacturer && categoryId && categories.some((c) => c.id === categoryId)
        ? categoryId
        : undefined;

    // Dentro de un fabricante: frase = consulta del usuario, o nombre del fabricante.
    const searchPhrase = manufacturerPage
      ? query.length >= MIN_QUERY_LENGTH
        ? query
        : manufacturer!.name
      : manufacturer
        ? manufacturer.name
        : query;

    const search = await tmeSearchProducts({
      query: searchPhrase,
      page,
      withStock,
      manufacturerId: manufacturer?.id,
      categoryId: selectedCategoryId,
      language,
    });

    const symbols = search.products.map((p) => p.symbol);
    const dataMap = await tmeGetProductData(symbols);

    const products = search.products.map((product) =>
      mapTmeSearchProductToEcShopProduct(product, {
        data: getTmeDataBySymbol(dataMap, product.symbol),
        currency: config?.currency,
      }),
    );

    return NextResponse.json({
      configured: true,
      products,
      total: search.total,
      page: search.page,
      pageSize: PAGE_SIZE,
      hasMore: search.hasMore,
      query,
      manufacturer: manufacturer
        ? {
            id: manufacturer.id,
            name: manufacturer.name,
            productsCount: manufacturer.products_count ?? null,
          }
        : null,
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        productsCount: category.products_count ?? null,
      })),
      categoryId: selectedCategoryId ?? null,
      manufacturerSlug: manufacturerPage?.slug ?? null,
    });
  } catch (err) {
    if (err instanceof TmeApiError) {
      const status =
        err.httpStatus === 401 || err.httpStatus === 403
          ? 401
          : err.httpStatus === 400
            ? 400
            : 502;
      return NextResponse.json(
        { error: err.message, code: err.code, configured: true },
        { status },
      );
    }
    console.error("[api/tme/search]", err);
    return NextResponse.json(
      { error: "No se pudo consultar el catálogo TME.", configured: true },
      { status: 500 },
    );
  }
}
