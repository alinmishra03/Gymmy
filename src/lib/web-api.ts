"use client";

export interface ApiEnvelopeSuccess<T> {
  success: true;
  data: T;
  meta?: { requestId?: string; timestamp?: string };
}

export interface ApiEnvelopeError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: { requestId?: string; timestamp?: string };
}

export class ApiClientError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const NO_REFRESH_RETRY_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/csrf",
]);

let cachedCsrfToken: string | null = null;
let csrfPromise: Promise<string | null> | null = null;
let refreshPromise: Promise<boolean> | null = null;
const sessionInvalidatedListeners = new Set<() => void>();

export function onWebSessionInvalidated(listener: () => void): () => void {
  sessionInvalidatedListeners.add(listener);
  return () => {
    sessionInvalidatedListeners.delete(listener);
  };
}

export function setWebCsrfToken(token: string | null | undefined): void {
  if (typeof token === "string" && token.trim().length > 0) {
    cachedCsrfToken = token.trim();
  }
}

export function clearWebCsrfToken(): void {
  cachedCsrfToken = null;
}

export function readCsrfCookie(cookieName = "gymmy_csrf"): string | null {
  if (typeof document === "undefined") return null;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const name = trimmed.slice(0, eqIdx).trim();
    if (name === cookieName) {
      try {
        const value = decodeURIComponent(trimmed.slice(eqIdx + 1).trim());
        return value || null;
      } catch {
        return trimmed.slice(eqIdx + 1).trim() || null;
      }
    }
  }
  return null;
}

async function ensureCsrfToken(): Promise<string | null> {
  const fromCookie = readCsrfCookie();
  if (fromCookie) {
    cachedCsrfToken = fromCookie;
    return fromCookie;
  }
  if (cachedCsrfToken) {
    return cachedCsrfToken;
  }
  if (!csrfPromise) {
    csrfPromise = fetch("/api/v1/auth/csrf", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    })
      .then(async (res) => {
        const headerToken = res.headers.get("x-csrf-token");
        if (headerToken) {
          cachedCsrfToken = headerToken;
          return headerToken;
        }
        const json = (await res.json().catch(() => null)) as ApiEnvelopeSuccess<{
          csrfToken?: string;
        }> | null;
        if (json?.success && json.data?.csrfToken) {
          cachedCsrfToken = json.data.csrfToken;
          return json.data.csrfToken;
        }
        return readCsrfCookie();
      })
      .catch(() => null)
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `web_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export async function refreshWebSession(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const csrf = await ensureCsrfToken();
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
          "Idempotency-Key": generateIdempotencyKey(),
        };
        if (csrf) {
          headers["X-CSRF-Token"] = csrf;
        }

        const res = await fetch("/api/v1/auth/refresh", {
          method: "POST",
          credentials: "include",
          headers,
          body: JSON.stringify({}),
          cache: "no-store",
        });

        const headerToken = res.headers.get("x-csrf-token");
        if (headerToken) setWebCsrfToken(headerToken);

        if (!res.ok) {
          clearWebCsrfToken();
          return false;
        }

        const payload = (await res.json().catch(() => null)) as ApiEnvelopeSuccess<{
          csrfToken?: string;
        }> | null;
        if (payload?.success && payload.data?.csrfToken) {
          setWebCsrfToken(payload.data.csrfToken);
        }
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

export interface WebRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  idempotencyKey?: string;
  skipRefresh?: boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
  _retried?: boolean;
}

export async function webApiRequest<T>(path: string, options: WebRequestOptions = {}): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = normalizedPath.startsWith("/api/v1") ? normalizedPath : `/api/v1${normalizedPath}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options.idempotencyKey) {
    headers["Idempotency-Key"] = options.idempotencyKey;
  }

  if (MUTATING_METHODS.has(method)) {
    const csrf = await ensureCsrfToken();
    if (csrf) {
      headers["X-CSRF-Token"] = csrf;
    }
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 30_000;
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
      credentials: "include",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new ApiClientError(
        504,
        "REQUEST_TIMEOUT",
        "The request timed out before receiving a server response. Please try again."
      );
    }
    throw new ApiClientError(
      503,
      "NETWORK_ERROR",
      "Unable to connect to the server. Please check your internet connection."
    );
  } finally {
    clearTimeout(timeoutHandle);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }

  const headerCsrf = res.headers.get("x-csrf-token");
  if (headerCsrf) {
    setWebCsrfToken(headerCsrf);
  }

  const json = (await res.json().catch(() => null)) as
    | ApiEnvelopeSuccess<T>
    | ApiEnvelopeError
    | null;

  if (
    res.status === 401 &&
    !options.skipRefresh &&
    !options._retried &&
    !NO_REFRESH_RETRY_PATHS.has(normalizedPath.split("?")[0])
  ) {
    const refreshed = await refreshWebSession();
    if (refreshed) {
      return webApiRequest<T>(path, { ...options, _retried: true });
    }
    sessionInvalidatedListeners.forEach((listener) => listener());
  }

  if (!res.ok) {
    const errObj = json && json.success === false ? json.error : null;
    throw new ApiClientError(
      res.status,
      errObj?.code ?? `HTTP_${res.status}`,
      errObj?.message ?? `Request failed with status ${res.status}.`,
      errObj?.details
    );
  }

  if (!json || json.success !== true) {
    throw new ApiClientError(500, "INVALID_RESPONSE", "Unexpected response from server.");
  }

  const dataRecord = json.data as Record<string, unknown> | null;
  if (dataRecord && typeof dataRecord === "object" && typeof dataRecord.csrfToken === "string") {
    setWebCsrfToken(dataRecord.csrfToken);
  }

  return json.data;
}

export function getApiFieldErrors(
  err: unknown,
  fieldMap: Record<string, string> = {}
): Record<string, string> {
  if (!(err instanceof ApiClientError)) return {};
  const details = err.details as { fieldErrors?: Record<string, string[]> } | undefined;
  if (!details?.fieldErrors) return {};

  const mapped: Record<string, string> = {};
  for (const [key, messages] of Object.entries(details.fieldErrors)) {
    const first = Array.isArray(messages) ? messages.find(Boolean) : undefined;
    if (first) {
      mapped[fieldMap[key] ?? key] = first;
    }
  }
  return mapped;
}

export function getApiErrorMessage(err: unknown, fallback = "Something went wrong. Please try again."): string {
  if (err instanceof ApiClientError) {
    const details = err.details as { fieldErrors?: Record<string, string[]> } | undefined;
    if (details?.fieldErrors) {
      const firstField = Object.values(details.fieldErrors).flat().find(Boolean);
      if (firstField) return firstField;
    }
    return err.message || fallback;
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
