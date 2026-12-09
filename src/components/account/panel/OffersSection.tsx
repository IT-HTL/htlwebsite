/**
 * Acceso 3 — Ofertas (personales / globales).
 * Caducadas se muestran marcadas y sin valor de uso.
 */

"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  accountBadgeClass,
  cx,
} from "@/components/account/account-styles";
import {
  PanelEmpty,
  PanelList,
  PanelListRow,
  PanelSegment,
} from "@/components/account/PanelUI";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { createClient } from "@/lib/supabase/client";
import { formatExpiryDateTime, isExpired } from "@/lib/format-expiry";
import type { Offer } from "@/types/user-management";

type Filter = "personal" | "global";

export function OffersSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("personal");
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;
    let cancelled = false;
    setLoading(true);
    let query = supabase
      .from("offers")
      .select("*")
      .eq("active", true)
      .order("created_at", { ascending: false });

    if (filter === "personal") {
      query = query.eq("scope", "personal").eq("user_id", user.id);
    } else {
      query = query.eq("scope", "global");
    }

    void query.then(({ data }) => {
      if (cancelled) return;
      setOffers((data as Offer[]) ?? []);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [user, filter]);

  const sorted = useMemo(() => {
    const live = offers.filter((o) => !isExpired(o.expires_at));
    const dead = offers.filter((o) => isExpired(o.expires_at));
    return [...live, ...dead];
  }, [offers]);

  return (
    <div className="space-y-4">
      <PanelSegment
        ariaLabel={L === "es" ? "Filtro de ofertas" : "Offers filter"}
        value={filter}
        onChange={(id) => setFilter(id as Filter)}
        options={[
          {
            id: "personal",
            label: L === "es" ? "Para ti" : "For you",
          },
          {
            id: "global",
            label: L === "es" ? "Catálogo global" : "Global catalog",
          },
        ]}
      />

      {loading ? (
        <div className="flex justify-center py-10 text-steel">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      ) : sorted.length === 0 ? (
        <PanelEmpty>
          {L === "es"
            ? "No hay ofertas por ahora. Revisa este apartado periódicamente."
            : "No offers right now. Check back periodically."}
        </PanelEmpty>
      ) : (
        <PanelList>
          {sorted.map((o) => {
            const expired = isExpired(o.expires_at);
            return (
              <PanelListRow
                key={o.id}
                className={expired ? "opacity-70" : undefined}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-frost">{o.title}</p>
                  {o.description ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-steel">
                      {o.description}
                    </p>
                  ) : null}
                  <p
                    className={cx(
                      "mt-1.5 text-[11px]",
                      expired ? "text-ember" : "text-steel",
                    )}
                  >
                    {formatExpiryDateTime(o.expires_at, L)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span
                    className={cx(
                      "font-mono text-sm font-semibold",
                      expired ? "text-steel" : "text-accent-glow",
                    )}
                  >
                    {o.discount_percent}%
                  </span>
                  {expired ? (
                    <span
                      className={cx(
                        accountBadgeClass,
                        "border-ember/30 text-ember",
                      )}
                    >
                      {L === "es" ? "Caducada" : "Expired"}
                    </span>
                  ) : null}
                </div>
              </PanelListRow>
            );
          })}
        </PanelList>
      )}
    </div>
  );
}
