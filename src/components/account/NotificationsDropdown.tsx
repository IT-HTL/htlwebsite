/**
 * Buzón rápido de notificaciones en la Navbar (badge + dropdown).
 */

"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ACCOUNT_PANEL_ROUTES } from "@/components/account/AccountWorkspace";
import { accountMutedClass, cx } from "@/components/account/account-styles";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { createClient } from "@/lib/supabase/client";
import type { Notification } from "@/types/user-management";

const typeBadge: Record<string, string> = {
  offer: "border-accent/35 bg-accent/10 text-accent-glow",
  discount: "border-ember/35 bg-ember/10 text-ember",
  product: "border-success/35 bg-success/10 text-success",
  solution: "border-onSurface/20 bg-onSurface/8 text-frost",
  blog: "border-accent/30 bg-accent/10 text-accent-glow",
  system: "border-onSurface/20 bg-onSurface/8 text-steel",
  order: "border-accent/35 bg-accent/10 text-accent-glow",
};

export function NotificationsDropdown() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user, unreadCount, refreshNotifications } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !user) return;
    const supabase = createClient();
    if (!supabase) return;
    let cancelled = false;
    void supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8)
      .then(({ data }) => {
        if (!cancelled) setItems((data as Notification[]) ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [open, user]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  async function markRead(id: string) {
    const supabase = createClient();
    if (!supabase || !user) return;
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", id)
      .eq("user_id", user.id);
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await refreshNotifications();
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-onSurface/10 bg-onSurface/[0.04] text-frost transition hover:border-accent/35 hover:text-accent-glow"
        aria-label={L === "es" ? "Notificaciones" : "Notifications"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[1.1rem] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-void">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 top-full z-[60] mt-2 w-[min(92vw,22rem)] overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/95 shadow-glass backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-onSurface/10 px-4 py-3">
              <p className="text-sm font-semibold text-frost">
                {L === "es" ? "Notificaciones" : "Notifications"}
              </p>
              <button
                type="button"
                className="text-xs font-semibold text-accent-glow hover:text-accent"
                onClick={() => {
                  setOpen(false);
                  router.push(ACCOUNT_PANEL_ROUTES.notifications);
                }}
              >
                {L === "es" ? "Ver todas" : "View all"}
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {items.length === 0 ? (
                <p className={`px-4 py-6 text-center ${accountMutedClass}`}>
                  {L === "es"
                    ? "No tienes notificaciones por ahora."
                    : "No notifications yet."}
                </p>
              ) : (
                items.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    className={cx(
                      "flex w-full flex-col gap-1 border-b border-onSurface/8 px-4 py-3 text-left transition hover:bg-onSurface/[0.04]",
                      !n.read && "bg-accent/[0.04]",
                    )}
                    onClick={() => void markRead(n.id)}
                  >
                    <span
                      className={cx(
                        "inline-flex w-fit rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                        typeBadge[n.type] ?? typeBadge.system,
                      )}
                    >
                      {n.type}
                    </span>
                    <span className="text-sm font-medium text-frost">{n.title}</span>
                    <span className="line-clamp-2 text-xs text-steel">{n.message}</span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
