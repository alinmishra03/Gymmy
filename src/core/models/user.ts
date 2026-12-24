export type UserRole = "member" | "admin";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  fitnessLevel: "Beginner" | "Intermediate" | "Advanced";
  preferredEnvironment: "Gym" | "Home" | "Hybrid";
  weeklyGoalSessions: number;
  memberSinceLabel: string;
  avatarInitials: string;
}

export interface AuthSession {
  user: UserProfile | null;
  isAuthenticated: boolean;
  mode: "frontend-demo";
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
