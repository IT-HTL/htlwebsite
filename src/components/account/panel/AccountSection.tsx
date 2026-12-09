/**
 * Acceso 1 — Cuenta: pestañas de detalles, direcciones, pago, historial,
 * preferencias, wishlist y análisis.
 */

"use client";

import { Heart, Loader2, Plus, ShoppingCart, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";
import {
  PanelDivider,
  PanelEmpty,
  PanelField,
  PanelFieldGrid,
  PanelList,
  PanelListRow,
  PanelSection,
  PanelSegment,
  PanelSoftBlock,
  PanelToggle,
} from "@/components/account/PanelUI";
import { FiscalConstanciaSection } from "@/components/account/panel/FiscalConstanciaSection";
import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import {
  deleteAddress,
  fetchAddresses,
  fetchPreferences,
  updatePreferences,
  upsertAddress,
} from "@/lib/account-service";
import { createClient } from "@/lib/supabase/client";
import type {
  AccountTab,
  ShippingAddress,
  UserPreferences,
} from "@/types/user-management";

const tabs: { id: AccountTab; es: string; en: string }[] = [
  { id: "details", es: "Detalles", en: "Details" },
  { id: "addresses", es: "Direcciones", en: "Addresses" },
  { id: "payment", es: "Métodos de pago", en: "Payment methods" },
  { id: "transactions", es: "Historial", en: "History" },
  { id: "preferences", es: "Preferencias", en: "Preferences" },
  { id: "wishlist", es: "Favoritos", en: "Wishlist" },
  { id: "analytics", es: "Análisis", en: "Analytics" },
];

export function AccountSection() {
  const { locale, setLocale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { user, profile, wishlist, refreshWishlist } = useAuth();
  const [tab, setTab] = useState<AccountTab>("details");
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    postal_code: "",
    city: "",
    street: "",
    exterior_number: "",
    interior_number: "",
    neighborhood: "",
    country: "México",
  });

  const load = useCallback(async () => {
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;
    try {
      const [addrs, preferences] = await Promise.all([
        fetchAddresses(supabase, user.id),
        fetchPreferences(supabase, user.id),
      ]);
      setAddresses(addrs);
      setPrefs(preferences);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    if (!user) return;
    void (async () => {
      const supabase = createClient();
      if (!supabase || cancelled) return;
      try {
        const [addrs, preferences] = await Promise.all([
          fetchAddresses(supabase, user.id),
          fetchPreferences(supabase, user.id),
        ]);
        if (cancelled) return;
        setAddresses(addrs);
        setPrefs(preferences);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  async function setAddressFlag(
    id: string,
    flag: "is_default" | "visible_in_cart" | "is_fiscal",
    value: boolean,
  ) {
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;
    const addr = addresses.find((a) => a.id === id);
    if (!addr) return;
    await upsertAddress(supabase, { ...addr, [flag]: value });
    await load();
  }

  async function onAddAddress(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;
    await upsertAddress(supabase, {
      user_id: user.id,
      ...form,
      interior_number: form.interior_number || null,
      is_default: addresses.length === 0,
      visible_in_cart: addresses.length === 0,
      is_fiscal: addresses.length === 0,
    });
    setAdding(false);
    setForm({
      full_name: "",
      postal_code: "",
      city: "",
      street: "",
      exterior_number: "",
      interior_number: "",
      neighborhood: "",
      country: "México",
    });
    await load();
  }

  async function patchPrefs(patch: Partial<UserPreferences>) {
    if (!user) return;
    const supabase = createClient();
    if (!supabase) return;
    const next = await updatePreferences(supabase, user.id, patch);
    setPrefs(next);
    if (patch.language) setLocale(patch.language);
  }

  return (
    <div className="space-y-5">
      <PanelSegment
        ariaLabel={L === "es" ? "Secciones de cuenta" : "Account sections"}
        value={tab}
        onChange={(id) => setTab(id as AccountTab)}
        options={tabs.map((t) => ({
          id: t.id,
          label: L === "es" ? t.es : t.en,
        }))}
      />

      {loading && (
        <div className="flex justify-center py-8 text-steel">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      )}

      {!loading && tab === "details" && profile && (
        <PanelSection
          title={L === "es" ? "Detalles de la cuenta" : "Account details"}
        >
          <PanelFieldGrid>
            <PanelField
              label={L === "es" ? "ID público" : "Public ID"}
              value={profile.public_client_id}
            />
            <PanelField label="Email" value={profile.email} />
            {profile.category === "personal" ? (
              <>
                <PanelField
                  label={L === "es" ? "Nombre" : "Name"}
                  value={`${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim()}
                />
                <PanelField
                  label={L === "es" ? "Teléfono" : "Phone"}
                  value={profile.phone}
                />
                <PanelField
                  label={L === "es" ? "Fecha de nacimiento" : "Birth date"}
                  value={profile.birth_date}
                />
                <PanelField label="RFC / Tax ID" value={profile.tax_id} />
                <PanelField
                  label={L === "es" ? "Régimen fiscal" : "Tax regime"}
                  value={profile.tax_regime}
                />
                <PanelField label="CFDI" value={profile.cfdi_use} />
              </>
            ) : (
              <>
                <PanelField
                  label={L === "es" ? "Empresa" : "Company"}
                  value={profile.company_name}
                />
                <PanelField label="RFC / Tax ID" value={profile.tax_id} />
                <PanelField
                  label={L === "es" ? "Régimen fiscal" : "Tax regime"}
                  value={profile.tax_regime}
                />
                <PanelField
                  label={L === "es" ? "Dirección fiscal" : "Fiscal address"}
                  value={profile.fiscal_address}
                />
                <PanelField label="CFDI" value={profile.cfdi_use} />
                <PanelField
                  label={L === "es" ? "Área de trabajo" : "Work area"}
                  value={profile.department}
                />
                <PanelField
                  label={L === "es" ? "Tel. corporativo" : "Corporate phone"}
                  value={profile.corporate_phone}
                />
              </>
            )}
          </PanelFieldGrid>
        </PanelSection>
      )}

      {!loading && tab === "details" && profile ? (
        <div className="mt-4">
          <FiscalConstanciaSection locale={L} />
        </div>
      ) : null}

      {!loading && tab === "addresses" && (
        <div className="space-y-4">
          {addresses.length === 0 && !adding ? (
            <PanelEmpty>
              {L === "es"
                ? "Aún no tienes direcciones guardadas."
                : "You have no saved addresses yet."}
            </PanelEmpty>
          ) : (
            <PanelList>
              {addresses.map((addr) => (
                <PanelListRow key={addr.id} className="flex-col gap-3">
                  <div className="flex w-full items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-accent-glow">
                        {profile?.public_client_id}
                      </p>
                      <p className="mt-1 font-semibold text-frost">
                        {addr.full_name}
                      </p>
                      <p className="text-sm text-steel">
                        {addr.street} {addr.exterior_number}
                        {addr.interior_number
                          ? ` Int. ${addr.interior_number}`
                          : ""}
                        {addr.neighborhood ? `, ${addr.neighborhood}` : ""}
                      </p>
                      <p className="text-sm text-steel">
                        {addr.city}, CP {addr.postal_code} · {addr.country}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="rounded-lg p-2 text-steel hover:bg-ember/10 hover:text-ember"
                      aria-label={
                        L === "es" ? "Eliminar dirección" : "Delete address"
                      }
                      onClick={async () => {
                        const supabase = createClient();
                        if (!supabase) return;
                        await deleteAddress(supabase, addr.id);
                        await load();
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="w-full space-y-1 border-t border-onSurface/10 pt-2">
                      <PanelToggle
                        label={
                          L === "es"
                            ? "Dirección predeterminada"
                            : "Default address"
                        }
                        checked={addr.is_default}
                        onChange={(v) =>
                          void setAddressFlag(addr.id, "is_default", v)
                        }
                      />
                      <PanelToggle
                        label={
                          L === "es"
                            ? "Dirección fiscal"
                            : "Fiscal address"
                        }
                        checked={Boolean(addr.is_fiscal)}
                        onChange={(v) =>
                          void setAddressFlag(addr.id, "is_fiscal", v)
                        }
                      />
                      <PanelToggle
                        label={
                          L === "es"
                            ? "Visible para el carrito de compras"
                            : "Visible in shopping cart"
                        }
                        checked={addr.visible_in_cart}
                        onChange={(v) =>
                          void setAddressFlag(addr.id, "visible_in_cart", v)
                        }
                      />
                    </div>
                </PanelListRow>
              ))}
            </PanelList>
          )}

          {adding ? (
            <PanelSoftBlock>
              <form onSubmit={onAddAddress} className="space-y-3">
                {(
                  [
                    ["full_name", L === "es" ? "Nombre completo" : "Full name"],
                    [
                      "postal_code",
                      L === "es" ? "Código postal" : "Postal code",
                    ],
                    ["city", L === "es" ? "Ciudad" : "City"],
                    ["street", L === "es" ? "Calle" : "Street"],
                    [
                      "exterior_number",
                      L === "es" ? "Núm. exterior" : "Exterior #",
                    ],
                    [
                      "interior_number",
                      L === "es" ? "Núm. interior" : "Interior #",
                    ],
                    [
                      "neighborhood",
                      L === "es" ? "Colonia" : "Neighborhood",
                    ],
                    ["country", L === "es" ? "País" : "Country"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className={accountLabelClass}>{label}</label>
                    <input
                      className={accountInputClass}
                      required={key !== "interior_number"}
                      value={form[key]}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, [key]: e.target.value }))
                      }
                    />
                  </div>
                ))}
                <div className="flex gap-2">
                  <button type="submit" className={accountBtnPrimaryClass}>
                    {L === "es" ? "Guardar" : "Save"}
                  </button>
                  <button
                    type="button"
                    className={accountBtnGhostClass}
                    onClick={() => setAdding(false)}
                  >
                    {L === "es" ? "Cancelar" : "Cancel"}
                  </button>
                </div>
              </form>
            </PanelSoftBlock>
          ) : (
            <button
              type="button"
              className={`${accountBtnGhostClass} w-full`}
              onClick={() => setAdding(true)}
            >
              <Plus className="h-4 w-4" />
              {L === "es" ? "Agregar dirección" : "Add address"}
            </button>
          )}
        </div>
      )}

      {!loading && tab === "payment" && (
        <PanelEmpty>
          {L === "es"
            ? "HTL está trabajando en métodos de implementación de pago para facilitar sus compras de manera segura y confiable."
            : "HTL is working on payment methods to make your purchases secure and reliable."}
        </PanelEmpty>
      )}

      {!loading && tab === "transactions" && (
        <PanelSection
          title={L === "es" ? "Historial de pedidos" : "Order history"}
        >
          <div className="space-y-3">
            <PanelSoftBlock>
              <p className="text-sm font-semibold text-frost">
                {L === "es" ? "Compras anteriores" : "Past purchases"}
              </p>
              <p className="text-sm leading-relaxed text-steel">
                {L === "es"
                  ? "Tu historial de compras estará activo a partir de tu primera compra concretada desde la tienda en línea."
                  : "Your purchase history will activate after your first completed online store order."}
              </p>
            </PanelSoftBlock>
            <PanelSoftBlock>
              <p className="text-sm font-semibold text-frost">
                {L === "es" ? "Productos devueltos" : "Returned products"}
              </p>
              <p className="text-sm leading-relaxed text-steel">
                {L === "es"
                  ? "Si detectas una anomalía en un producto, contacta a soporte HTL desde Contacto. El equipo te guiará en el proceso de devolución o reemplazo."
                  : "If you spot a product issue, contact HTL support via Contact. The team will guide you through return or replacement."}
              </p>
            </PanelSoftBlock>
            <PanelSoftBlock>
              <p className="text-sm font-semibold text-frost">
                {L === "es" ? "Seguimiento de pedidos" : "Order tracking"}
              </p>
              <p className="text-sm leading-relaxed text-steel">
                {L === "es"
                  ? "Cuando tengas pedidos en envío o en tránsito, aquí verás su estado y código de rastreo en tiempo real."
                  : "When you have shipments in transit, their status and tracking code will appear here in real time."}
              </p>
            </PanelSoftBlock>
          </div>
        </PanelSection>
      )}

      {!loading && tab === "preferences" && prefs && (
        <PanelSection
          title={L === "es" ? "Preferencias" : "Preferences"}
        >
          <div className="space-y-1">
            <div className="py-2.5">
              <p className={accountLabelClass}>
                {L === "es" ? "Idioma" : "Language"}
              </p>
              <div className="mt-2 flex gap-2">
                {(["es", "en"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={cx(
                      "rounded-lg border px-4 py-2 text-sm font-semibold transition",
                      prefs.language === lang
                        ? "border-accent/40 bg-accent/15 text-accent-glow"
                        : "border-onSurface/10 text-frost hover:bg-onSurface/[0.04]",
                    )}
                    onClick={() => void patchPrefs({ language: lang })}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <PanelDivider />

            <PanelToggle
              label={L === "es" ? "Ofertas de productos" : "Product offers"}
              checked={prefs.notify_product_offers}
              onChange={(v) => void patchPrefs({ notify_product_offers: v })}
            />
            <PanelToggle
              label={L === "es" ? "Descuentos globales" : "Global discounts"}
              checked={prefs.notify_global_discounts}
              onChange={(v) => void patchPrefs({ notify_global_discounts: v })}
            />
            <PanelToggle
              label={
                L === "es"
                  ? "Descuentos especiales individuales"
                  : "Individual special discounts"
              }
              checked={prefs.notify_special_discounts}
              onChange={(v) =>
                void patchPrefs({ notify_special_discounts: v })
              }
            />
            <PanelToggle
              label={
                L === "es"
                  ? "Productos nuevos en catálogo HTL"
                  : "New HTL catalog products"
              }
              checked={prefs.notify_new_products}
              onChange={(v) => void patchPrefs({ notify_new_products: v })}
            />
            <PanelToggle
              label={
                L === "es"
                  ? "Soluciones actualizadas / creadas"
                  : "Updated / new solutions"
              }
              checked={prefs.notify_solutions}
              onChange={(v) => void patchPrefs({ notify_solutions: v })}
            />

            <PanelDivider />

            <PanelToggle
              label="HTL Blog Global"
              checked={prefs.notify_blog_global}
              onChange={(v) =>
                void patchPrefs({
                  notify_blog_global: v,
                  ...(v
                    ? {}
                    : {
                        notify_blog_news: false,
                        notify_blog_reports: false,
                        notify_blog_certifies: false,
                        notify_blog_events: false,
                      }),
                })
              }
            />
            {prefs.notify_blog_global && (
              <div className="ml-2 space-y-0 border-l border-onSurface/10 pl-3">
                <PanelToggle
                  label="HTL News"
                  checked={prefs.notify_blog_news}
                  onChange={(v) => void patchPrefs({ notify_blog_news: v })}
                />
                <PanelToggle
                  label="HTL Reports"
                  checked={prefs.notify_blog_reports}
                  onChange={(v) =>
                    void patchPrefs({ notify_blog_reports: v })
                  }
                />
                <PanelToggle
                  label="HTL Certifies"
                  checked={prefs.notify_blog_certifies}
                  onChange={(v) =>
                    void patchPrefs({ notify_blog_certifies: v })
                  }
                />
                <PanelToggle
                  label="HTL Events"
                  checked={prefs.notify_blog_events}
                  onChange={(v) => void patchPrefs({ notify_blog_events: v })}
                />
              </div>
            )}

            <PanelDivider />

            <Link
              href="/cuenta/carrito"
              className="flex items-center justify-between gap-3 rounded-xl border border-onSurface/10 bg-onSurface/[0.02] px-3.5 py-3 transition hover:border-accent/35 hover:bg-accent/[0.06]"
            >
              <span>
                <span className="block text-sm font-semibold text-heading">
                  {L === "es" ? "Ir al carrito" : "Go to cart"}
                </span>
                <span className="mt-0.5 block text-xs text-steel">
                  {L === "es"
                    ? "Revisa productos y genera tu cotización"
                    : "Review products and request your quote"}
                </span>
              </span>
              <ShoppingCart className="h-4 w-4 shrink-0 text-accent-glow" />
            </Link>
          </div>
        </PanelSection>
      )}

      {!loading && tab === "wishlist" && (
        <div className="space-y-4">
          {wishlist.length === 0 ? (
            <PanelEmpty>
              {L === "es"
                ? "Aún no tienes productos favoritos. Marca el corazón en cualquier tarjeta del catálogo HTL o TME."
                : "No favorites yet. Tap the heart on any HTL or TME product card."}
            </PanelEmpty>
          ) : (
            <PanelList>
              {wishlist.map((item) => (
                <PanelListRow key={item.id}>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-accent-glow">
                    <Heart className="h-4 w-4 fill-current" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] uppercase text-steel">
                      {item.product_source} ·{" "}
                      {item.product_sku || item.product_id}
                    </p>
                    <p className="truncate text-sm font-semibold text-frost">
                      {item.product_name}
                    </p>
                    {item.product_url && (
                      <Link
                        href={item.product_url}
                        className="mt-1 inline-block text-xs font-semibold text-accent-glow"
                      >
                        {L === "es" ? "Ver producto" : "View product"}
                      </Link>
                    )}
                  </div>
                </PanelListRow>
              ))}
            </PanelList>
          )}
          {wishlist.length > 0 && (
            <button
              type="button"
              className={accountBtnGhostClass}
              onClick={() => void refreshWishlist()}
            >
              {L === "es" ? "Actualizar lista" : "Refresh list"}
            </button>
          )}
        </div>
      )}

      {!loading && tab === "analytics" && prefs && (
        <PanelSoftBlock>
          <p className="text-sm leading-relaxed text-steel">
            {L === "es"
              ? "Métricas de interacción (tiempo en página, navegación, carritos abandonados y clics) se registran solo con tu consentimiento."
              : "Interaction metrics (time on page, navigation, abandoned carts and clicks) are recorded only with your consent."}
          </p>
          <PanelToggle
            label={
              L === "es"
                ? "Consentimiento para recopilar métricas"
                : "Consent to collect metrics"
            }
            checked={prefs.analytics_consent}
            onChange={(v) => void patchPrefs({ analytics_consent: v })}
          />
          <PanelToggle
            label={
              L === "es"
                ? "Recomendaciones inteligentes (TME / catálogo local)"
                : "Smart recommendations (TME / local catalog)"
            }
            checked={prefs.smart_recommendations}
            onChange={(v) => void patchPrefs({ smart_recommendations: v })}
            description={
              L === "es"
                ? "Al activar recomendaciones, el sistema compara productos visualizados con alternativas de mejor precio o disponibilidad."
                : "When enabled, the system compares viewed products with better-priced or more available alternatives."
            }
          />
        </PanelSoftBlock>
      )}
    </div>
  );
}
