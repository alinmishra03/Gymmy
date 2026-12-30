"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { validateResetPasswordForm } from "@/core/logic/auth";
import { authService } from "@/core/services";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/web-api";
import { PasswordInput } from "./password-input";

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token")?.trim() ?? "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!token) {
      setFormError("A valid reset token is required. Please use the link from your password reset email.");
      return;
    }

    const result = validateResetPasswordForm(password, confirmPassword);
    setErrors(result.errors);
    if (!result.valid) return;

    setPending(true);
    try {
      const response = await authService.resetPassword({
        token,
        password,
        confirmPassword,
      });
      setMessage(response.message);
    } catch (err) {
      const serverFieldErrors = getApiFieldErrors(err, {
        newPassword: "password",
        confirmNewPassword: "confirmPassword",
      });
      if (Object.keys(serverFieldErrors).length > 0) {
        setErrors((current) => ({ ...current, ...serverFieldErrors }));
      }
      setFormError(getApiErrorMessage(err, "Reset link is invalid or expired. Please request a new one."));
    } finally {
      setPending(false);
    }
  };

  if (message) {
    return (
      <div role="status" className="border hairline bg-coal p-6">
        <ShieldCheck aria-hidden className="size-7 text-ember" />
        <h2 className="mt-4 text-lg font-semibold text-bone">Password updated</h2>
        <p className="mt-2 text-sm leading-relaxed text-fog">{message}</p>
        <ButtonLink href="/login" className="mt-5">
          Back to login
        </ButtonLink>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      {formError ? (
        <p role="alert" className="border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {formError}
        </p>
      ) : null}
      <Field id="reset-password" label="New password" error={errors.password} hint="At least 12 characters.">
        <PasswordInput
          id="reset-password"
          name="new-password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          invalid={Boolean(errors.password)}
        />
      </Field>
      <Field id="reset-confirm" label="Confirm new password" error={errors.confirmPassword}>
        <PasswordInput
          id="reset-confirm"
          name="confirm-password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          invalid={Boolean(errors.confirmPassword)}
        />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Updating password…" : "Update password"}
      </Button>
    </form>
  );
}
