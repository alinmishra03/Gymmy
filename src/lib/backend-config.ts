const DEFAULT_BACKEND_ORIGIN = "https://gymmy-backend.vercel.app";
const DEFAULT_ADMIN_URL = "https://gymmy-backend.vercel.app/admin";

function normalizeOrigin(raw: string | undefined, fallback: string): string {
  const candidate = raw?.trim() || fallback;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error(`Invalid backend URL configuration: ${candidate}`);
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw new Error(`Unsupported backend protocol: ${parsed.protocol}`);
  }
  if (parsed.username || parsed.password) {
    throw new Error("Backend URL must not embed credentials.");
  }
  return parsed.origin;
}

export function getBackendOrigin(): string {
  return normalizeOrigin(
    process.env.GYMMY_BACKEND_URL ?? process.env.NEXT_PUBLIC_API_BASE_URL,
    DEFAULT_BACKEND_ORIGIN
  );
}

export function getAdminPortalUrl(): string {
  const raw = process.env.NEXT_PUBLIC_ADMIN_URL?.trim();
  if (!raw) return DEFAULT_ADMIN_URL;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString().replace(/\/$/, "");
    }
  } catch {
    // Fall back safely to canonical production admin portal URL.
  }
  return DEFAULT_ADMIN_URL;
}
