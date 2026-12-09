/**
 * Lookup de código postal MX (proxy a Postali / SEPOMEX público).
 */

import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type PostalLookupResult = {
  postalCode: string;
  state: string;
  municipality: string;
  neighborhoods: string[];
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cp = (searchParams.get("cp") ?? "").replace(/\D/g, "");
  if (!/^\d{5}$/.test(cp)) {
    return NextResponse.json(
      { error: "Código postal inválido (5 dígitos)." },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(`https://postali.app/api/v1/mx/cp/${cp}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 86400 },
    });

    if (response.status === 404) {
      return NextResponse.json(
        { error: "No se encontró ese código postal.", found: false },
        { status: 404 },
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: "No se pudo consultar el código postal.", found: false },
        { status: 502 },
      );
    }

    const data = (await response.json()) as {
      cp?: string;
      estado?: string;
      municipio?: string;
      asentamientos?: { nombre?: string }[];
    };

    const neighborhoods = Array.from(
      new Set(
        (data.asentamientos ?? [])
          .map((a) => a.nombre?.trim() ?? "")
          .filter(Boolean),
      ),
    );

    const result: PostalLookupResult = {
      postalCode: data.cp ?? cp,
      state: data.estado?.trim() ?? "",
      municipality: data.municipio?.trim() ?? "",
      neighborhoods,
    };

    return NextResponse.json({ found: true, ...result });
  } catch {
    return NextResponse.json(
      { error: "Error al consultar el código postal.", found: false },
      { status: 502 },
    );
  }
}
