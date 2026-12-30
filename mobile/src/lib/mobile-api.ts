import { Platform } from "react-native";
import type { BackendUserDto } from "@core/logic/auth";
import type {
  MemberNutritionSummaryDto,
  MemberOverviewDto,
  MemberProgressDto,
  MembershipStateDto,
  NutritionGuideDetailDto,
  PaymentDto,
  ProgramDetailDto,
  ProgramEnrollmentDto,
  ProgramSummaryDto,
  SessionItemDto,
  SubscriptionDto,
  WorkoutLogDto,
} from "@core/models/member-api";
import {
  clearStoredTokens,
  getAccessToken,
  getRefreshToken,
  setAccessToken,
  setRefreshToken,
} from "./secure-tokens";

const DEFAULT_API_ORIGIN = "https://gymmy-backend.vercel.app";

export function getMobileApiOrigin(): string {
  const configured = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
  const candidate = configured || DEFAULT_API_ORIGIN;
  try {
    const parsed = new URL(candidate);
    if ((parsed.protocol === "https:" || parsed.protocol === "http:") && !parsed.username && !parsed.password) {
      return parsed.origin;
    }
  } catch {
    // Fall back safely to production origin when env value is malformed.
  }
  return DEFAULT_API_ORIGIN;
}

export interface MobileTokensPayload {
  accessToken: string;
  refreshToken: string;
  tokenType: "Bearer";
  accessExpiresIn: string;
  accessExpiresInSeconds: number;
  rememberMe: boolean;
}

export interface MobileAuthPayload {
  user: BackendUserDto;
  restrictedSession?: boolean;
  verificationRequired?: boolean;
  tokens: MobileTokensPayload;
}

export class MobileApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "MobileApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const TERMINAL_AUTH_CODES = new Set([
  "REFRESH_TOKEN_MISSING",
  "INVALID_REFRESH_TOKEN",
  "REFRESH_TOKEN_REUSED",
  "SESSION_REVOKED",
  "REFRESH_TOKEN_EXPIRED",
  "ACCOUNT_SUSPENDED",
  "ACCOUNT_INACTIVE",
  "TOKEN_REVOKED",
]);

const SKIP_REFRESH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/forgot-password",
  "/auth/reset-password",
]);

let refreshPromise: Promise<boolean> | null = null;
const sessionInvalidatedListeners = new Set<() => void>();

export function onMobileSessionInvalidated(listener: () => void): () => void {
  sessionInvalidatedListeners.add(listener);
  return () => {
    sessionInvalidatedListeners.delete(listener);
  };
}

function generateIdempotencyKey(): string {
  return `mob_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export async function refreshMobileTokens(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) {
          await clearStoredTokens();
          return false;
        }

        const res = await fetch(`${getMobileApiOrigin()}/api/v1/auth/refresh`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
            "X-Client-Platform": "mobile",
            "Idempotency-Key": generateIdempotencyKey(),
          },
          body: JSON.stringify({ refreshToken }),
        });

        const json = (await res.json().catch(() => null)) as
          | { success: true; data: MobileAuthPayload }
          | { success: false; error?: { code?: string } }
          | null;

        if (!res.ok || !json || !json.success || !json.data?.tokens) {
          const code = json && !json.success ? json.error?.code : undefined;
          if (res.status === 401 || res.status === 403 || (code && TERMINAL_AUTH_CODES.has(code))) {
            await clearStoredTokens();
          }
          return false;
        }

        setAccessToken(json.data.tokens.accessToken);
        await setRefreshToken(json.data.tokens.refreshToken, json.data.tokens.rememberMe);
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export interface MobileRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  skipAuth?: boolean;
  skipRefresh?: boolean;
  idempotencyKey?: string;
  signal?: AbortSignal;
  timeoutMs?: number;
  _retried?: boolean;
}

export async function mobileRequest<T>(path: string, options: MobileRequestOptions = {}): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${getMobileApiOrigin()}/api/v1${normalizedPath}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
    "X-Client-Platform": "mobile",
    "X-App-Platform": Platform.OS,
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options.idempotencyKey) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  if (!options.skipAuth) {
    let token = getAccessToken();
    if (!token && !options.skipRefresh && !SKIP_REFRESH_PATHS.has(normalizedPath.split("?")[0])) {
      await refreshMobileTokens();
      token = getAccessToken();
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 15_000;
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);
  const externalSignal = options.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new MobileApiError(
        504,
        "REQUEST_TIMEOUT",
        "The request timed out before receiving a response from the Gymmy server."
      );
    }
    throw new MobileApiError(
      503,
      "NETWORK_ERROR",
      "Unable to reach the Gymmy backend server. Please check your connection."
    );
  } finally {
    clearTimeout(timeoutHandle);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }

  const json = (await res.json().catch(() => null)) as
    | { success: true; data: T }
    | { success: false; error?: { code?: string; message?: string; details?: unknown } }
    | null;

  if (
    res.status === 401 &&
    !options.skipAuth &&
    !options.skipRefresh &&
    !options._retried &&
    !SKIP_REFRESH_PATHS.has(normalizedPath.split("?")[0])
  ) {
    const refreshed = await refreshMobileTokens();
    if (refreshed) {
      return mobileRequest<T>(path, { ...options, _retried: true });
    }
    await clearStoredTokens();
    sessionInvalidatedListeners.forEach((listener) => listener());
  }

  if (!res.ok) {
    const err = json && !json.success ? json.error : undefined;
    throw new MobileApiError(
      res.status,
      err?.code ?? `HTTP_${res.status}`,
      err?.message ?? `Request failed (${res.status}).`,
      err?.details
    );
  }

  if (!json || !json.success) {
    throw new MobileApiError(500, "INVALID_RESPONSE", "Unexpected server response.");
  }

  return json.data;
}

export function getMobileErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof MobileApiError) {
    const details = err.details as { fieldErrors?: Record<string, string[]> } | undefined;
    if (details?.fieldErrors) {
      const first = Object.values(details.fieldErrors).flat().find(Boolean);
      if (first) return first;
    }
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export const mobileApi = {
  async login(input: { email: string; password: string; rememberMe?: boolean }) {
    const data = await mobileRequest<MobileAuthPayload>("/auth/login", {
      method: "POST",
      skipAuth: true,
      skipRefresh: true,
      body: {
        email: input.email.trim(),
        password: input.password,
        rememberMe: Boolean(input.rememberMe),
      },
    });
    if (data.user.role !== "member") {
      setAccessToken(data.tokens.accessToken);
      try {
        await mobileRequest("/auth/logout", {
          method: "POST",
          skipRefresh: true,
          body: { refreshToken: data.tokens.refreshToken },
        });
      } catch {
        // Best-effort revocation before clearing transient in-memory token.
      } finally {
        await clearStoredTokens();
      }
      throw new MobileApiError(
        403,
        "MEMBER_ONLY_APP",
        "The Gymmy mobile app is for member accounts. Please use the web Admin Console."
      );
    }

    setAccessToken(data.tokens.accessToken);
    await setRefreshToken(data.tokens.refreshToken, data.tokens.rememberMe);
    return data;
  },

  async register(input: { name: string; email: string; password: string; confirmPassword: string }) {
    const data = await mobileRequest<MobileAuthPayload>("/auth/register", {
      method: "POST",
      skipAuth: true,
      skipRefresh: true,
      body: input,
    });
    // Registration redirects to login and must not retain a restricted session locally.
    setAccessToken(data.tokens.accessToken);
    try {
      await mobileRequest("/auth/logout", {
        method: "POST",
        skipRefresh: true,
        body: { refreshToken: data.tokens.refreshToken },
      });
    } catch (err) {
      if (!(err instanceof MobileApiError && (err.status === 401 || err.status === 403))) {
        throw new MobileApiError(
          502,
          "REGISTRATION_SESSION_REVOKE_FAILED",
          "Your account was created, but closing the initial restricted session failed. Please go to Login and sign in."
        );
      }
    } finally {
      await clearStoredTokens();
    }
    return data;
  },

  async me() {
    return mobileRequest<{ user: BackendUserDto; entitlement: unknown }>("/auth/me");
  },

  async logout() {
    const refreshToken = await getRefreshToken();
    try {
      await mobileRequest("/auth/logout", {
        method: "POST",
        skipRefresh: true,
        body: refreshToken ? { refreshToken } : {},
      });
    } catch {
      // Clear local credentials cleanly even if already revoked or offline.
    } finally {
      await clearStoredTokens();
    }
  },

  forgotPassword(email: string) {
    return mobileRequest<{ requested?: boolean; message?: string; emailDelivery?: { configured?: boolean } }>(
      "/auth/forgot-password",
      {
        method: "POST",
        skipAuth: true,
        skipRefresh: true,
        body: { email: email.trim() },
      }
    );
  },

  resetPassword(input: { token: string; newPassword: string; confirmNewPassword: string }) {
    return mobileRequest<{ reset?: boolean; message?: string }>("/auth/reset-password", {
      method: "POST",
      skipAuth: true,
      skipRefresh: true,
      body: input,
    });
  },

  getOverview() {
    return mobileRequest<MemberOverviewDto>("/member/overview");
  },

  listPrograms() {
    return mobileRequest<{ programs: ProgramSummaryDto[] }>("/programs?limit=20");
  },

  getProgramBySlug(slug: string) {
    return mobileRequest<{ program: ProgramDetailDto }>(`/programs/${encodeURIComponent(slug)}`);
  },

  listEnrollments() {
    return mobileRequest<{ enrollments: ProgramEnrollmentDto[] }>("/member/enrollments?limit=20&status=all");
  },

  enrollInProgram(programId: string) {
    return mobileRequest<{ enrollment: ProgramEnrollmentDto }>("/member/enrollments", {
      method: "POST",
      body: { programId },
    });
  },

  updateEnrollmentStatus(enrollmentId: string, status: "active" | "paused" | "cancelled") {
    return mobileRequest<{ enrollment: ProgramEnrollmentDto }>(
      `/member/enrollments/${encodeURIComponent(enrollmentId)}`,
      { method: "PATCH", body: { status } }
    );
  },

  completeProgramSession(input: { enrollmentId: string; sessionKey: string; durationMinutes: number }) {
    return mobileRequest<{ enrollment: ProgramEnrollmentDto; workout: WorkoutLogDto }>(
      "/member/program-sessions",
      { method: "POST", body: input }
    );
  },

  getProgress(weeks = 6) {
    return mobileRequest<MemberProgressDto>(`/member/progress?weeks=${weeks}`);
  },

  listWorkouts(limit = 30) {
    return mobileRequest<{ workouts: WorkoutLogDto[] }>(`/member/workouts?limit=${limit}`);
  },

  createWorkout(input: {
    title: string;
    category: "Strength" | "Cardio" | "Mobility" | "HIIT" | "Sports" | "Recovery" | "Other";
    performedAt: string;
    durationMinutes: number;
    notes?: string | null;
  }) {
    return mobileRequest<{ workout: WorkoutLogDto }>("/member/workouts", {
      method: "POST",
      body: input,
    });
  },

  deleteWorkout(workoutId: string) {
    return mobileRequest<{ deleted: boolean }>(`/member/workouts/${encodeURIComponent(workoutId)}`, {
      method: "DELETE",
    });
  },

  listNutritionGuides(category?: string) {
    const query = new URLSearchParams({ limit: "50" });
    if (category && category !== "All") query.set("category", category);
    return mobileRequest<{ guides: MemberNutritionSummaryDto[] }>(`/member/nutrition?${query.toString()}`);
  },

  getNutritionGuideBySlug(slug: string) {
    return mobileRequest<{ guide: NutritionGuideDetailDto }>(`/member/nutrition/${encodeURIComponent(slug)}`);
  },

  getMembership() {
    return mobileRequest<MembershipStateDto>("/member/membership");
  },

  listSubscriptions() {
    return mobileRequest<{ subscriptions: SubscriptionDto[] }>("/member/subscriptions?limit=20");
  },

  listPayments() {
    return mobileRequest<{ payments: PaymentDto[] }>("/member/payments?limit=20");
  },

  updateProfile(input: {
    name?: string;
    fitnessLevel?: "Beginner" | "Intermediate" | "Advanced";
    preferredEnvironment?: "Gym" | "Home" | "Hybrid";
    weeklyGoalSessions?: number;
  }) {
    return mobileRequest<{ user: BackendUserDto }>("/users/profile", {
      method: "PATCH",
      body: input,
    });
  },

  listSessions() {
    return mobileRequest<{ sessions: SessionItemDto[] }>("/auth/sessions");
  },

  revokeSession(sessionId: string) {
    return mobileRequest<{ revoked: boolean }>(`/auth/sessions/${encodeURIComponent(sessionId)}`, {
      method: "DELETE",
    });
  },

  submitContactEnquiry(input: {
    type: "general" | "program" | "membership" | "support";
    name: string;
    email: string;
    subject: string;
    message: string;
  }) {
    return mobileRequest<{ enquiry: { id: string; reference: string } }>("/contact", {
      method: "POST",
      skipAuth: true,
      skipRefresh: true,
      body: input,
    });
  },
};
