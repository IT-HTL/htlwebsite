/**
 * Política de sesión: clientes holgados, staff estricto.
 *
 * Staff: 30 min idle, 8 h tope absoluto, MFA al entrar a la consola
 * y cada 4 h si ya está dentro. Clientes: 8 h idle, sin tope extra.
 */

export const CUSTOMER_IDLE_MS = 8 * 60 * 60 * 1000;
export const STAFF_IDLE_MS = 30 * 60 * 1000;
export const STAFF_ABSOLUTE_MS = 8 * 60 * 60 * 1000;
export const STAFF_CONSOLE_MFA_MS = 4 * 60 * 60 * 1000;
/** Evita pedir el mismo TOTP dos veces justo después del login. */
export const STAFF_CONSOLE_MFA_GRACE_MS = 2 * 60 * 1000;
export const SESSION_IDLE_CHECK_MS = 60 * 1000;

export const LAST_ACTIVITY_STORAGE_KEY = "htl_auth_last_activity";
export const CONSOLE_UNLOCK_STORAGE_KEY = "htl_staff_console_mfa_at";
export const STAFF_SEEN_COOKIE = "htl_staff_seen";

export type AmrLike =
  | { method?: string; timestamp?: number }
  | string;

export function isStaffAbsoluteExpired(
  lastSignInAt: string | null | undefined,
): boolean {
  if (!lastSignInAt) return true;
  const at = Date.parse(lastSignInAt);
  if (!Number.isFinite(at)) return true;
  return Date.now() - at >= STAFF_ABSOLUTE_MS;
}

export function idleLimitMs(isStaff: boolean): number {
  return isStaff ? STAFF_IDLE_MS : CUSTOMER_IDLE_MS;
}

function isMfaMethod(method: string): boolean {
  return (
    method === "totp" ||
    method === "mfa/totp" ||
    method === "mfa/phone" ||
    method === "mfa/webauthn"
  );
}

/** Último MFA en ms epoch, o null si el JWT no trae timestamps. */
export function latestMfaTimestampMs(
  methods: AmrLike[] | null | undefined,
): number | null {
  if (!methods?.length) return null;
  let maxSec = 0;
  for (const entry of methods) {
    if (typeof entry === "string") continue;
    const method = entry.method ?? "";
    const ts = entry.timestamp;
    if (!isMfaMethod(method) || typeof ts !== "number" || !Number.isFinite(ts)) {
      continue;
    }
    if (ts > maxSec) maxSec = ts;
  }
  return maxSec > 0 ? maxSec * 1000 : null;
}

export function isStaffMfaFresh(
  methods: AmrLike[] | null | undefined,
  maxAgeMs: number,
): boolean {
  const at = latestMfaTimestampMs(methods);
  if (at == null) return false;
  return Date.now() - at < maxAgeMs;
}

export function readLastActivity(userId: string): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_ACTIVITY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { userId?: string; at?: number };
    if (parsed.userId !== userId || typeof parsed.at !== "number") return null;
    if (!Number.isFinite(parsed.at)) return null;
    return parsed.at;
  } catch {
    return null;
  }
}

export function writeLastActivity(userId: string, at: number): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      LAST_ACTIVITY_STORAGE_KEY,
      JSON.stringify({ userId, at }),
    );
  } catch {
    /* private mode */
  }
}

export function clearLastActivity(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LAST_ACTIVITY_STORAGE_KEY);
  } catch {
    /* private mode */
  }
}

export function readConsoleUnlockAt(): number | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CONSOLE_UNLOCK_STORAGE_KEY);
    if (!raw) return null;
    const at = Number(raw);
    return Number.isFinite(at) ? at : null;
  } catch {
    return null;
  }
}

export function markConsoleUnlocked(at = Date.now()): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(CONSOLE_UNLOCK_STORAGE_KEY, String(at));
  } catch {
    /* private mode */
  }
}

export function clearConsoleUnlock(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(CONSOLE_UNLOCK_STORAGE_KEY);
  } catch {
    /* private mode */
  }
}

export function isConsoleUnlockValid(now = Date.now()): boolean {
  const at = readConsoleUnlockAt();
  if (at == null) return false;
  return now - at < STAFF_CONSOLE_MFA_MS;
}
