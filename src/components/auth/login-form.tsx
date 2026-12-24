"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { validateLoginForm } from "@/core/logic/auth";
import { authService } from "@/core/services";
import { safeNextPath } from "@/lib/safe-next";
import { PasswordInput } from "./password-input";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = validateLoginForm(email, password);
    setErrors(result.errors);
    if (!result.valid) return;
    setPending(true);
    await authService.signIn({ email, password, rememberMe: remember });
    router.push(safeNextPath(params.get("next"), "/dashboard"));
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      <Field id="login-email" label="Email" error={errors.email}>
        <Input id="login-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} invalid={Boolean(errors.email)} placeholder="you@example.com" />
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
        <PasswordInput id="login-password" name="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} invalid={Boolean(errors.password)} />
      </Field>
      <label className="flex items-center gap-3 text-sm text-fog">
        <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="size-4 accent-ember" />
        Keep me signed in on this device
      </label>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Opening demo session…" : "Login (demo)"}
      </Button>
    </form>
  );
}
