import {
  AuthSession,
  ForgotPasswordPayload,
  LoginCredentials,
  RegisterPayload,
  ResetPasswordPayload,
} from "../models/user";

export interface EmailDeliverySummary {
  channel: "resend" | "local_dev_outbox" | "unconfigured";
  configured: boolean;
  sent: boolean;
  message?: string;
}

export interface AuthActionResult {
  ok: boolean;
  mode: "api" | "frontend-demo";
  message: string;
  emailDelivery?: EmailDeliverySummary;
}

export type DemoActionResult = AuthActionResult;

export interface AuthService {
  getSession(): AuthSession;
  subscribe(listener: () => void): () => void;
  hydrateSession?(): Promise<AuthSession>;
  signIn(credentials: LoginCredentials): Promise<AuthSession>;
  register(payload: RegisterPayload): Promise<AuthSession>;
  requestPasswordReset(payload: ForgotPasswordPayload): Promise<AuthActionResult>;
  resetPassword(payload: ResetPasswordPayload): Promise<AuthActionResult>;
  signOut(): Promise<void>;
}
