import { NextResponse } from "next/server";

import {
  getTmeApiConfig,
  isTmeApiConfigured,
  resolveTmeLanguage,
  TmeApiError,
  tmeGetProductBySymbol,
} from "@/lib/tme-api";
import { mapTmeSearchProductToEcShopProduct } from "@/lib/tme-mapper";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
  const symbol = searchParams.get("symbol")?.trim();
  const language = resolveTmeLanguage(
    searchParams.get("lang") ?? searchParams.get("locale"),
  );
  if (!symbol) {
    return NextResponse.json(
      { error: "Parámetro symbol requerido." },
      { status: 400 },
    );
  }

  try {
    const config = getTmeApiConfig();
    const result = await tmeGetProductBySymbol(symbol, language);

    if (!result.product) {
      return NextResponse.json(
        { error: "Producto no encontrado en TME." },
        { status: 404 },
      );
    }

    const mapped = mapTmeSearchProductToEcShopProduct(result.product, {
      data: result.data,
      currency: config?.currency,
      parameters: result.parameters,
    });

    return NextResponse.json({ product: mapped, configured: true });
  } catch (err) {
    if (err instanceof TmeApiError) {
      const status = err.httpStatus === 401 || err.httpStatus === 403 ? 401 : 502;
      return NextResponse.json(
        { error: err.message, code: err.code, configured: true },
        { status },
      );
    }
    console.error("[api/tme/product]", err);
    return NextResponse.json(
      { error: "No se pudo cargar el producto TME.", configured: true },
      { status: 500 },
    );
  }
}
