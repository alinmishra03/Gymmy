import { AccountStatus, UserProfile, UserRole } from "../models/user";

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return "Please enter your email address.";
  if (trimmed.length > 254 || !EMAIL_PATTERN.test(trimmed)) {
    return "Please enter a valid email address.";
  }
  return null;
}

export function validatePassword(password: string, minLength = 8): string | null {
  if (!password) return "Please enter a password.";
  if (password.length < minLength) {
    return `Password must be at least ${minLength} characters long.`;
  }
  if (password.length > 128) {
    return "Password must not exceed 128 characters.";
  }
  if (password.trim().length === 0) {
    return "Password cannot be only whitespace.";
  }
  if (new Set(password).size < 4) {
    return "Password is too repetitive; please choose a stronger password.";
  }
  return null;
}

export function validateLoginForm(email: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};
  const emailErr = validateEmail(email);
  if (emailErr) errors.email = emailErr;
  if (!password) errors.password = "Please enter your password.";
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateRegisterForm(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.fullName.trim().length < 2) {
    errors.fullName = "Please enter your full name.";
  } else if (input.fullName.trim().length > 100) {
    errors.fullName = "Full name must not exceed 100 characters.";
  }
  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;
  const pwdErr = validatePassword(input.password, 8);
  if (pwdErr) errors.password = pwdErr;
  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  if (!input.acceptTerms) {
    errors.acceptTerms = "Please accept the terms and health disclaimer to continue.";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateResetPasswordForm(
  password: string,
  confirmPassword: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const pwdErr = validatePassword(password, 12);
  if (pwdErr) errors.password = pwdErr;
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "");
  return letters.join("") || "G";
}

export function formatMemberSince(isoDate?: string | null): string {
  if (!isoDate) return "Member";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Member";
  return parsed.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export interface BackendUserDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  accountStatus: AccountStatus;
  emailVerified: boolean;
  fitnessLevel?: "Beginner" | "Intermediate" | "Advanced";
  preferredEnvironment?: "Gym" | "Home" | "Hybrid";
  weeklyGoalSessions?: number;
  createdAt?: string;
}

export function mapBackendUserToProfile(dto: BackendUserDto): UserProfile {
  return {
    id: dto.id,
    fullName: dto.name,
    email: dto.email,
    role: dto.role,
    accountStatus: dto.accountStatus,
    emailVerified: dto.emailVerified,
    fitnessLevel: dto.fitnessLevel ?? "Beginner",
    preferredEnvironment: dto.preferredEnvironment ?? "Hybrid",
    weeklyGoalSessions: dto.weeklyGoalSessions ?? 3,
    memberSinceLabel: formatMemberSince(dto.createdAt),
    avatarInitials: initialsFromName(dto.name),
    createdAt: dto.createdAt,
  };
}
