/**
 * Descuentos del usuario para flotante / cotización (cliente).
 */

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/contexts/auth-context";
import {
  activateSpecialDiscount,
  fetchCustomerDiscountBundle,
  type ExpiredDiscount,
  type QuoteDiscount,
} from "@/lib/staff-special-discounts";
import { createClient } from "@/lib/supabase/client";
import type { UserSpecialDiscount } from "@/types/user-management";

type UserDiscountsContextValue = {
  ready: QuoteDiscount[];
  pending: UserSpecialDiscount[];
  expired: ExpiredDiscount[];
  loading: boolean;
  refresh: () => Promise<void>;
  activate: (id: string) => Promise<{ ok: boolean; error?: string }>;
};

const UserDiscountsContext = createContext<UserDiscountsContextValue | null>(
  null,
);

export function UserDiscountsProvider({ children }: { children: ReactNode }) {
  const { user, configured } = useAuth();
  const userId = user?.id;
  const [ready, setReady] = useState<QuoteDiscount[]>([]);
  const [pending, setPending] = useState<UserSpecialDiscount[]>([]);
  const [expired, setExpired] = useState<ExpiredDiscount[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!configured || !userId) {
      setReady([]);
      setPending([]);
      setExpired([]);
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setLoading(true);
    try {
      const bundle = await fetchCustomerDiscountBundle(supabase, userId);
      setReady(bundle.ready);
      setPending(bundle.pending);
      setExpired(bundle.expired);
    } catch {
      setReady([]);
      setPending([]);
      setExpired([]);
    } finally {
      setLoading(false);
    }
  }, [configured, userId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const activate = useCallback(
    async (id: string) => {
      const target = pending.find((p) => p.id === id);
      if (!target) {
        return { ok: false, error: "not_found" };
      }
      const supabase = createClient();
      if (!supabase) return { ok: false, error: "no_client" };
      try {
        const result = await activateSpecialDiscount(supabase, id);
        if (!result?.ok) {
          return { ok: false, error: result?.error ?? "error" };
        }
        await refresh();
        return { ok: true };
      } catch (e) {
        return {
          ok: false,
          error: e instanceof Error ? e.message : "error",
        };
      }
    },
    [refresh, pending],
  );

  const value = useMemo(
    () => ({ ready, pending, expired, loading, refresh, activate }),
    [ready, pending, expired, loading, refresh, activate],
  );

  return (
    <UserDiscountsContext.Provider value={value}>
      {children}
    </UserDiscountsContext.Provider>
  );
}

export function useUserDiscounts() {
  const ctx = useContext(UserDiscountsContext);
  if (!ctx) {
    throw new Error("useUserDiscounts must be used within UserDiscountsProvider");
  }
  return ctx;
}
