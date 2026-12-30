import { NextRequest, NextResponse } from "next/server";
import { getBackendOrigin } from "./backend-config";

const ALLOWED_METHODS = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);
const SAFE_SEGMENT = /^[A-Za-z0-9._-]+$/;
const ALLOWED_ROOT_SEGMENTS = new Set([
  "health",
  "auth",
  "users",
  "member",
  "programs",
  "nutrition",
  "membership",
  "contact",
]);
const DEFAULT_PROXY_TIMEOUT_MS = 25_000;
const RETRYABLE_UPSTREAM_STATUSES = new Set([502, 503, 504]);

const FORWARDED_REQUEST_HEADERS = [
  "content-type",
  "cookie",
  "x-csrf-token",
  "idempotency-key",
  "x-idempotency-key",
  "x-request-id",
  "accept",
] as const;

const FORWARDED_RESPONSE_HEADERS = [
  "content-type",
  "cache-control",
  "vary",
  "x-request-id",
  "x-csrf-token",
  "ratelimit-limit",
  "ratelimit-remaining",
  "ratelimit-reset",
  "retry-after",
] as const;

function jsonProxyError(status: number, code: string, message: string): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: { code, message },
    },
    {
      status,
      headers: { "Cache-Control": "no-store" },
    }
  );
}

export function sanitizeProxySegments(rawSegments: string[] | undefined): string[] | null {
  if (!Array.isArray(rawSegments) || rawSegments.length === 0 || rawSegments.length > 16) {
    return null;
  }

  const sanitized: string[] = [];
  for (const segment of rawSegments) {
    let decoded: string;
    try {
      decoded = decodeURIComponent(segment);
    } catch {
      return null;
    }

    if (
      !segment ||
      !decoded ||
      segment === "." ||
      segment === ".." ||
      decoded === "." ||
      decoded === ".." ||
      decoded.includes("/") ||
      decoded.includes("\\") ||
      decoded.includes("?") ||
      decoded.includes("#") ||
      !SAFE_SEGMENT.test(segment)
    ) {
      return null;
    }

    sanitized.push(segment);
  }

  return sanitized;
}

export function isSameOriginRequest(req: NextRequest): boolean {
  const secFetchSite = req.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return false;
  }

  const expectedOrigin = req.nextUrl.origin;
  const origin = req.headers.get("origin");
  if (origin !== null) {
    return origin === expectedOrigin;
  }

  const referer = req.headers.get("referer");
  if (referer !== null) {
    try {
      return new URL(referer).origin === expectedOrigin;
    } catch {
      return false;
    }
  }

  return true;
}

export function rewriteSetCookieForProxy(rawCookie: string, isHttpsRequest: boolean): string {
  const parts = rawCookie.split(";").map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) return rawCookie;

  const [nameValue, ...attributes] = parts;
  const filteredAttributes = attributes.filter((attr) => {
    const lower = attr.toLowerCase();
    if (lower.startsWith("domain=")) {
      return false;
    }
    if (!isHttpsRequest && lower === "secure") {
      return false;
    }
    return true;
  });

  return [nameValue, ...filteredAttributes].join("; ");
}

export interface ProxyOptions {
  fetchImpl?: typeof fetch;
  backendOrigin?: string;
  timeoutMs?: number;
}

export async function proxyBackendRequest(
  req: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
  options: ProxyOptions = {}
): Promise<NextResponse> {
  const method = req.method.toUpperCase();
  if (!ALLOWED_METHODS.has(method)) {
    return jsonProxyError(405, "METHOD_NOT_ALLOWED", "HTTP method is not allowed.");
  }

  if (method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: {
        Allow: "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS",
        "Cache-Control": "no-store",
      },
    });
  }

  const clientPlatform = req.headers.get("x-client-platform")?.trim().toLowerCase();
  if (clientPlatform && clientPlatform !== "web") {
    return jsonProxyError(
      403,
      "NATIVE_PLATFORM_FORBIDDEN",
      "Native mobile authentication headers cannot be sent through the browser proxy."
    );
  }

  if (!isSameOriginRequest(req)) {
    return jsonProxyError(403, "ORIGIN_NOT_ALLOWED", "Cross-origin proxy requests are denied.");
  }

  const { path } = await context.params;
  const segments = sanitizeProxySegments(path);
  if (!segments) {
    return jsonProxyError(400, "INVALID_API_PATH", "API path is invalid.");
  }
  if (!ALLOWED_ROOT_SEGMENTS.has(segments[0])) {
    return jsonProxyError(403, "API_PATH_NOT_ALLOWED", "API path is not exposed by the web proxy.");
  }

  const backendOrigin = options.backendOrigin ?? getBackendOrigin();
  const targetUrl = new URL(`/api/v1/${segments.join("/")}`, backendOrigin);
  targetUrl.search = req.nextUrl.search;

  const upstreamHeaders = new Headers();
  for (const headerName of FORWARDED_REQUEST_HEADERS) {
    const value = req.headers.get(headerName);
    if (value !== null && value.length > 0) {
      upstreamHeaders.set(headerName, value);
    }
  }

  let requestBody: ArrayBuffer | undefined;
  if (method !== "GET" && method !== "HEAD") {
    const buffer = await req.arrayBuffer();
    if (buffer.byteLength > 0) {
      requestBody = buffer;
    }
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_PROXY_TIMEOUT_MS;
  const canRetry = method === "GET" || method === "HEAD";
  const maxAttempts = canRetry ? 2 : 1;

  const attemptUpstream = async (): Promise<Response> => {
    const controller = new AbortController();
    const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetchImpl(targetUrl.toString(), {
        method,
        headers: upstreamHeaders,
        body: requestBody,
        redirect: "manual",
        cache: "no-store",
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutHandle);
    }
  };

  let upstreamRes: Response | null = null;
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    lastError = null;
    try {
      const candidate = await attemptUpstream();
      if (canRetry && attempt < maxAttempts && RETRYABLE_UPSTREAM_STATUSES.has(candidate.status)) {
        await candidate.body?.cancel().catch(() => undefined);
        await new Promise((resolve) => setTimeout(resolve, Math.min(250, timeoutMs)));
        continue;
      }
      upstreamRes = candidate;
      break;
    } catch (err) {
      lastError = err;
      if (canRetry && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, Math.min(250, timeoutMs)));
        continue;
      }
    }
  }

  if (!upstreamRes) {
    if (lastError instanceof Error && lastError.name === "AbortError") {
      return jsonProxyError(
        504,
        "BACKEND_TIMEOUT",
        "The Gymmy backend service took too long to respond. Please try again."
      );
    }
    return jsonProxyError(
      502,
      "BACKEND_UNAVAILABLE",
      "Unable to reach the Gymmy backend service right now. Please try again shortly."
    );
  }

  const upstreamContentType = upstreamRes.headers.get("content-type")?.toLowerCase() ?? "";
  if (RETRYABLE_UPSTREAM_STATUSES.has(upstreamRes.status) && !upstreamContentType.includes("application/json")) {
    await upstreamRes.body?.cancel().catch(() => undefined);
    return jsonProxyError(
      upstreamRes.status,
      upstreamRes.status === 504 ? "BACKEND_TIMEOUT" : "BACKEND_UNAVAILABLE",
      upstreamRes.status === 504
        ? "The Gymmy backend service timed out while responding. Please try again."
        : "The Gymmy backend service is temporarily unavailable. Please try again."
    );
  }

  const responseHeaders = new Headers();
  for (const headerName of FORWARDED_RESPONSE_HEADERS) {
    const value = upstreamRes.headers.get(headerName);
    if (value !== null) {
      responseHeaders.set(headerName, value);
    }
  }
  if (!responseHeaders.has("cache-control")) {
    responseHeaders.set("Cache-Control", "no-store");
  }

  const isHttpsRequest =
    req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  const setCookies =
    typeof upstreamRes.headers.getSetCookie === "function"
      ? upstreamRes.headers.getSetCookie()
      : [];
  for (const rawCookie of setCookies) {
    responseHeaders.append("Set-Cookie", rewriteSetCookieForProxy(rawCookie, isHttpsRequest));
  }

  const responseBody = method === "HEAD" ? null : await upstreamRes.arrayBuffer();
  return new NextResponse(responseBody, {
    status: upstreamRes.status,
    headers: responseHeaders,
  });
}
