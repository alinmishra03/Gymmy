import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AppState } from "react-native";
import { type BackendUserDto, mapBackendUserToProfile } from "@core/logic/auth";
import type { UserProfile } from "@core/models/user";
import { getMobileErrorMessage, MobileApiError, mobileApi, onMobileSessionInvalidated } from "@/lib/mobile-api";
import { getRefreshToken, clearStoredTokens } from "@/lib/secure-tokens";

export interface AuthContextValue {
  /** True once the first attempt to restore a saved session has finished. */
  hydrated: boolean;
  /** True while a saved session is being restored. */
  restoring: boolean;
  /** Why a saved session could not be restored. The session is kept, so it can be tried again. */
  restoreError: string | null;
  /** True after the backend ended the session, until the next login. */
  sessionExpired: boolean;
  restoreSession: () => Promise<void>;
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

/** Loads the member behind the saved session. An error means it could not be checked, not that it ended. */
async function readSavedSession(): Promise<{ user: BackendUserDto | null; error: string | null }> {
  try {
    if (!(await getRefreshToken())) return { user: null, error: null };
    const { user } = await mobileApi.me();
    if (user.role === "member") return { user, error: null };
    await mobileApi.logout();
    return { user: null, error: null };
  } catch (err) {
    if (err instanceof MobileApiError && (err.status === 401 || err.status === 403)) {
      return { user: null, error: null };
    }
    return { user: null, error: getMobileErrorMessage(err, "Unable to restore your session.") };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [restrictedSession, setRestrictedSession] = useState(false);
  const [restoring, setRestoring] = useState(true);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  // Changes whenever a newer login, logout or restore makes an earlier restore out of date.
  const generation = useRef(0);

  const runRestore = useCallback(() => {
    const current = ++generation.current;
    return readSavedSession().then(({ user: member, error }) => {
      if (generation.current === current) {
        setUser(member ? mapBackendUserToProfile(member) : null);
        setRestrictedSession(member ? isRestricted(member) : false);
        setRestoreError(error);
        setRestoring(false);
      }
      setHydrated(true);
    });
  }, []);

  const restoreSession = useCallback(async () => {
    setRestoring(true);
    await runRestore();
  }, [runRestore]);

  useEffect(() => {
    const unsub = onMobileSessionInvalidated(() => {
      setUser(null);
      setRestrictedSession(false);
      setSessionExpired(true);
    });
    void runRestore();
    return () => {
      generation.current += 1;
      unsub();
    };
  }, [runRestore]);

  // Try again when the app comes back to the foreground, for example after reconnecting.
  useEffect(() => {
    if (!restoreError) return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void restoreSession();
    });
    return () => subscription.remove();
  }, [restoreError, restoreSession]);

  const signIn = useCallback(async (email: string, password: string, rememberMe: boolean) => {
    const data = await mobileApi.login({ email, password, rememberMe });
    generation.current += 1;
    setRestoring(false);
    setRestoreError(null);
    setSessionExpired(false);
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
    generation.current += 1;
    setUser(null);
    setRestrictedSession(false);
    setRestoring(false);
    setRestoreError(null);
    setSessionExpired(false);
    await mobileApi.logout();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      hydrated,
      restoring,
      restoreError,
      sessionExpired,
      restoreSession,
      user,
      signedIn: user !== null,
      restrictedSession,
      verificationRequired: restrictedSession,
      signIn,
      register,
      refreshUser,
      signOut,
    }),
    [
      hydrated,
      restoring,
      restoreError,
      sessionExpired,
      restoreSession,
      user,
      restrictedSession,
      signIn,
      register,
      refreshUser,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
