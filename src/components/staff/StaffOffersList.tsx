/**
 * Listado de ofertas para staff.
 */

"use client";

import { Gift, Loader2, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty } from "@/components/account/PanelUI";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import {
  listStaffOffers,
  STAFF_OFFERS_PAGE_SIZE,
} from "@/lib/staff-offers";
import { createClient } from "@/lib/supabase/client";
import type { Offer, OfferScope } from "@/types/user-management";

function formatDate(iso: string | null, L: "es" | "en") {
  if (!iso) return L === "es" ? "Sin vencimiento" : "No expiry";
  try {
    return new Date(iso).toLocaleDateString(L === "es" ? "es-MX" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function StaffOffersList() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const notify = useStaffNotify();
  const router = useRouter();
  const searchParams = useSearchParams();

  const qParam = searchParams.get("q") ?? "";
  const scopeParam = (searchParams.get("scope") ?? "all") as OfferScope | "all";
  const activeParam = (searchParams.get("active") ?? "all") as
    | "all"
    | "true"
    | "false";
  const pageParam = Math.max(0, Number(searchParams.get("page") ?? "0") || 0);

  const [qInput, setQInput] = useState(qParam);
  const [rows, setRows] = useState<Offer[]>([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    setQInput(qParam);
  }, [qParam]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setLoading(true);
      const supabase = createClient();
      if (!supabase) {
        if (!cancelled) {
          notify.error(
            L === "es"
              ? "Supabase no configurado."
              : "Supabase is not configured.",
          );
          setLoading(false);
        }
        return;
      }
      try {
        const result = await listStaffOffers(supabase, {
          q: qParam,
          scope: scopeParam,
          active: activeParam,
          page: pageParam,
        });
        if (cancelled) return;
        setRows(result.rows);
        setCount(result.count);
      } catch (e) {
        if (cancelled) return;
        notify.error(
          e instanceof Error
            ? e.message
            : L === "es"
              ? "No se pudo cargar el listado."
              : "Could not load the list.",
        );
        setRows([]);
        setCount(0);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [qParam, scopeParam, activeParam, pageParam, L]);

  function pushFilters(next: {
    q?: string;
    scope?: string;
    active?: string;
    page?: number;
  }) {
    const params = new URLSearchParams();
    const q = (next.q ?? qParam).trim();
    const scope = next.scope ?? scopeParam;
    const active = next.active ?? activeParam;
    const page = next.page ?? 0;
    if (q) params.set("q", q);
    if (scope !== "all") params.set("scope", scope);
    if (active !== "all") params.set("active", active);
    if (page > 0) params.set("page", String(page));
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/admin/htl/ofertas?${qs}` : "/admin/htl/ofertas");
    });
  }

  const totalPages = Math.max(1, Math.ceil(count / STAFF_OFFERS_PAGE_SIZE));
  const busy = loading || pending;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <Gift className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
              {L === "es" ? "Ofertas" : "Offers"}
            </h1>
            <p className="mt-1 text-sm text-steel">
              {L === "es"
                ? "Crea y gestiona promociones globales o personales."
                : "Create and manage global or personal promotions."}
            </p>
          </div>
        </div>
        <Link
          href="/admin/htl/ofertas/nueva"
          className={cx(accountBtnPrimaryClass, "shrink-0")}
        >
          <Plus className="h-4 w-4" />
          {L === "es" ? "Nueva oferta" : "New offer"}
        </Link>
      </header>

      <form
        className="space-y-3 rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl"
        onSubmit={(e) => {
          e.preventDefault();
          pushFilters({ q: qInput, page: 0 });
        }}
      >
        <div>
          <label className={accountLabelClass} htmlFor="staff-offer-q">
            {L === "es" ? "Buscar" : "Search"}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
            <input
              id="staff-offer-q"
              className={cx(accountInputClass, "pl-9")}
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder={
                L === "es"
                  ? "Título, descripción, ref. producto…"
                  : "Title, description, product ref…"
              }
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={accountLabelClass} htmlFor="staff-offer-scope">
              {L === "es" ? "Alcance" : "Scope"}
            </label>
            <select
              id="staff-offer-scope"
              className={accountInputClass}
              value={scopeParam}
              onChange={(e) => pushFilters({ scope: e.target.value, page: 0 })}
            >
              <option value="all">{L === "es" ? "Todos" : "All"}</option>
              <option value="global">
                {L === "es" ? "Global" : "Global"}
              </option>
              <option value="personal">
                {L === "es" ? "Personal" : "Personal"}
              </option>
            </select>
          </div>
          <div>
            <label className={accountLabelClass} htmlFor="staff-offer-active">
              {L === "es" ? "Estado" : "Status"}
            </label>
            <select
              id="staff-offer-active"
              className={accountInputClass}
              value={activeParam}
              onChange={(e) => pushFilters({ active: e.target.value, page: 0 })}
            >
              <option value="all">{L === "es" ? "Todos" : "All"}</option>
              <option value="true">
                {L === "es" ? "Activa" : "Active"}
              </option>
              <option value="false">
                {L === "es" ? "Inactiva" : "Inactive"}
              </option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              className={cx(accountBtnGhostClass, "w-full min-h-11")}
              disabled={busy}
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {L === "es" ? "Aplicar" : "Apply"}
            </button>
          </div>
        </div>
      </form>

      <div className="flex items-center justify-between gap-2 text-xs text-steel">
        <p>
          {busy
            ? L === "es"
              ? "Cargando…"
              : "Loading…"
            : L === "es"
              ? `${count} oferta${count === 1 ? "" : "s"}`
              : `${count} offer${count === 1 ? "" : "s"}`}
        </p>
        {!busy && count > 0 ? (
          <p>
            {L === "es" ? "Página" : "Page"} {pageParam + 1} / {totalPages}
          </p>
        ) : null}
      </div>

      {busy && rows.length === 0 ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      ) : null}

      {!busy && !loading && rows.length === 0 ? (
        <PanelEmpty>
          {L === "es"
            ? "No hay ofertas con estos filtros."
            : "No offers match these filters."}
        </PanelEmpty>
      ) : null}

      {rows.length > 0 ? (
        <ul className="divide-y divide-onSurface/10 overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/60 shadow-glass backdrop-blur-xl">
          {rows.map((o) => (
            <li key={o.id}>
              <Link
                href={`/admin/htl/ofertas/${o.id}`}
                className="flex flex-col gap-2 px-4 py-3.5 transition hover:bg-onSurface/[0.04] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-frost">{o.title}</p>
                  {o.description ? (
                    <p className="mt-0.5 line-clamp-2 text-sm text-steel">
                      {o.description}
                    </p>
                  ) : null}
                  <p className="mt-1 text-[11px] text-steel">
                    {L === "es" ? "Vence" : "Expires"}:{" "}
                    {formatDate(o.expires_at, L)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span className="font-mono text-sm font-semibold text-accent-glow">
                    {o.discount_percent}%
                  </span>
                  <span
                    className={cx(
                      accountBadgeClass,
                      "border-onSurface/15 text-steel",
                    )}
                  >
                    {o.scope === "global"
                      ? L === "es"
                        ? "Global"
                        : "Global"
                      : L === "es"
                        ? "Personal"
                        : "Personal"}
                  </span>
                  <span
                    className={cx(
                      accountBadgeClass,
                      o.active
                        ? "border-success/30 text-success"
                        : "border-ember/30 text-ember",
                    )}
                  >
                    {o.active
                      ? L === "es"
                        ? "Activa"
                        : "Active"
                      : L === "es"
                        ? "Inactiva"
                        : "Inactive"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {count > STAFF_OFFERS_PAGE_SIZE ? (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            className={accountBtnGhostClass}
            disabled={busy || pageParam <= 0}
            onClick={() => pushFilters({ page: pageParam - 1 })}
          >
            {L === "es" ? "Anterior" : "Previous"}
          </button>
          <button
            type="button"
            className={accountBtnGhostClass}
            disabled={busy || pageParam + 1 >= totalPages}
            onClick={() => pushFilters({ page: pageParam + 1 })}
          >
            {L === "es" ? "Siguiente" : "Next"}
          </button>
        </div>
      ) : null}
    </div>
  );
}
