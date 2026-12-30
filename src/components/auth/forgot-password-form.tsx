"use client";

import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { validateEmail } from "@/core/logic/auth";
import { authService, type AuthActionResult } from "@/core/services";
import { getApiErrorMessage } from "@/lib/web-api";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<AuthActionResult | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const emailError = validateEmail(email);
    setError(emailError ?? undefined);
    if (emailError) return;

    setPending(true);
    try {
      const response = await authService.requestPasswordReset({ email });
      setResult(response);
    } catch (err) {
      setFormError(getApiErrorMessage(err, "Unable to process password reset request."));
    } finally {
      setPending(false);
    }
  };

  if (result) {
    return (
      <div role="status" className="border hairline bg-coal p-6">
        <MailCheck aria-hidden className="size-7 text-ember" />
        <h2 className="mt-4 text-lg font-semibold text-bone">Reset request received</h2>
        <p className="mt-2 text-sm leading-relaxed text-fog">{result.message}</p>
        {result.emailDelivery && !result.emailDelivery.configured ? (
          <p className="mt-2 text-xs leading-relaxed text-amber-200/90">
            Note: Email delivery is currently not configured on the backend environment.
          </p>
        ) : null}
        <ButtonLink href="/login" variant="outline" className="mt-5">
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
      <Field id="forgot-email" label="Email" error={error}>
        <Input
          id="forgot-email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          invalid={Boolean(error)}
          placeholder="you@example.com"
        />
      </Field>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Sending request…" : "Send reset link"}
      </Button>
    </form>
  );
}
