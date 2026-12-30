"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { validateRegisterForm } from "@/core/logic/auth";
import { authService } from "@/core/services";
import { safeNextPath } from "@/lib/safe-next";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/web-api";
import { PasswordInput } from "./password-input";

export function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const set = (key: "fullName" | "email" | "password" | "confirmPassword") => (
    event: React.ChangeEvent<HTMLInputElement>
  ) => setValues((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const result = validateRegisterForm(values);
    setErrors(result.errors);
    if (!result.valid) return;

    setPending(true);
    try {
      await authService.register(values);
      const nextParam = safeNextPath(params.get("next"), "");
      const query = nextParam ? `?registered=1&next=${encodeURIComponent(nextParam)}` : "?registered=1";
      router.push(`/login${query}`);
    } catch (err) {
      const serverFieldErrors = getApiFieldErrors(err, { name: "fullName" });
      if (Object.keys(serverFieldErrors).length > 0) {
        setErrors((current) => ({ ...current, ...serverFieldErrors }));
      }
      setFormError(getApiErrorMessage(err, "Unable to create your account right now."));
    } finally {
      setPending(false);
    }
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      {formError ? (
        <p role="alert" className="border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {formError}
        </p>
      ) : null}
      <Field id="register-name" label="Full name" error={errors.fullName}>
        <Input
          id="register-name"
          name="name"
          autoComplete="name"
          value={values.fullName}
          onChange={set("fullName")}
          invalid={Boolean(errors.fullName)}
        />
      </Field>
      <Field id="register-email" label="Email" error={errors.email}>
        <Input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={set("email")}
          invalid={Boolean(errors.email)}
          placeholder="you@example.com"
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="register-password" label="Password" error={errors.password} hint="At least 8 characters.">
          <PasswordInput
            id="register-password"
            name="new-password"
            autoComplete="new-password"
            value={values.password}
            onChange={set("password")}
            invalid={Boolean(errors.password)}
          />
        </Field>
        <Field id="register-confirm" label="Confirm password" error={errors.confirmPassword}>
          <PasswordInput
            id="register-confirm"
            name="confirm-password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={set("confirmPassword")}
            invalid={Boolean(errors.confirmPassword)}
          />
        </Field>
      </div>
      <div>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-fog">
          <input
            type="checkbox"
            checked={values.acceptTerms}
            onChange={(event) => setValues((current) => ({ ...current, acceptTerms: event.target.checked }))}
            aria-invalid={Boolean(errors.acceptTerms) || undefined}
            className="mt-1 size-4 shrink-0 accent-ember"
          />
          I accept the terms of service and acknowledge Gymmy provides general fitness and nutrition education, not medical advice.
        </label>
        {errors.acceptTerms ? (
          <p role="alert" className="mt-2 text-xs text-red-300">
            {errors.acceptTerms}
          </p>
        ) : null}
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
    </form>
  );
}
