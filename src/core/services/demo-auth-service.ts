import { DEMO_USER } from "../data/dashboard-demo";
import { AuthSession, UserProfile } from "../models/user";
import { AuthService } from "./auth-service";

const STORAGE_KEY = "gymmy.demo.session";

const SIGNED_OUT: AuthSession = {
  user: null,
  isAuthenticated: false,
  mode: "frontend-demo",
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSession: AuthSession = SIGNED_OUT;

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "");
  return letters.join("") || "G";
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function persist(user: UserProfile | null) {
  try {
    if (user) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable (private mode) — the demo session simply will not persist.
  }
  listeners.forEach((listener) => listener());
}

function buildDemoUser(fullName: string, email: string): UserProfile {
  return {
    ...DEMO_USER,
    fullName,
    email,
    avatarInitials: initialsOf(fullName),
  };
}

/**
 * Browser-only demo session. No credentials are transmitted or stored —
 * only a display name and email are kept in localStorage so the UI can show a signed-in state.
 */
export const demoAuthService: AuthService = {
  getSession() {
    const raw = readRaw();
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    if (!raw) {
      cachedSession = SIGNED_OUT;
      return cachedSession;
    }
    try {
      // The label comes from the current copy, so sessions saved by older versions do not show outdated wording.
      const user: UserProfile = { ...(JSON.parse(raw) as UserProfile), memberSinceLabel: DEMO_USER.memberSinceLabel };
      cachedSession = { user, isAuthenticated: true, mode: "frontend-demo" };
    } catch {
      cachedSession = SIGNED_OUT;
    }
    return cachedSession;
  },

  subscribe(listener) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  },

  async signIn(credentials) {
    const email = credentials.email.trim();
    const nameFromEmail = email.split("@")[0].replace(/[._-]+/g, " ");
    const fullName = nameFromEmail
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(" ");
    persist(buildDemoUser(fullName || DEMO_USER.fullName, email));
    return this.getSession();
  },

  async register(payload) {
    persist(buildDemoUser(payload.fullName.trim(), payload.email.trim()));
    return this.getSession();
  },

  async requestPasswordReset() {
    return {
      ok: true,
      mode: "frontend-demo",
      message:
        "Not available yet — no email was sent. Email delivery is connected in Phase 2.",
    };
  },

  async resetPassword() {
    return {
      ok: true,
      mode: "frontend-demo",
      message:
        "Not available yet — no password was changed. Account storage is connected in Phase 2.",
    };
  },

  async signOut() {
    persist(null);
  },
};

export const SERVER_SESSION_SNAPSHOT: AuthSession = SIGNED_OUT;
