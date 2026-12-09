/**
 * Acceso 5 — Historial de notificaciones (inbox inline).
 */

"use client";

import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { cx } from "@/components/account/account-styles";
import {
  PanelEmpty,
  PanelList,
  PanelListRow,
} from "@/components/account/PanelUI";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { createClient } from "@/lib/supabase/client";
import type { Notification } from "@/types/user-management";

const typeLabel: Record<string, { es: string; en: string }> = {
  offer: { es: "Oferta", en: "Offer" },
  discount: { es: "Descuento", en: "Discount" },
  product: { es: "Producto", en: "Product" },
  solution: { es: "Solución", en: "Solution" },
  blog: { es: "Blog", en: "Blog" },
  system: { es: "Sistema", en: "System" },
  order: { es: "Pedido", en: "Order" },
};

export function NotificationsSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user, refreshNotifications } = useAuth();
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;
    void supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setItems((data as Notification[]) ?? []);
        setLoading(false);
      });
  }, [user]);

  async function markAllRead() {
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", user.id)
      .eq("read", false);
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await refreshNotifications();
  }

  async function markOneRead(id: string) {
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id)
      .eq("user_id", user.id);
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    await refreshNotifications();
  }

  if (loading) {
    return (
      <div className="flex justify-center py-10 text-steel">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <PanelEmpty>
        {L === "es"
          ? "Tu historial de notificaciones aparecerá aquí."
          : "Your notification history will appear here."}
      </PanelEmpty>
    );
  }

  const unread = items.some((n) => !n.read);

  return (
    <div className="space-y-3">
      {unread ? (
        <div className="flex justify-end">
          <button
            type="button"
            className="text-xs font-semibold text-accent-glow hover:text-accent"
            onClick={() => void markAllRead()}
          >
            {L === "es" ? "Marcar todas como leídas" : "Mark all as read"}
          </button>
        </div>
      ) : null}

      <PanelList>
        {items.map((n) => {
          const label = typeLabel[n.type]?.[L] ?? n.type;
          return (
            <PanelListRow
              key={n.id}
              className={cx(!n.read && "bg-accent/[0.04]")}
            >
              <span
                className={cx(
                  "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                  n.read ? "bg-transparent" : "bg-accent-glow",
                )}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-steel">
                    {label}
                  </span>
                  <time className="text-[10px] text-steel/80">
                    {new Date(n.created_at).toLocaleString(L)}
                  </time>
                </div>
                <p
                  className={cx(
                    "mt-1 text-sm",
                    n.read
                      ? "font-medium text-frost/90"
                      : "font-semibold text-frost",
                  )}
                >
                  {n.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-steel">
                  {n.message}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-3">
                  {n.link ? (
                    <Link
                      href={n.link}
                      className="text-xs font-semibold text-accent-glow hover:text-accent"
                      onClick={() => void markOneRead(n.id)}
                    >
                      {L === "es" ? "Abrir" : "Open"}
                    </Link>
                  ) : null}
                  {!n.read ? (
                    <button
                      type="button"
                      className="text-xs font-semibold text-steel hover:text-frost"
                      onClick={() => void markOneRead(n.id)}
                    >
                      {L === "es" ? "Marcar leída" : "Mark read"}
                    </button>
                  ) : null}
                </div>
              </div>
            </PanelListRow>
          );
        })}
      </PanelList>
    </div>
  );
}
