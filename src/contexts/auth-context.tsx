/**
 * Auth de clientes HTL (Supabase Auth) + perfil y panel.
 * Independiente del admin del blog (`BLOG_API_SECRET`).
 *
 * Sesión vía cookies PKCE (@supabase/ssr). No se guardan tokens en localStorage.
 */

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";

import {
  fetchProfile,
  fetchUnreadNotificationCount,
  fetchWishlist,
  registerUser,
} from "@/lib/account-service";
import {
  authIdleLeaveCopy,
  authStaffExpiredLeaveCopy,
} from "@/lib/auth-transition-copy";
import { getAuthCallbackUrl } from "@/lib/auth-urls";
import {
  getStaffRole,
  isAdminUser,
  isStaffUser,
  type StaffRole,
} from "@/lib/staff-role";
import {
  clearConsoleUnlock,
  clearLastActivity,
  idleLimitMs,
  isStaffAbsoluteExpired,
  readLastActivity,
  SESSION_IDLE_CHECK_MS,
  writeLastActivity,
} from "@/lib/staff-session-policy";
import { createClient, isSupabaseBrowserReady } from "@/lib/supabase/client";
import type {
  ClientPanelSection,
  Profile,
  RegisterInput,
  WishlistItem,
} from "@/types/user-management";
import { displayName, isProfileComplete } from "@/types/user-management";

const AUTH_ENTER_FLAG = "htl_auth_enter_pending";
const DEFAULT_TRANSITION_MS = 1200;

export type SignInResult = { mfaRequired: boolean };

export type AuthTransitionState = {
  mode: "enter" | "leave";
  message: string;
  submessage: string;
};

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  displayLabel: string;
  unreadCount: number;
  wishlist: WishlistItem[];
  wishlistIds: Set<string>;
  panelOpen: boolean;
  panelSection: ClientPanelSection;
  authTransition: AuthTransitionState | null;
  /** Rol staff desde JWT app_metadata (`ops` | `admin`), o null. */
  staffRole: StaffRole | null;
  isStaff: boolean;
  isAdmin: boolean;
  setPanelOpen: (open: boolean) => void;
  openPanel: (section?: ClientPanelSection) => void;
  setPanelSection: (section: ClientPanelSection) => void;
  refreshProfile: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  refreshWishlist: () => Promise<void>;
  signIn: (
    email: string,
    password: string,
    captchaToken?: string,
  ) => Promise<SignInResult>;
  verifyMfa: (code: string, opts?: { notifySignIn?: boolean }) => Promise<void>;
  signUp: (input: RegisterInput) => Promise<void>;
  /** local = este dispositivo; global = todas las sesiones / dispositivos */
  signOut: (scope?: "local" | "global") => Promise<void>;
  signInWithOAuth: (
    provider: "google" | "azure",
    opts?: { announceEnter?: boolean },
  ) => Promise<void>;
  notifyPasswordChanged: () => void;
  isInWishlist: (source: string, productId: string) => boolean;
  beginAuthEnter: (opts?: {
    message?: string;
    submessage?: string;
    minMs?: number;
  }) => void;
  beginAuthLeave: (opts?: {
    message?: string;
    submessage?: string;
    minMs?: number;
  }) => void;
  /** Espera el mínimo de la transición y cierra el overlay. */
  endAuthTransition: () => Promise<void>;
  /** Cierra el overlay al instante (errores). */
  cancelAuthTransition: () => void;
};

/** Marca que al volver del OAuth debe mostrarse la animación de entrada. */
export function markAuthEnterPending() {
  try {
    sessionStorage.setItem(AUTH_ENTER_FLAG, "1");
  } catch {
    /* private mode */
  }
}

export function clearAuthEnterPending() {
  try {
    sessionStorage.removeItem(AUTH_ENTER_FLAG);
  } catch {
    /* private mode */
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

function wishlistKey(source: string, productId: string) {
  return `${source}:${productId}`;
}

function notifySecurity(type: "password_changed" | "new_sign_in") {
  void fetch("/api/account/security-notify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      type,
      userAgent:
        typeof navigator !== "undefined" ? navigator.userAgent : undefined,
    }),
  }).catch(() => undefined);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isSupabaseBrowserReady();
  const [loading, setLoading] = useState(configured);
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelSection, setPanelSection] =
    useState<ClientPanelSection>("home");
  const lastActivityRef = useRef(Date.now());
  const [authTransition, setAuthTransition] =
    useState<AuthTransitionState | null>(null);
  const transitionStartedAt = useRef(0);
  const transitionMinMs = useRef(DEFAULT_TRANSITION_MS);
  const authTransitionActiveRef = useRef(false);
  const oauthEnterPendingRef = useRef(false);

  const setBodyLocked = useCallback((locked: boolean) => {
    if (typeof document === "undefined") return;
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, []);

  const beginAuthEnter = useCallback(
    (opts?: { message?: string; submessage?: string; minMs?: number }) => {
      transitionStartedAt.current = Date.now();
      transitionMinMs.current = opts?.minMs ?? DEFAULT_TRANSITION_MS;
      authTransitionActiveRef.current = true;
      setAuthTransition({
        mode: "enter",
        message: opts?.message ?? "Iniciando sesión",
        submessage:
          opts?.submessage ?? "Preparando tu panel de cliente HTL…",
      });
      setBodyLocked(true);
    },
    [setBodyLocked],
  );

  const beginAuthLeave = useCallback(
    (opts?: { message?: string; submessage?: string; minMs?: number }) => {
      transitionStartedAt.current = Date.now();
      transitionMinMs.current = opts?.minMs ?? DEFAULT_TRANSITION_MS;
      authTransitionActiveRef.current = true;
      setAuthTransition({
        mode: "leave",
        message: opts?.message ?? "Cerrando sesión",
        submessage:
          opts?.submessage ?? "Hasta pronto. Cerrando de forma segura…",
      });
      setBodyLocked(true);
    },
    [setBodyLocked],
  );

  const cancelAuthTransition = useCallback(() => {
    authTransitionActiveRef.current = false;
    setAuthTransition(null);
    transitionStartedAt.current = 0;
    setBodyLocked(false);
  }, [setBodyLocked]);

  const endAuthTransition = useCallback(async () => {
    const elapsed = Date.now() - transitionStartedAt.current;
    const wait = Math.max(0, transitionMinMs.current - elapsed);
    if (wait > 0) {
      await new Promise((resolve) => setTimeout(resolve, wait));
    }
    authTransitionActiveRef.current = false;
    setAuthTransition(null);
    transitionStartedAt.current = 0;
    setBodyLocked(false);
  }, [setBodyLocked]);

  const userId = user?.id;

  const refreshProfile = useCallback(async () => {
    const supabase = createClient();
    if (!supabase || !userId) {
      setProfile(null);
      return;
    }
    try {
      const p = await fetchProfile(supabase, userId);
      setProfile(p);
    } catch {
      setProfile(null);
    }
  }, [userId]);

  const refreshNotifications = useCallback(async () => {
    const supabase = createClient();
    if (!supabase || !userId) {
      setUnreadCount(0);
      return;
    }
    try {
      const count = await fetchUnreadNotificationCount(supabase, userId);
      setUnreadCount(count);
    } catch {
      setUnreadCount(0);
    }
  }, [userId]);

  const refreshWishlist = useCallback(async () => {
    const supabase = createClient();
    if (!supabase || !userId) {
      setWishlist([]);
      return;
    }
    try {
      const items = await fetchWishlist(supabase, userId);
      setWishlist(items);
    } catch {
      setWishlist([]);
    }
  }, [userId]);

  const signOut = useCallback(async (scope: "local" | "global" = "local") => {
    const supabase = createClient();
    clearLastActivity();
    clearConsoleUnlock();
    if (!supabase) return;
    await supabase.auth.signOut({ scope });
    setPanelOpen(false);
  }, []);

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    if (!supabase) return;

    let mounted = true;

    async function hydrateUser(nextUser: User | null) {
      if (!mounted) return;
      setUser(nextUser);
      setLoading(false);
      if (!nextUser) {
        setProfile(null);
        setUnreadCount(0);
        setWishlist([]);
        return;
      }
      try {
        const [p, count, items] = await Promise.all([
          fetchProfile(supabase!, nextUser.id),
          fetchUnreadNotificationCount(supabase!, nextUser.id),
          fetchWishlist(supabase!, nextUser.id),
        ]);
        if (!mounted) return;
        setProfile(p);
        setUnreadCount(count);
        setWishlist(items);

        if (
          nextUser.email_confirmed_at &&
          isProfileComplete(p) &&
          !p?.onboarding_welcome_at
        ) {
          void fetch("/api/account/welcome", { method: "POST" })
            .then(async (res) => {
              if (!res.ok || !mounted) return;
              const count2 = await fetchUnreadNotificationCount(
                supabase!,
                nextUser.id,
              );
              if (mounted) setUnreadCount(count2);
            })
            .catch(() => undefined);
        }
      } catch {
        if (!mounted) return;
        setProfile(null);
        setUnreadCount(0);
        setWishlist([]);
      }
    }

    // Una sola fuente de verdad: onAuthStateChange (incluye INITIAL_SESSION).
    // No hidratar en getSession + listener (doble fetch) ni en TOKEN_REFRESHED.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, next) => {
      if (!mounted) return;
      setSession(next);

      if (event === "SIGNED_IN" && next?.user) {
        writeLastActivity(next.user.id, Date.now());
        // Bootstrap staff HTL: promover si aplica y renovar JWT.
        void fetch("/api/account/ensure-bootstrap-staff", { method: "POST" })
          .then(async (res) => {
            if (!res.ok || !mounted) return;
            const body = (await res.json().catch(() => null)) as {
              promoted?: boolean;
            } | null;
            if (!body?.promoted) return;
            const { data } = await supabase.auth.refreshSession();
            if (mounted && data.user) setUser(data.user);
          })
          .catch(() => undefined);
      }
      if (event === "SIGNED_OUT") {
        clearLastActivity();
        clearConsoleUnlock();
      }

      if (event === "TOKEN_REFRESHED") {
        // JWT renovado; actualizar user por si cambió app_metadata (staff).
        if (next?.user) setUser(next.user);
        return;
      }

      void hydrateUser(next?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  // Idle + tope absoluto (staff). lastActivity persiste en localStorage
  // para que cerrar el navegador no “reinicie” el reloj.
  useEffect(() => {
    if (!user) return;

    const staff = isStaffUser(user);
    const idleMs = idleLimitMs(staff);
    const lang =
      typeof document !== "undefined" && document.documentElement.lang === "en"
        ? "en"
        : "es";

    const expire = (copy: ReturnType<typeof authIdleLeaveCopy>) => {
      beginAuthLeave(copy);
      void signOut("local").then(() => endAuthTransition());
    };

    const persisted = readLastActivity(user.id);
    if (persisted != null && Date.now() - persisted >= idleMs) {
      expire(authIdleLeaveCopy(lang));
      return;
    }
    if (staff && isStaffAbsoluteExpired(user.last_sign_in_at)) {
      expire(authStaffExpiredLeaveCopy(lang));
      return;
    }

    let lastWrite = 0;
    const bump = () => {
      const now = Date.now();
      lastActivityRef.current = now;
      if (now - lastWrite >= 5_000) {
        lastWrite = now;
        writeLastActivity(user.id, now);
      }
    };
    const events: Array<keyof WindowEventMap> = [
      "pointerdown",
      "keydown",
      "scroll",
      "touchstart",
    ];
    events.forEach((ev) =>
      window.addEventListener(ev, bump, { passive: true }),
    );
    bump();

    const timer = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current >= idleMs) {
        expire(authIdleLeaveCopy(lang));
        return;
      }
      if (staff && isStaffAbsoluteExpired(user.last_sign_in_at)) {
        expire(authStaffExpiredLeaveCopy(lang));
      }
    }, SESSION_IDLE_CHECK_MS);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, bump));
      window.clearInterval(timer);
    };
  }, [user, signOut, beginAuthLeave, endAuthTransition]);

  // Retorno de OAuth: mostrar loader al hidratar la sesión
  useEffect(() => {
    try {
      if (sessionStorage.getItem(AUTH_ENTER_FLAG) !== "1") return;
      sessionStorage.removeItem(AUTH_ENTER_FLAG);
    } catch {
      return;
    }
    const lang =
      typeof document !== "undefined" && document.documentElement.lang === "en"
        ? "en"
        : "es";
    beginAuthEnter(
      lang === "es"
        ? {
            message: "Iniciando sesión",
            submessage: "Completando el acceso con Google/Outlook…",
          }
        : {
            message: "Signing in",
            submessage: "Finishing Google/Outlook sign-in…",
          },
    );
    oauthEnterPendingRef.current = true;
  }, [beginAuthEnter]);

  useEffect(() => {
    if (!oauthEnterPendingRef.current || loading) return;
    oauthEnterPendingRef.current = false;
    if (!user) {
      cancelAuthTransition();
      return;
    }
    void endAuthTransition();
  }, [loading, user, cancelAuthTransition, endAuthTransition]);

  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPanelOpen(false);
    };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      if (!authTransitionActiveRef.current) {
        document.documentElement.style.overflow = "";
      }
      window.removeEventListener("keydown", onKey);
    };
  }, [panelOpen]);

  const openPanel = useCallback((section: ClientPanelSection = "home") => {
    setPanelSection(section);
    setPanelOpen(true);
  }, []);

  const signIn = useCallback(
    async (
      email: string,
      password: string,
      captchaToken?: string,
    ): Promise<SignInResult> => {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase no configurado");
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
        ...(captchaToken ? { options: { captchaToken } } : {}),
      });
      if (error) throw error;

      const { data: aal, error: aalError } =
        await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aalError) throw aalError;

      if (aal.currentLevel === "aal1" && aal.nextLevel === "aal2") {
        return { mfaRequired: true };
      }

      notifySecurity("new_sign_in");
      return { mfaRequired: false };
    },
    [],
  );

  const verifyMfa = useCallback(
    async (code: string, opts?: { notifySignIn?: boolean }) => {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase no configurado");
      const { data: factors, error: listError } =
        await supabase.auth.mfa.listFactors();
      if (listError) throw listError;
      const totp = factors.totp.find((f) => f.status === "verified");
      if (!totp) throw new Error("No hay factor MFA activo.");

      const challenge = await supabase.auth.mfa.challenge({ factorId: totp.id });
      if (challenge.error) throw challenge.error;

      const verified = await supabase.auth.mfa.verify({
        factorId: totp.id,
        challengeId: challenge.data.id,
        code: code.trim(),
      });
      if (verified.error) throw verified.error;

      if (opts?.notifySignIn !== false) {
        notifySecurity("new_sign_in");
      }
    },
    [],
  );

  const signUp = useCallback(async (input: RegisterInput) => {
    const supabase = createClient();
    if (!supabase) throw new Error("Supabase no configurado");
    await registerUser(supabase, input);
  }, []);

  const signInWithOAuth = useCallback(
    async (
      provider: "google" | "azure",
      opts?: { announceEnter?: boolean },
    ) => {
      const supabase = createClient();
      if (!supabase) throw new Error("Supabase no configurado");
      const announce = opts?.announceEnter !== false;
      if (announce) {
        markAuthEnterPending();
      }
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: getAuthCallbackUrl(),
          scopes: provider === "azure" ? "email openid profile" : undefined,
        },
      });
      if (error) {
        if (announce) clearAuthEnterPending();
        throw error;
      }
    },
    [],
  );

  const notifyPasswordChanged = useCallback(() => {
    notifySecurity("password_changed");
  }, []);

  const wishlistIds = useMemo(() => {
    return new Set(
      wishlist.map((w) => wishlistKey(w.product_source, w.product_id)),
    );
  }, [wishlist]);

  const isInWishlist = useCallback(
    (source: string, productId: string) =>
      wishlistIds.has(wishlistKey(source, productId)),
    [wishlistIds],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      loading,
      session,
      user,
      profile,
      displayLabel: displayName(profile) || user?.email || "",
      unreadCount,
      wishlist,
      wishlistIds,
      panelOpen,
      panelSection,
      authTransition,
      staffRole: getStaffRole(user),
      isStaff: isStaffUser(user),
      isAdmin: isAdminUser(user),
      setPanelOpen,
      openPanel,
      setPanelSection,
      refreshProfile,
      refreshNotifications,
      refreshWishlist,
      signIn,
      verifyMfa,
      signUp,
      signOut,
      signInWithOAuth,
      notifyPasswordChanged,
      isInWishlist,
      beginAuthEnter,
      beginAuthLeave,
      endAuthTransition,
      cancelAuthTransition,
    }),
    [
      configured,
      loading,
      session,
      user,
      profile,
      unreadCount,
      wishlist,
      wishlistIds,
      panelOpen,
      panelSection,
      authTransition,
      openPanel,
      refreshProfile,
      refreshNotifications,
      refreshWishlist,
      signIn,
      verifyMfa,
      signUp,
      signOut,
      signInWithOAuth,
      notifyPasswordChanged,
      isInWishlist,
      beginAuthEnter,
      beginAuthLeave,
      endAuthTransition,
      cancelAuthTransition,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
