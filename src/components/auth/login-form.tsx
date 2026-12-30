"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { validateLoginForm } from "@/core/logic/auth";
import { authService } from "@/core/services";
import { getAdminPortalUrl } from "@/lib/backend-config";
import { safeNextPath } from "@/lib/safe-next";
import { getApiErrorMessage } from "@/lib/web-api";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const registeredNotice =
    params.get("registered") === "1"
      ? "Account created. Log in with your email and password to access your member dashboard."
      : null;

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const result = validateLoginForm(email, password);
    setErrors(result.errors);
    if (!result.valid) return;

    setPending(true);
    try {
      const session = await authService.signIn({ email, password, rememberMe: remember });
      if (!session.isAuthenticated || !session.user) {
        setFormError("Unable to establish an authenticated session. Please try again.");
        return;
      }
      if (session.user.role !== "member") {
        window.location.href = getAdminPortalUrl();
        return;
      }
      router.push(safeNextPath(params.get("next"), "/dashboard"));
    } catch (err) {
      setFormError(getApiErrorMessage(err, "Unable to log in. Please check your credentials."));
    } finally {
      setPending(false);
    }
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      {registeredNotice && !formError ? (
        <p role="status" className="border border-ember/40 bg-ember/[0.08] px-4 py-3 text-sm text-bone">
          {registeredNotice}
        </p>
      ) : null}
      {formError ? (
        <p role="alert" className="border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {formError}
        </p>
      ) : null}
      <Field id="login-email" label="Email" error={errors.email}>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          invalid={Boolean(errors.email)}
          placeholder="you@example.com"
        />
      </Field>
      <Field
        id="login-password"
        label="Password"
        error={errors.password}
        action={
          <Link href="/forgot-password" className="text-xs text-fog underline underline-offset-4 hover:text-bone">
            Forgot password?
          </Link>
        }
      >
        <PasswordInput
          id="login-password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          invalid={Boolean(errors.password)}
        />
      </Field>
      <label className="flex items-center gap-3 text-sm text-fog">
        <input
          type="checkbox"
          checked={remember}
          onChange={(event) => setRemember(event.target.checked)}
          className="size-4 accent-ember"
        />
        Keep me signed in on this device
      </label>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing in…" : "Login"}
      </Button>
    </form>
  );
}
