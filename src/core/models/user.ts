export type UserRole = "member" | "admin" | "super_admin";

export type AccountStatus = "active" | "suspended" | "pending_verification" | "deleted";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  accountStatus?: AccountStatus;
  emailVerified?: boolean;
  fitnessLevel: "Beginner" | "Intermediate" | "Advanced";
  preferredEnvironment: "Gym" | "Home" | "Hybrid";
  weeklyGoalSessions: number;
  memberSinceLabel: string;
  avatarInitials: string;
  createdAt?: string;
}

export interface AuthSession {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loading?: boolean;
  restrictedSession?: boolean;
  verificationRequired?: boolean;
  mode: "api" | "frontend-demo";
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  token: string;
  password: string;
  confirmPassword: string;
}
