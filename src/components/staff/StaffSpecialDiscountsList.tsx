/**
 * Listado staff de descuentos especiales por cliente.
 */

"use client";

import { Sparkles, Loader2, Plus, Search } from "lucide-react";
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
  listStaffSpecialDiscounts,
  STAFF_SPECIALS_PAGE_SIZE,
} from "@/lib/staff-special-discounts";
import { createClient } from "@/lib/supabase/client";
import type { UserSpecialDiscount } from "@/types/user-management";

export function StaffSpecialDiscountsList() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const notify = useStaffNotify();
  const router = useRouter();
  const searchParams = useSearchParams();
  const qParam = searchParams.get("q") ?? "";
  const activeParam = (searchParams.get("active") ?? "all") as
    | "all"
    | "true"
    | "false";
  const userIdParam = searchParams.get("userId") ?? "";
  const pageParam = Math.max(0, Number(searchParams.get("page") ?? "0") || 0);

  const [qInput, setQInput] = useState(qParam);
  const [rows, setRows] = useState<UserSpecialDiscount[]>([]);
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
          notify.error(L === "es" ? "Supabase no configurado." : "Supabase not configured.");
          setLoading(false);
        }
        return;
      }
      try {
        const result = await listStaffSpecialDiscounts(supabase, {
          q: qParam,
          active: activeParam,
          page: pageParam,
          userId: userIdParam || undefined,
        });
        if (cancelled) return;
        setRows(result.rows);
        setCount(result.count);
      } catch (e) {
        if (!cancelled) {
          notify.error(e instanceof Error ? e.message : "Error");
          setRows([]);
          setCount(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [qParam, activeParam, pageParam, userIdParam, L]);

  function pushFilters(next: { q?: string; active?: string; page?: number }) {
    const params = new URLSearchParams();
    const q = (next.q ?? qParam).trim();
    const active = next.active ?? activeParam;
    const page = next.page ?? 0;
    if (q) params.set("q", q);
    if (active !== "all") params.set("active", active);
    if (page > 0) params.set("page", String(page));
    const qs = params.toString();
    startTransition(() => {
      router.push(qs ? `/admin/htl/especiales?${qs}` : "/admin/htl/especiales");
    });
  }

  const totalPages = Math.max(1, Math.ceil(count / STAFF_SPECIALS_PAGE_SIZE));
  const busy = loading || pending;

  return (
    <div className="space-y-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
              {L === "es" ? "Descuentos especiales" : "Special discounts"}
            </h1>
            <p className="mt-1 text-sm text-steel">
              {L === "es"
                ? "Asigna un % a un cliente concreto. Se notifica y envía correo."
                : "Assign a % to a specific customer. Notifies and emails them."}
            </p>
          </div>
        </div>
        <Link
          href="/admin/htl/especiales/nuevo"
          className={cx(accountBtnPrimaryClass, "shrink-0")}
        >
          <Plus className="h-4 w-4" />
          {L === "es" ? "Nuevo especial" : "New special"}
        </Link>
      </header>

      <form
        className="space-y-3 rounded-2xl border border-onSurface/10 bg-graphite/60 p-4"
        onSubmit={(e) => {
          e.preventDefault();
          pushFilters({ q: qInput, page: 0 });
        }}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
          <input
            className={cx(accountInputClass, "pl-9")}
            value={qInput}
            onChange={(e) => setQInput(e.target.value)}
            placeholder={L === "es" ? "Buscar título…" : "Search title…"}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={accountLabelClass}>{L === "es" ? "Estado" : "Status"}</label>
            <select
              className={accountInputClass}
              value={activeParam}
              onChange={(e) => pushFilters({ active: e.target.value, page: 0 })}
            >
              <option value="all">{L === "es" ? "Todos" : "All"}</option>
              <option value="true">{L === "es" ? "Activo" : "Active"}</option>
              <option value="false">{L === "es" ? "Inactivo" : "Inactive"}</option>
            </select>
          </div>
          <div className="flex items-end">
            <button type="submit" className={cx(accountBtnGhostClass, "w-full")} disabled={busy}>
              {L === "es" ? "Aplicar" : "Apply"}
            </button>
          </div>
        </div>
      </form>

      {busy && rows.length === 0 ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-accent" />
        </div>
      ) : null}

      {!busy && !loading && rows.length === 0 ? (
        <PanelEmpty>
          {L === "es" ? "Sin descuentos especiales." : "No special discounts."}
        </PanelEmpty>
      ) : null}

      {rows.length > 0 ? (
        <ul className="divide-y divide-onSurface/10 overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/60">
          {rows.map((row) => (
            <li key={row.id}>
              <Link
                href={`/admin/htl/especiales/${row.id}`}
                className="flex flex-col gap-2 px-4 py-3.5 hover:bg-onSurface/[0.04] sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-medium text-frost">{row.title}</p>
                  <p className="font-mono text-[11px] text-steel">{row.user_id.slice(0, 8)}…</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-accent-glow">
                    {row.discount_percent}%
                  </span>
                  <span
                    className={cx(
                      accountBadgeClass,
                      row.activated_at
                        ? "border-success/30 text-success"
                        : "border-onSurface/15 text-steel",
                    )}
                  >
                    {row.activated_at
                      ? L === "es"
                        ? "Activado"
                        : "Activated"
                      : L === "es"
                        ? "Pendiente"
                        : "Pending"}
                  </span>
                  <span
                    className={cx(
                      accountBadgeClass,
                      row.active
                        ? "border-success/30 text-success"
                        : "border-ember/30 text-ember",
                    )}
                  >
                    {row.active
                      ? L === "es"
                        ? "Visible"
                        : "Visible"
                      : L === "es"
                        ? "Oculto"
                        : "Hidden"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {count > STAFF_SPECIALS_PAGE_SIZE ? (
        <div className="flex justify-between gap-3">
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
