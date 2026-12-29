"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { validateResetPasswordForm } from "@/core/logic/auth";
import { authService } from "@/core/services";
import { PasswordInput } from "./password-input";

export function ResetPasswordForm() {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = validateResetPasswordForm(password, confirmPassword);
    setErrors(result.errors);
    if (!result.valid) return;
    const response = await authService.resetPassword({
      token: params.get("token") ?? "preview",
      password,
      confirmPassword,
    });
    setMessage(response.message);
  };

  if (message) {
    return (
      <div role="status" className="border hairline bg-coal p-6">
        <ShieldCheck aria-hidden className="size-7 text-ember" />
        <h2 className="mt-4 text-lg font-semibold text-bone">Form checked</h2>
        <p className="mt-2 text-sm leading-relaxed text-fog">{message}</p>
        <ButtonLink href="/login" className="mt-5">
          Back to login
        </ButtonLink>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      <Field id="reset-password" label="New password" error={errors.password} hint="At least 8 characters.">
        <PasswordInput id="reset-password" name="new-password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} invalid={Boolean(errors.password)} />
      </Field>
      <Field id="reset-confirm" label="Confirm new password" error={errors.confirmPassword}>
        <PasswordInput id="reset-confirm" name="confirm-password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} invalid={Boolean(errors.confirmPassword)} />
      </Field>
      <Button type="submit" size="lg" className="w-full">
        Update password (preview)
      </Button>
    </form>
  );
}
