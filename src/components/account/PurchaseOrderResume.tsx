/**
 * Tras el primer acceso con cuenta de cliente, si hay una orden pendiente
 * de continuar, lleva a Cotizaciones una sola vez.
 */

"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { useAuth } from "@/contexts/auth-context";
import {
  claimPendingPurchaseOrder,
  hasSeenOrderGuide,
  listPurchaseOrders,
} from "@/lib/purchase-orders";
import { isStaffUser } from "@/lib/staff-role";
import { isProfileComplete } from "@/types/user-management";

const SKIP_PREFIXES = [
  "/cuenta/login",
  "/cuenta/registro",
  "/cuenta/completar-registro",
  "/cuenta/reestablecer",
  "/cuenta/auth",
  "/admin",
];

export function PurchaseOrderResume() {
  const { user, profile, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current || loading || !user || !pathname) return;
    if (isStaffUser(user) || !isProfileComplete(profile)) return;
    if (pathname.startsWith("/cuenta/panel")) {
      if (pathname.startsWith("/cuenta/panel/cotizaciones")) {
        claimPendingPurchaseOrder(user.id);
      }
      return;
    }
    if (SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
      return;
    }
    const claimed = claimPendingPurchaseOrder(user.id);
    const hasDraft = listPurchaseOrders(user.id).some(
      (order) => order.status === "draft",
    );
    if ((claimed || hasDraft) && !hasSeenOrderGuide(user.id)) {
      sent.current = true;
      router.push("/cuenta/panel/cotizaciones?guide=1");
    }
  }, [loading, user, profile, pathname, router]);

  return null;
}
