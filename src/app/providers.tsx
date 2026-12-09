/**
 * Árbol de proveedores de cliente (orden importa).
 *
 * `LanguageProvider` debe envolver todo lo que llame `useLanguage` (navbar, páginas
 * client, WhatsApp). `AccentProvider` depende del DOM (`data-accent` en `<html>`);
 * va después de idioma para que cualquier consumidor pueda usar ambos hooks.
 */

"use client";

import type { ReactNode } from "react";

import { AuthTransitionOverlay } from "@/components/account/AuthTransitionOverlay";
import { ActiveDiscountFloat } from "@/components/account/ActiveDiscountFloat";
import { ClientPanel } from "@/components/account/ClientPanel";
import { UserAppearanceSync } from "@/components/account/UserAppearanceSync";
import { AccentProvider } from "@/contexts/accent-context";
import { AuthProvider } from "@/contexts/auth-context";
import { EcQuoteProvider } from "@/contexts/ec-quote-context";
import { LanguageProvider } from "@/contexts/language-context";
import { ProductActionToastProvider } from "@/contexts/product-action-toast-context";
import { ThemeProvider } from "@/contexts/theme-context";
import { UserDiscountsProvider } from "@/contexts/user-discounts-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AccentProvider>
          <AuthProvider>
            <UserDiscountsProvider>
              <EcQuoteProvider>
                <ProductActionToastProvider>
                  <UserAppearanceSync />
                  {children}
                  <ActiveDiscountFloat />
                  <ClientPanel />
                  <AuthTransitionOverlay />
                </ProductActionToastProvider>
              </EcQuoteProvider>
            </UserDiscountsProvider>
          </AuthProvider>
        </AccentProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
