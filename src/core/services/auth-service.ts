import {
  AuthSession,
  ForgotPasswordPayload,
  LoginCredentials,
  RegisterPayload,
  ResetPasswordPayload,
} from "../models/user";

export interface DemoActionResult {
  ok: boolean;
  /** Always "frontend-demo" in Phase 1 — nothing leaves the browser. */
  mode: "frontend-demo";
  message: string;
}

/**
 * Contract the web app (and the future mobile app) codes against.
 * Phase 1 ships a browser-only demo implementation; Phase 2 swaps in a real API client.
 */
export interface AuthService {
  getSession(): AuthSession;
  subscribe(listener: () => void): () => void;
  signIn(credentials: LoginCredentials): Promise<AuthSession>;
  register(payload: RegisterPayload): Promise<AuthSession>;
  requestPasswordReset(payload: ForgotPasswordPayload): Promise<DemoActionResult>;
  resetPassword(payload: ResetPasswordPayload): Promise<DemoActionResult>;
  signOut(): Promise<void>;
}
