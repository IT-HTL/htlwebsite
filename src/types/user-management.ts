/**
 * Tipos del sistema de gestión de usuarios/clientes HTL (Supabase).
 */

export type ClientCategory = "personal" | "business";
export type AccountStatus = "active" | "pending";
export type ProductSource = "htl" | "tme";
export type NotificationType =
  | "offer"
  | "discount"
  | "product"
  | "solution"
  | "blog"
  | "system"
  | "order";
export type OfferScope = "global" | "personal";
export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "in_transit"
  | "delivered"
  | "cancelled"
  | "returned";
export type BehaviorEventType =
  | "page_view"
  | "click"
  | "search"
  | "cart_abandon"
  | "product_view"
  | "wishlist_add";

export type Profile = {
  id: string;
  public_client_id: string | null;
  category: ClientCategory;
  email: string;
  phone: string | null;
  first_name: string | null;
  last_name: string | null;
  birth_date: string | null;
  company_name: string | null;
  legal_name: string | null;
  department: string | null;
  tax_id: string | null;
  tax_regime: string | null;
  fiscal_address: string | null;
  cfdi_use: string | null;
  corporate_contact_id: string | null;
  corporate_email: string | null;
  corporate_phone: string | null;
  corporate_ext: string | null;
  account_status: AccountStatus;
  avatar_url: string | null;
  onboarding_welcome_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type ShippingAddress = {
  id: string;
  user_id: string;
  label: string | null;
  full_name: string;
  postal_code: string;
  city: string;
  street: string;
  exterior_number: string;
  interior_number: string | null;
  neighborhood: string | null;
  country: string;
  is_default: boolean;
  visible_in_cart: boolean;
  is_fiscal: boolean;
  created_at: string;
  updated_at: string;
};

export type UserPreferences = {
  user_id: string;
  language: "es" | "en";
  notify_product_offers: boolean;
  notify_global_discounts: boolean;
  notify_special_discounts: boolean;
  notify_new_products: boolean;
  notify_solutions: boolean;
  notify_blog_global: boolean;
  notify_blog_news: boolean;
  notify_blog_reports: boolean;
  notify_blog_certifies: boolean;
  notify_blog_events: boolean;
  smart_recommendations: boolean;
  analytics_consent: boolean;
  theme_mode?: "dark" | "light";
  accent_mode?: "coral" | "neon";
  updated_at: string;
};

export type WishlistItem = {
  id: string;
  user_id: string;
  product_source: ProductSource;
  product_id: string;
  product_sku: string | null;
  product_name: string;
  product_brand: string | null;
  product_image: string | null;
  product_mpn: string | null;
  product_url: string | null;
  created_at: string;
};

export type Notification = {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string | null;
  read: boolean;
  created_at: string;
};

export type Offer = {
  id: string;
  title: string;
  description: string | null;
  discount_percent: number;
  scope: OfferScope;
  user_id: string | null;
  product_ref: string | null;
  expires_at: string | null;
  active: boolean;
  created_at: string;
};

export type DiscountCode = {
  id: string;
  code: string;
  description: string | null;
  discount_percent: number;
  expires_at: string | null;
  active: boolean;
  max_redemptions: number | null;
  created_at: string;
};

export type UserDiscountCode = {
  id: string;
  user_id: string;
  discount_code_id: string;
  redeemed_at: string;
  discount_codes?: DiscountCode | null;
};

export type UserSpecialDiscount = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  discount_percent: number;
  expires_at: string | null;
  active: boolean;
  activated_at?: string | null;
  created_at: string;
};

export type Order = {
  id: string;
  user_id: string;
  order_number: string | null;
  status: OrderStatus;
  total_amount: number | null;
  currency: string | null;
  tracking_code: string | null;
  tracking_url: string | null;
  created_at: string;
  updated_at: string;
};

export type PersonalRegisterInput = {
  category: "personal";
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  phone: string;
  taxId: string;
  taxRegime: string;
  cfdiUse: string;
  postalCode: string;
  city: string;
  street: string;
  exteriorNumber: string;
  interiorNumber?: string;
  neighborhood: string;
};

export type BusinessRegisterInput = {
  category: "business";
  email: string;
  password: string;
  companyName: string;
  legalName: string;
  department: string;
  taxId: string;
  taxRegime: string;
  fiscalAddress: string;
  cfdiUse: string;
  corporateContactId: string;
  corporateEmail: string;
  corporatePhone: string;
  corporateExt?: string;
};

export type RegisterInput = (PersonalRegisterInput | BusinessRegisterInput) & {
  /** Token Cloudflare Turnstile cuando Bot Protection está activo en Supabase. */
  captchaToken?: string;
};

export type ClientPanelSection =
  | "home"
  | "account"
  | "security"
  | "offers"
  | "discounts"
  | "notifications";

export type AccountTab =
  | "details"
  | "addresses"
  | "payment"
  | "transactions"
  | "preferences"
  | "wishlist"
  | "analytics";

export function displayName(profile: Profile | null): string {
  if (!profile) return "";
  if (profile.category === "business") {
    return (
      profile.company_name ||
      profile.legal_name ||
      profile.public_client_id ||
      profile.email
    );
  }
  const full = [profile.first_name, profile.last_name]
    .filter(Boolean)
    .join(" ")
    .trim();
  return full || profile.public_client_id || profile.email;
}

/** Perfil HTL listo tras OAuth o registro email (datos B2C/B2B mínimos). */
export function isProfileComplete(profile: Profile | null): boolean {
  if (!profile) return false;
  if (profile.category === "business") {
    return Boolean(
      profile.company_name?.trim() &&
        profile.tax_id?.trim() &&
        profile.tax_regime?.trim() &&
        profile.cfdi_use?.trim() &&
        profile.corporate_email?.trim() &&
        (profile.corporate_phone?.trim() || profile.phone?.trim()),
    );
  }
  return Boolean(
    profile.first_name?.trim() &&
      profile.last_name?.trim() &&
      profile.phone?.trim() &&
      profile.birth_date &&
      profile.tax_id?.trim() &&
      profile.tax_regime?.trim() &&
      profile.cfdi_use?.trim(),
  );
}

