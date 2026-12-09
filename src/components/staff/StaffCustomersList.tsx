/**
 * Listado y búsqueda de perfiles para staff (solo lectura).
 */

"use client";

import { Loader2, Search, Users } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty } from "@/components/account/PanelUI";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import {
  listStaffCustomers,
  STAFF_CUSTOMERS_PAGE_SIZE,
} from "@/lib/staff-customers";
import { createClient } from "@/lib/supabase/client";
import {
  displayName,
  type AccountStatus,
  type ClientCategory,
  type Profile,
} from "@/types/user-management";

function statusLabel(status: AccountStatus, L: "es" | "en") {
  if (status === "active") return L === "es" ? "Activo" : "Active";
  return L === "es" ? "Pendiente" : "Pending";
}

function categoryLabel(category: ClientCategory, L: "es" | "en") {
  if (category === "business") return L === "es" ? "Empresa" : "Business";
  return L === "es" ? "Personal" : "Personal";
}

function formatDate(iso: string, L: "es" | "en") {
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

export function StaffCustomersList() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const notify = useStaffNotify();
  const router = useRouter();
  const searchParams = useSearchParams();

  const qParam = searchParams.get("q") ?? "";
  const categoryParam = (searchParams.get("category") ?? "all") as
    | ClientCategory
    | "all";
  const statusParam = (searchParams.get("status") ?? "all") as
    | AccountStatus
    | "all";
  const pageParam = Math.max(0, Number(searchParams.get("page") ?? "0") || 0);

  const [qInput, setQInput] = useState(qParam);
  const [rows, setRows] = useState<Profile[]>([]);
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
        const result = await listStaffCustomers(supabase, {
          q: qParam,
          category: categoryParam,
          status: statusParam,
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
  }, [qParam, categoryParam, statusParam, pageParam, L]);

  function pushFilters(next: {
    q?: string;
    category?: string;
    status?: string;
    page?: number;
  }) {
    const params = new URLSearchParams();
    const q = (next.q ?? qParam).trim();
    const category = next.category ?? categoryParam;
    const status = next.status ?? statusParam;
    const page = next.page ?? 0;
    if (q) params.set("q", q);
    if (category !== "all") params.set("category", category);
    if (status !== "all") params.set("status", status);
    if (page > 0) params.set("page", String(page));
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/admin/htl/clientes?${qs}` : "/admin/htl/clientes");
    });
  }

  const totalPages = Math.max(1, Math.ceil(count / STAFF_CUSTOMERS_PAGE_SIZE));
  const busy = loading || pending;

  return (
    <div className="space-y-5">
      <header className="flex items-start gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
          <Users className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
            {L === "es" ? "Clientes" : "Customers"}
          </h1>
          <p className="mt-1 text-sm text-steel">
            {L === "es"
              ? "Consulta perfiles B2C y B2B (solo lectura)."
              : "Browse B2C and B2B profiles (read-only)."}
          </p>
        </div>
      </header>

      <form
        className="space-y-3 rounded-2xl border border-onSurface/10 bg-graphite/60 p-4 shadow-glass backdrop-blur-xl"
        onSubmit={(e) => {
          e.preventDefault();
          pushFilters({ q: qInput, page: 0 });
        }}
      >
        <div>
          <label className={accountLabelClass} htmlFor="staff-customer-q">
            {L === "es" ? "Buscar" : "Search"}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
            <input
              id="staff-customer-q"
              className={cx(accountInputClass, "pl-9")}
              value={qInput}
              onChange={(e) => setQInput(e.target.value)}
              placeholder={
                L === "es"
                  ? "Email, ID HTL-CL, nombre, empresa, RFC…"
                  : "Email, HTL-CL ID, name, company, tax ID…"
              }
            />
          </div>
          <p className="mt-1.5 text-[11px] text-steel">
            {L === "es"
              ? "Mínimo 2 caracteres para filtrar por texto."
              : "At least 2 characters to filter by text."}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={accountLabelClass} htmlFor="staff-customer-cat">
              {L === "es" ? "Categoría" : "Category"}
            </label>
            <select
              id="staff-customer-cat"
              className={accountInputClass}
              value={categoryParam}
              onChange={(e) =>
                pushFilters({ category: e.target.value, page: 0 })
              }
            >
              <option value="all">{L === "es" ? "Todas" : "All"}</option>
              <option value="personal">
                {L === "es" ? "Personal" : "Personal"}
              </option>
              <option value="business">
                {L === "es" ? "Empresa" : "Business"}
              </option>
            </select>
          </div>
          <div>
            <label className={accountLabelClass} htmlFor="staff-customer-status">
              {L === "es" ? "Estado" : "Status"}
            </label>
            <select
              id="staff-customer-status"
              className={accountInputClass}
              value={statusParam}
              onChange={(e) =>
                pushFilters({ status: e.target.value, page: 0 })
              }
            >
              <option value="all">{L === "es" ? "Todos" : "All"}</option>
              <option value="active">
                {L === "es" ? "Activo" : "Active"}
              </option>
              <option value="pending">
                {L === "es" ? "Pendiente" : "Pending"}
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
              {L === "es" ? "Aplicar búsqueda" : "Apply search"}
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
              ? `${count} perfil${count === 1 ? "" : "es"}`
              : `${count} profile${count === 1 ? "" : "s"}`}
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
            ? "No hay perfiles con estos filtros."
            : "No profiles match these filters."}
        </PanelEmpty>
      ) : null}

      {rows.length > 0 ? (
        <ul className="divide-y divide-onSurface/10 overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/60 shadow-glass backdrop-blur-xl">
          {rows.map((p) => (
            <li key={p.id}>
              <Link
                href={`/admin/htl/clientes/${p.id}`}
                className="flex flex-col gap-2 px-4 py-3.5 transition hover:bg-onSurface/[0.04] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-frost">
                    {displayName(p)}
                  </p>
                  <p className="truncate text-sm text-steel">{p.email}</p>
                  <p className="mt-0.5 font-mono text-[11px] text-steel/80">
                    {p.public_client_id ?? p.id.slice(0, 8)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <span
                    className={cx(
                      accountBadgeClass,
                      "border-onSurface/15 text-steel",
                    )}
                  >
                    {categoryLabel(p.category, L)}
                  </span>
                  <span
                    className={cx(
                      accountBadgeClass,
                      p.account_status === "active"
                        ? "border-success/30 text-success"
                        : "border-ember/30 text-ember",
                    )}
                  >
                    {statusLabel(p.account_status, L)}
                  </span>
                  <span className="text-[11px] text-steel">
                    {formatDate(p.created_at, L)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {count > STAFF_CUSTOMERS_PAGE_SIZE ? (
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
