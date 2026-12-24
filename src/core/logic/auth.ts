export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  if (!email.trim()) return "Please enter your email address.";
  if (!EMAIL_PATTERN.test(email.trim())) {
    return "Please enter a valid email address.";
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return "Please enter a password.";
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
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
  }
  const emailErr = validateEmail(input.email);
  if (emailErr) errors.email = emailErr;
  const pwdErr = validatePassword(input.password);
  if (pwdErr) errors.password = pwdErr;
  if (input.confirmPassword !== input.password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  if (!input.acceptTerms) {
    errors.acceptTerms = "Please confirm you understand this is a frontend preview.";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateResetPasswordForm(
  password: string,
  confirmPassword: string
): ValidationResult {
  const errors: Record<string, string> = {};
  const pwdErr = validatePassword(password);
  if (pwdErr) errors.password = pwdErr;
  if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match.";
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
