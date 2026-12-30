import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { mapBackendUserToProfile } from "@core/logic/auth";
import type { UserProfile } from "@core/models/user";
import { mobileApi, onMobileSessionInvalidated } from "@/lib/mobile-api";
import { getRefreshToken, clearStoredTokens } from "@/lib/secure-tokens";

export interface AuthContextValue {
  hydrated: boolean;
  user: UserProfile | null;
  signedIn: boolean;
  restrictedSession: boolean;
  verificationRequired: boolean;
  signIn: (email: string, password: string, rememberMe: boolean) => Promise<void>;
  register: (input: { name: string; email: string; password: string; confirmPassword: string }) => Promise<void>;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function isRestricted(dto: { role: string; accountStatus: string; emailVerified: boolean }): boolean {
  return dto.role === "member" && (dto.accountStatus === "pending_verification" || !dto.emailVerified);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [restrictedSession, setRestrictedSession] = useState(false);

  useEffect(() => {
    let active = true;
    getRefreshToken()
      .then((refreshToken) => {
        if (!refreshToken) return null;
        return mobileApi.me();
      })
      .then(async (res) => {
        if (!active || !res) {
          if (active) {
            setUser(null);
            setRestrictedSession(false);
          }
          return;
        }
        if (res.user.role !== "member") {
          await mobileApi.logout();
          await clearStoredTokens();
          if (active) {
            setUser(null);
            setRestrictedSession(false);
          }
          return;
        }
        if (active) {
          setUser(mapBackendUserToProfile(res.user));
          setRestrictedSession(isRestricted(res.user));
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
          setRestrictedSession(false);
        }
      })
      .finally(() => {
        if (active) setHydrated(true);
      });

    const unsub = onMobileSessionInvalidated(() => {
      setUser(null);
      setRestrictedSession(false);
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    const data = await mobileApi.login({ email, password, rememberMe });
    setUser(mapBackendUserToProfile(data.user));
    setRestrictedSession(Boolean(data.restrictedSession ?? isRestricted(data.user)));
  }, []);

  const register = useCallback(
    async (input: { name: string; email: string; password: string; confirmPassword: string }) => {
      await mobileApi.register(input);
      setUser(null);
      setRestrictedSession(false);
    },
    []
  );

  const refreshUser = useCallback(async () => {
    const res = await mobileApi.me();
    if (res.user.role !== "member") {
      await mobileApi.logout();
      await clearStoredTokens();
      setUser(null);
      setRestrictedSession(false);
      return;
    }
    setUser(mapBackendUserToProfile(res.user));
    setRestrictedSession(isRestricted(res.user));
  }, []);

  const signOut = useCallback(async () => {
    await mobileApi.logout();
    setUser(null);
    setRestrictedSession(false);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      hydrated,
      user,
      signedIn: user !== null,
      restrictedSession,
      verificationRequired: restrictedSession,
      signIn,
      register,
      refreshUser,
      signOut,
    }),
    [hydrated, user, restrictedSession, signIn, register, refreshUser, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
