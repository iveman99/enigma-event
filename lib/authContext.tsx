"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { EventRegistration } from "./registration";
import type { ProfileInput } from "./auth/validation";
import {
  clearAuthUiCache,
  isSessionCheckFresh,
  readAuthUiCache,
  writeAuthUiCache,
} from "./auth-ui-cache";
import { clearAllFormDrafts } from "./form-draft-cache";

export interface OperativeUser {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  college: string;
  department: string;
  course: string;
  year: string;
  prn: string;
  provider: "google" | "github" | "manual";
  emailVerified: boolean;
  phoneVerified: boolean;
  isProfileComplete: boolean;
  hasIdCard: boolean;
  isRegistrationReady: boolean;
  signedInAt: string;
}

export type AuthModalStep = "choice" | "profile" | "portfolio" | "edit" | "success";
export interface AuthResult { success: boolean; error?: string; retryAfter?: number }
export type OtpRequest =
  | { mode: "signup"; email: string; firstName: string; lastName: string; phone: string }
  | { mode: "signin"; email: string };

interface AuthContextType {
  user: OperativeUser | null;
  myRegistrations: EventRegistration[];
  terminalAccess: boolean;
  registrationsError: string | null;
  isLoading: boolean;
  configured: boolean | null;
  authError: string | null;
  showAuthModal: boolean;
  setShowAuthModal: (show: boolean) => void;
  onboardingStep: AuthModalStep;
  setOnboardingStep: (step: AuthModalStep) => void;
  requestEmailOtp: (input: OtpRequest) => Promise<AuthResult>;
  verifyEmailOtp: (email: string, token: string) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signInWithGithub: () => Promise<AuthResult>;
  completeOnboarding: (data: ProfileInput) => Promise<AuthResult>;
  updateProfile: (data: ProfileInput) => Promise<AuthResult>;
  signOut: () => Promise<AuthResult>;
  refreshMyRegistrations: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  openProfile: (mode?: AuthModalStep) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function authRequest(path: string, body?: unknown) {
  const response = await fetch(path, {
    method: body === undefined ? "GET" : "POST",
    credentials: "same-origin",
    cache: "no-store",
    ...(body === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Please try again shortly.");
  return data;
}

function message(error: unknown) {
  return error instanceof Error ? error.message : "We couldn't connect. Please try again.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const existing = useContext(AuthContext);
  if (existing) return <>{children}</>;
  return <AuthProviderRoot>{children}</AuthProviderRoot>;
}

function AuthProviderRoot({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<OperativeUser | null>(null);
  const [myRegistrations, setMyRegistrations] = useState<EventRegistration[]>([]);
  const [terminalAccess, setTerminalAccess] = useState(false);
  const [registrationsError, setRegistrationsError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<AuthModalStep>("choice");

  const generation = useRef(0);
  const lastSessionCheckRef = useRef(0);
  const lastRegistrationsCheckRef = useRef(0);
  const terminalCheckedUserRef = useRef<string | null>(null);
  const inFlightSessionRef = useRef<Promise<OperativeUser | null> | null>(null);

  const userRef = useRef<OperativeUser | null>(null);
  const registrationsRef = useRef<EventRegistration[]>([]);
  const terminalAccessRef = useRef(false);

  const syncCache = useCallback((next: {
    user?: OperativeUser | null;
    registrations?: EventRegistration[];
    terminalAccess?: boolean;
    checkedAt?: number;
  }) => {
    const resolvedUser = next.user !== undefined ? next.user : userRef.current;
    const resolvedRegs = next.registrations !== undefined ? next.registrations : registrationsRef.current;
    const resolvedTerminal = next.terminalAccess !== undefined ? next.terminalAccess : terminalAccessRef.current;

    userRef.current = resolvedUser;
    registrationsRef.current = resolvedRegs;
    terminalAccessRef.current = resolvedTerminal;

    if (!resolvedUser) {
      clearAuthUiCache();
      return;
    }

    const checkedAt = next.checkedAt ?? (lastSessionCheckRef.current || Date.now());
    lastSessionCheckRef.current = checkedAt;
    writeAuthUiCache({
      user: resolvedUser,
      registrations: resolvedRegs,
      terminalAccess: resolvedTerminal,
      checkedAt,
    });
  }, []);

  const fetchTerminalAccessForUser = useCallback(
    async (uid: string, currentGen: number) => {
      if (terminalCheckedUserRef.current === uid) return;
      terminalCheckedUserRef.current = uid;
      try {
        const res = await fetch("/api/organiser/access", { cache: "no-store", credentials: "same-origin" });
        const data = await res.json();
        if (currentGen !== generation.current || userRef.current?.id !== uid) return;
        const allowed = data.allowed === true;
        setTerminalAccess(allowed);
        syncCache({ terminalAccess: allowed });
      } catch {
        if (currentGen !== generation.current || userRef.current?.id !== uid) return;
        setTerminalAccess(false);
        syncCache({ terminalAccess: false });
      }
    },
    [syncCache]
  );

  const refreshSession = useCallback(
    async (options?: { force?: boolean; silent?: boolean }): Promise<OperativeUser | null> => {
      const force = options?.force ?? false;
      const silent = options?.silent ?? false;

      if (!force && userRef.current && isSessionCheckFresh(lastSessionCheckRef.current)) {
        return userRef.current;
      }

      if (inFlightSessionRef.current) {
        return inFlightSessionRef.current;
      }

      const current = generation.current;
      if (!silent && !userRef.current) {
        setIsLoading(true);
      }

      const task = (async (): Promise<OperativeUser | null> => {
        try {
          const data = await authRequest("/api/auth/session");
          if (current !== generation.current) return null;
          const now = Date.now();
          setConfigured(data.configured);
          setAuthError(null);

          if (data.authenticated && data.user) {
            const nextUser = data.user as OperativeUser;
            const sameUser = userRef.current?.id === nextUser.id;
            setUser(nextUser);
            syncCache({
              user: nextUser,
              registrations: sameUser ? registrationsRef.current : [],
              terminalAccess: sameUser ? terminalAccessRef.current : false,
              checkedAt: now,
            });
            if (!sameUser) {
              setMyRegistrations([]);
              setTerminalAccess(false);
              terminalCheckedUserRef.current = null;
              lastRegistrationsCheckRef.current = 0;
            } else if (force && !terminalAccessRef.current) {
              terminalCheckedUserRef.current = null;
            }
            void fetchTerminalAccessForUser(nextUser.id, current);
            return nextUser;
          }

          lastSessionCheckRef.current = now;
          lastRegistrationsCheckRef.current = 0;
          terminalCheckedUserRef.current = null;
          setUser(null);
          setMyRegistrations([]);
          setTerminalAccess(false);
          syncCache({ user: null, registrations: [], terminalAccess: false });
          return null;
        } catch (error) {
          if (current === generation.current && !silent) {
            setAuthError(message(error));
          }
          return userRef.current;
        } finally {
          inFlightSessionRef.current = null;
          if (current === generation.current) {
            setIsLoading(false);
          }
        }
      })();

      inFlightSessionRef.current = task;
      return task;
    },
    [fetchTerminalAccessForUser, syncCache]
  );

  useEffect(() => {
    // Old browser profiles are never accepted as proof of identity.
    localStorage.removeItem("enigma2_operative_session");
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const fromOAuth = params.get("auth") === "success";
    const oauthFailed = params.has("auth_error");
    if (fromOAuth || oauthFailed) {
      params.delete("auth");
      params.delete("auth_error");
      const query = params.toString();
      window.history.replaceState({}, "", window.location.pathname + (query ? "?" + query : "") + window.location.hash);
    }

    const cached = !fromOAuth && !oauthFailed ? readAuthUiCache() : null;
    if (cached) {
      userRef.current = cached.user;
      registrationsRef.current = cached.registrations;
      terminalAccessRef.current = cached.terminalAccess;
      lastSessionCheckRef.current = cached.checkedAt;
      lastRegistrationsCheckRef.current = cached.checkedAt;
      const shouldRecheckOrganiser =
        !cached.terminalAccess && cached.user.email.toLowerCase().endsWith("@enigmaudcs.in");
      terminalCheckedUserRef.current = shouldRecheckOrganiser ? null : cached.user.id;
      void Promise.resolve().then(() => {
        if (!active) return;
        setUser(cached.user);
        setMyRegistrations(cached.registrations);
        setTerminalAccess(cached.terminalAccess);
        setConfigured(true);
        setIsLoading(false);
        if (shouldRecheckOrganiser) {
          void fetchTerminalAccessForUser(cached.user.id, generation.current);
        }
      });

      if (!isSessionCheckFresh(cached.checkedAt)) {
        void refreshSession({ force: true, silent: true });
      }
    } else {
      void Promise.resolve()
        .then(() => refreshSession({ force: true }))
        .then((currentUser) => {
          if (!active) return;
          if (fromOAuth && currentUser) {
            const returnTarget = sessionStorage.getItem("enigma-account-return");
            if (returnTarget === "/passes" || returnTarget === "/enigma2/passes") {
              sessionStorage.removeItem("enigma-account-return");
              router.replace("/passes");
              return;
            }
            setOnboardingStep(currentUser.isProfileComplete ? "portfolio" : "profile");
            setShowAuthModal(true);
          }
          if (oauthFailed) {
            setAuthError("Sign-in wasn't completed. Please try again or continue with email.");
            setOnboardingStep("choice");
            setShowAuthModal(true);
          }
        });
    }

    const onFocus = () => {
      if (!isSessionCheckFresh(lastSessionCheckRef.current)) {
        void refreshSession({ force: true, silent: true });
      }
    };
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
    };
  }, [fetchTerminalAccessForUser, refreshSession, router]);

  const requestEmailOtp = async (input: OtpRequest): Promise<AuthResult> => {
    try {
      const data = await authRequest("/api/auth/otp/request", input);
      setAuthError(null);
      return { success: true, retryAfter: data.retryAfter };
    } catch (error) {
      return { success: false, error: message(error) };
    }
  };

  const verifyEmailOtp = async (email: string, token: string): Promise<AuthResult> => {
    try {
      const data = await authRequest("/api/auth/otp/verify", { email, token });
      const currentGen = ++generation.current;
      const verifiedUser = data.user as OperativeUser;
      terminalCheckedUserRef.current = null;
      lastRegistrationsCheckRef.current = 0;
      setUser(verifiedUser);
      setMyRegistrations([]);
      setTerminalAccess(false);
      setConfigured(true);
      setAuthError(null);
      setIsLoading(false);
      syncCache({ user: verifiedUser, registrations: [], terminalAccess: false, checkedAt: Date.now() });
      setOnboardingStep(verifiedUser.isProfileComplete ? "portfolio" : "profile");
      void fetchTerminalAccessForUser(verifiedUser.id, currentGen);
      return { success: true };
    } catch (error) {
      return { success: false, error: message(error) };
    }
  };

  const oauth = async (provider: "google" | "github"): Promise<AuthResult> => {
    try {
      const data = await authRequest("/api/auth/" + provider, {});
      window.location.assign(data.url);
      return { success: true };
    } catch (error) {
      return { success: false, error: message(error) };
    }
  };

  const persistProfile = async (data: ProfileInput, next: AuthModalStep): Promise<AuthResult> => {
    try {
      const result = await authRequest("/api/auth/onboarding", data);
      const updatedUser = result.user as OperativeUser;
      setUser(updatedUser);
      syncCache({ user: updatedUser, checkedAt: Date.now() });
      setOnboardingStep(next);
      return { success: true };
    } catch (error) {
      return { success: false, error: message(error) };
    }
  };

  const signOut = async (): Promise<AuthResult> => {
    try {
      await authRequest("/api/auth/logout", {});
      generation.current++;
      lastSessionCheckRef.current = 0;
      lastRegistrationsCheckRef.current = 0;
      terminalCheckedUserRef.current = null;
      setUser(null);
      setMyRegistrations([]);
      setTerminalAccess(false);
      syncCache({ user: null, registrations: [], terminalAccess: false });
      clearAllFormDrafts();
      setOnboardingStep("choice");
      return { success: true };
    } catch (error) {
      return { success: false, error: message(error) };
    }
  };

  const refreshMyRegistrations = useCallback(async () => {
    const uid = userRef.current?.id;
    if (!uid) {
      setMyRegistrations([]);
      setRegistrationsError(null);
      return;
    }
    const current = generation.current;
    try {
      const data = await authRequest("/api/registrations");
      if (current === generation.current && userRef.current?.id === uid && data.success) {
        lastRegistrationsCheckRef.current = Date.now();
        setMyRegistrations(data.registrations);
        setRegistrationsError(null);
        syncCache({ registrations: data.registrations });
      }
    } catch (error) {
      if (current === generation.current) {
        setRegistrationsError(message(error));
      }
    }
  }, [syncCache]);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) return;
    if (!isSessionCheckFresh(lastRegistrationsCheckRef.current)) {
      void Promise.resolve().then(refreshMyRegistrations);
    }
    const update = () => {
      if (document.visibilityState === "visible" && !isSessionCheckFresh(lastRegistrationsCheckRef.current)) {
        void refreshMyRegistrations();
      }
    };
    const timer = window.setInterval(update, 60000);
    window.addEventListener("focus", update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, [userId, refreshMyRegistrations]);

  const openProfile = (mode?: AuthModalStep) => {
    setOnboardingStep(user ? (mode === "edit" ? "edit" : user.isProfileComplete ? "portfolio" : "profile") : "choice");
    setShowAuthModal(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        myRegistrations,
        terminalAccess,
        registrationsError,
        isLoading,
        configured,
        authError,
        showAuthModal,
        setShowAuthModal,
        onboardingStep,
        setOnboardingStep,
        requestEmailOtp,
        verifyEmailOtp,
        signInWithGoogle: () => oauth("google"),
        signInWithGithub: () => oauth("github"),
        completeOnboarding: (data) => persistProfile(data, "portfolio"),
        updateProfile: (data) => persistProfile(data, "portfolio"),
        signOut,
        refreshMyRegistrations,
        openProfile,
        refreshProfile: async () => {
          await refreshSession({ force: true });
        },
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
