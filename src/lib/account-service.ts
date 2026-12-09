/**
 * Operaciones de cuenta contra Supabase (registro, perfil, preferencias, etc.).
 * El perfil y la dirección inicial se crean vía trigger `handle_new_user`
 * a partir de `raw_user_meta_data` (compatible con confirmación de email).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  Profile,
  RegisterInput,
  ShippingAddress,
  UserPreferences,
  WishlistItem,
} from "@/types/user-management";
import { getAuthCallbackUrl } from "@/lib/auth-urls";

function registerMetadata(input: RegisterInput): Record<string, string> {
  if (input.category === "personal") {
    return {
      category: "personal",
      email: input.email,
      phone: input.phone,
      first_name: input.firstName,
      last_name: input.lastName,
      birth_date: input.birthDate.replace(/\//g, "-"),
      tax_id: input.taxId,
      tax_regime: input.taxRegime,
      cfdi_use: input.cfdiUse,
      postal_code: input.postalCode,
      city: input.city,
      street: input.street,
      exterior_number: input.exteriorNumber,
      interior_number: input.interiorNumber ?? "",
      neighborhood: input.neighborhood,
      language: "es",
    };
  }
  return {
    category: "business",
    email: input.corporateEmail || input.email,
    phone: input.corporatePhone,
    company_name: input.companyName,
    /** Razón social = nombre de la empresa (unificado en el formulario). */
    legal_name: input.legalName || input.companyName,
    department: input.department,
    tax_id: input.taxId,
    tax_regime: input.taxRegime,
    fiscal_address: input.fiscalAddress,
    cfdi_use: input.cfdiUse,
    corporate_contact_id: input.corporateContactId,
    corporate_email: input.corporateEmail,
    corporate_phone: input.corporatePhone,
    corporate_ext: input.corporateExt ?? "",
    language: "es",
  };
}

export async function registerUser(
  supabase: SupabaseClient,
  input: RegisterInput,
) {
  const email =
    input.category === "business"
      ? input.corporateEmail
      : input.email;

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      emailRedirectTo: getAuthCallbackUrl(),
      data: registerMetadata(input),
      ...(input.captchaToken ? { captchaToken: input.captchaToken } : {}),
    },
  });

  if (authError) throw authError;
  if (!authData.user?.id) throw new Error("No se pudo crear el usuario.");
  return authData;
}

export async function fetchProfile(
  supabase: SupabaseClient,
  userId: string,
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function updateProfile(
  supabase: SupabaseClient,
  userId: string,
  patch: Partial<Profile>,
) {
  const { data, error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", userId)
    .select("*")
    .single();
  if (error) throw error;
  return data as Profile;
}

export async function fetchAddresses(
  supabase: SupabaseClient,
  userId: string,
): Promise<ShippingAddress[]> {
  const { data, error } = await supabase
    .from("shipping_addresses")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ShippingAddress[];
}

/** Misma prioridad que el carrito: visible_in_cart → is_default → primera. */
export function pickCartShippingAddress(
  addresses: ShippingAddress[],
): ShippingAddress | null {
  if (addresses.length === 0) return null;
  const cartVisible = addresses.filter((a) => a.visible_in_cart);
  const pool = cartVisible.length > 0 ? cartVisible : addresses;
  return pool.find((a) => a.is_default) ?? pool[0] ?? null;
}

export async function upsertAddress(
  supabase: SupabaseClient,
  address: Partial<ShippingAddress> & {
    user_id: string;
    full_name: string;
    postal_code: string;
    city: string;
    street: string;
    exterior_number: string;
  },
) {
  if (address.id) {
    const { data, error } = await supabase
      .from("shipping_addresses")
      .update(address)
      .eq("id", address.id)
      .select("*")
      .single();
    if (error) throw error;
    return data as ShippingAddress;
  }
  const { data, error } = await supabase
    .from("shipping_addresses")
    .insert(address)
    .select("*")
    .single();
  if (error) throw error;
  return data as ShippingAddress;
}

export async function deleteAddress(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from("shipping_addresses").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchPreferences(
  supabase: SupabaseClient,
  userId: string,
): Promise<UserPreferences | null> {
  const { data, error } = await supabase
    .from("user_preferences")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data as UserPreferences | null;
}

export async function updatePreferences(
  supabase: SupabaseClient,
  userId: string,
  patch: Partial<UserPreferences>,
) {
  const { data, error } = await supabase
    .from("user_preferences")
    .upsert({ user_id: userId, ...patch })
    .select("*")
    .single();
  if (error) throw error;
  return data as UserPreferences;
}

export async function fetchWishlist(
  supabase: SupabaseClient,
  userId: string,
): Promise<WishlistItem[]> {
  const { data, error } = await supabase
    .from("wishlist_items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as WishlistItem[];
}

export async function toggleWishlistItem(
  supabase: SupabaseClient,
  userId: string,
  item: Omit<WishlistItem, "id" | "user_id" | "created_at">,
) {
  const { data: existing } = await supabase
    .from("wishlist_items")
    .select("id")
    .eq("user_id", userId)
    .eq("product_source", item.product_source)
    .eq("product_id", item.product_id)
    .maybeSingle();

  if (existing?.id) {
    const { error } = await supabase
      .from("wishlist_items")
      .delete()
      .eq("id", existing.id);
    if (error) throw error;
    return { added: false as const };
  }

  const { error } = await supabase.from("wishlist_items").insert({
    user_id: userId,
    ...item,
  });
  if (error) throw error;
  return { added: true as const };
}

export async function fetchUnreadNotificationCount(
  supabase: SupabaseClient,
  userId: string,
) {
  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("read", false);
  if (error) throw error;
  return count ?? 0;
}
