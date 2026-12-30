"use client";

import { BackendUserDto, mapBackendUserToProfile } from "../logic/auth";
import { AuthSession } from "../models/user";
import {
  ApiClientError,
  clearWebCsrfToken,
  onWebSessionInvalidated,
  setWebCsrfToken,
  webApiRequest,
} from "@/lib/web-api";
import { AuthActionResult, AuthService } from "./auth-service";

export const WEB_SERVER_SESSION_SNAPSHOT: AuthSession = {
  user: null,
  isAuthenticated: false,
  loading: true,
  restrictedSession: false,
  verificationRequired: false,
  mode: "api",
};

const SIGNED_OUT_SESSION: AuthSession = {
  user: null,
  isAuthenticated: false,
  loading: false,
  restrictedSession: false,
  verificationRequired: false,
  mode: "api",
};

let currentSession: AuthSession = WEB_SERVER_SESSION_SNAPSHOT;
let hydratePromise: Promise<AuthSession> | null = null;
let initialized = false;
const listeners = new Set<() => void>();

function emit(next: AuthSession) {
  currentSession = next;
  listeners.forEach((listener) => listener());
}

function isRestrictedMember(dto: BackendUserDto): boolean {
  return (
    dto.role === "member" &&
    (dto.accountStatus === "pending_verification" || !dto.emailVerified)
  );
}

function toAuthenticatedSession(dto: BackendUserDto, explicitRestricted?: boolean): AuthSession {
  const restricted = explicitRestricted ?? isRestrictedMember(dto);
  return {
    user: mapBackendUserToProfile(dto),
    isAuthenticated: true,
    loading: false,
    restrictedSession: restricted,
    verificationRequired: restricted,
    mode: "api",
  };
}

onWebSessionInvalidated(() => {
  initialized = true;
  clearWebCsrfToken();
  emit(SIGNED_OUT_SESSION);
});

export const webAuthService: AuthService = {
  getSession() {
    return currentSession;
  },

  subscribe(listener) {
    listeners.add(listener);
    if (typeof window !== "undefined" && !initialized && !hydratePromise) {
      queueMicrotask(() => {
        void this.hydrateSession?.();
      });
    }
    return () => {
      listeners.delete(listener);
    };
  },

  async hydrateSession() {
    if (typeof window === "undefined") {
      return WEB_SERVER_SESSION_SNAPSHOT;
    }
    if (initialized && !hydratePromise) {
      return currentSession;
    }
    if (hydratePromise) {
      return hydratePromise;
    }
    hydratePromise = (async () => {
      try {
        const data = await webApiRequest<{ user: BackendUserDto }>("/auth/me", {
          method: "GET",
        });
        initialized = true;
        const session = toAuthenticatedSession(data.user);
        emit(session);
        return session;
      } catch (err) {
        const isAuthFailure = err instanceof ApiClientError && (err.status === 401 || err.status === 403);
        initialized = true;
        if (!isAuthFailure && currentSession.isAuthenticated) {
          return currentSession;
        }
        emit(SIGNED_OUT_SESSION);
        return SIGNED_OUT_SESSION;
      } finally {
        hydratePromise = null;
      }
    })();
    return hydratePromise;
  },

  async signIn(credentials) {
    const data = await webApiRequest<{
      user: BackendUserDto;
      restrictedSession?: boolean;
      csrfToken?: string;
    }>("/auth/login", {
      method: "POST",
      skipRefresh: true,
      body: {
        email: credentials.email.trim(),
        password: credentials.password,
        rememberMe: Boolean(credentials.rememberMe),
      },
    });
    if (data.csrfToken) setWebCsrfToken(data.csrfToken);

    initialized = true;
    const session = toAuthenticatedSession(data.user, data.restrictedSession);
    emit(session);
    return session;
  },

  async register(payload) {
    const data = await webApiRequest<{
      user: BackendUserDto;
      restrictedSession?: boolean;
      verificationRequired?: boolean;
      csrfToken?: string;
    }>("/auth/register", {
      method: "POST",
      skipRefresh: true,
      body: {
        name: payload.fullName.trim(),
        email: payload.email.trim(),
        password: payload.password,
        confirmPassword: payload.confirmPassword,
      },
    });
    if (data.csrfToken) setWebCsrfToken(data.csrfToken);

    const restricted =
      Boolean(data.restrictedSession ?? data.verificationRequired) || isRestrictedMember(data.user);

    // Registration redirects to login; always revoke the initial registration session first.
    try {
      await webApiRequest("/auth/logout", {
        method: "POST",
        skipRefresh: true,
        body: {},
      });
    } catch (err) {
      if (!(err instanceof ApiClientError && err.status === 401)) {
        throw new ApiClientError(
          502,
          "REGISTRATION_SESSION_REVOKE_FAILED",
          "Your account was created, but closing the initial restricted session failed. Please go to Login and sign in."
        );
      }
    }

    initialized = true;
    clearWebCsrfToken();
    emit(SIGNED_OUT_SESSION);
    return {
      ...SIGNED_OUT_SESSION,
      restrictedSession: restricted,
      verificationRequired: restricted,
    };
  },

  async requestPasswordReset(payload): Promise<AuthActionResult> {
    const data = await webApiRequest<{
      requested?: boolean;
      message?: string;
      emailDelivery?: {
        channel: "resend" | "local_dev_outbox" | "unconfigured";
        configured: boolean;
        sent: boolean;
        message?: string;
      };
    }>("/auth/forgot-password", {
      method: "POST",
      skipRefresh: true,
      body: { email: payload.email.trim() },
    });
    return {
      ok: true,
      mode: "api",
      message:
        data.message ??
        "If an account matches this email address, password reset instructions have been sent.",
      emailDelivery: data.emailDelivery,
    };
  },

  async resetPassword(payload): Promise<AuthActionResult> {
    const data = await webApiRequest<{ reset?: boolean; message?: string }>(
      "/auth/reset-password",
      {
        method: "POST",
        skipRefresh: true,
        body: {
          token: payload.token.trim(),
          newPassword: payload.password,
          confirmNewPassword: payload.confirmPassword,
        },
      }
    );
    clearWebCsrfToken();
    emit(SIGNED_OUT_SESSION);
    return {
      ok: true,
      mode: "api",
      message: data.message ?? "Your password has been updated. You can now log in.",
    };
  },

  async signOut() {
    try {
      await webApiRequest("/auth/logout", {
        method: "POST",
        skipRefresh: true,
        body: {},
      });
    } catch (err) {
      if (!(err instanceof ApiClientError && (err.status === 401 || err.status === 403))) {
        throw err;
      }
    }
    initialized = true;
    clearWebCsrfToken();
    emit(SIGNED_OUT_SESSION);
  },
};
