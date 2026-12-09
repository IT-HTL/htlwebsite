/**
 * Gestión de roles staff (Auth app_metadata) — solo vía service role en servidor.
 */

import { createClient, type User } from "@supabase/supabase-js";

import type { StaffRole } from "@/lib/staff-role";

export type StaffUserRow = {
  id: string;
  email: string;
  label: string;
  role: StaffRole | null;
  createdAt: string;
};

export type StaffMemberRow = StaffUserRow & {
  lastSignInAt: string | null;
};

function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function profileLabel(row: {
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  company_name: string | null;
  public_client_id: string | null;
}): string {
  const name = [row.first_name, row.last_name].filter(Boolean).join(" ").trim();
  return (
    name ||
    row.company_name ||
    row.public_client_id ||
    row.email ||
    "—"
  );
}

function readRole(user: User | null): StaffRole | null {
  const raw = user?.app_metadata?.role;
  if (raw === "ops" || raw === "admin") return raw;
  return null;
}

/** Busca usuarios por email (perfiles) y enriquece con rol Auth. */
export async function searchStaffUserCandidates(
  query: string,
): Promise<StaffUserRow[]> {
  const admin = createServiceClient();
  if (!admin) return [];

  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];

  const { data: profiles, error } = await admin
    .from("profiles")
    .select(
      "id, email, first_name, last_name, company_name, public_client_id, created_at",
    )
    .ilike("email", `%${q.replace(/[%_\\]/g, "")}%`)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error || !profiles?.length) return [];

  const rows: StaffUserRow[] = [];
  for (const p of profiles) {
    const { data: authData, error: authErr } =
      await admin.auth.admin.getUserById(p.id);
    if (authErr || !authData.user) continue;
    rows.push({
      id: p.id,
      email: p.email ?? authData.user.email ?? "",
      label: profileLabel(p),
      role: readRole(authData.user),
      createdAt: p.created_at ?? authData.user.created_at,
    });
  }
  return rows;
}

/** Lista todos los usuarios con rol staff (ops/admin). */
export async function listStaffMembers(): Promise<StaffMemberRow[]> {
  const admin = createServiceClient();
  if (!admin) return [];

  const members: StaffMemberRow[] = [];

  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (error || !data?.users?.length) break;

    for (const user of data.users) {
      const role = readRole(user);
      if (!role) continue;

      const { data: profile } = await admin
        .from("profiles")
        .select(
          "email, first_name, last_name, company_name, public_client_id, created_at",
        )
        .eq("id", user.id)
        .maybeSingle();

      members.push({
        id: user.id,
        email: user.email ?? profile?.email ?? "",
        label: profile
          ? profileLabel(profile)
          : user.email ?? user.id.slice(0, 8),
        role,
        createdAt: profile?.created_at ?? user.created_at,
        lastSignInAt: user.last_sign_in_at ?? null,
      });
    }

    if (data.users.length < 100) break;
  }

  return members.sort((a, b) => {
    if (a.role === b.role) {
      return a.email.localeCompare(b.email);
    }
    return a.role === "admin" ? -1 : 1;
  });
}

export async function countStaffAdmins(): Promise<number> {
  const admin = createServiceClient();
  if (!admin) return 0;

  let total = 0;
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (error || !data?.users?.length) break;
    for (const user of data.users) {
      if (user.app_metadata?.role === "admin") total += 1;
    }
    if (data.users.length < 100) break;
  }
  return total;
}

export async function getStaffUserAuth(
  targetUserId: string,
): Promise<{ user: User | null; error: string | null }> {
  const admin = createServiceClient();
  if (!admin) return { user: null, error: "service_not_configured" };
  const { data, error } = await admin.auth.admin.getUserById(targetUserId);
  if (error || !data.user) return { user: null, error: "user_not_found" };
  return { user: data.user, error: null };
}

export async function setStaffUserRole(
  targetUserId: string,
  role: StaffRole | null,
): Promise<{
  ok: true;
  previousRole: StaffRole | null;
  email: string | null;
} | { ok: false; error: string }> {
  const admin = createServiceClient();
  if (!admin) return { ok: false, error: "service_not_configured" };

  const { data: current, error: getErr } =
    await admin.auth.admin.getUserById(targetUserId);
  if (getErr || !current.user) {
    return { ok: false, error: "user_not_found" };
  }

  const previousRole = readRole(current.user);
  const nextMeta = { ...(current.user.app_metadata ?? {}) };

  if (role) {
    nextMeta.role = role;
  } else {
    delete nextMeta.role;
  }

  const { error: updateErr } = await admin.auth.admin.updateUserById(
    targetUserId,
    { app_metadata: nextMeta },
  );
  if (updateErr) {
    return { ok: false, error: updateErr.message };
  }

  return {
    ok: true,
    previousRole,
    email: current.user.email ?? null,
  };
}
