"use client";

import { useState } from "react";
import { MailCheck } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { validateEmail } from "@/core/logic/auth";
import { authService } from "@/core/services";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [message, setMessage] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const emailError = validateEmail(email);
    setError(emailError ?? undefined);
    if (emailError) return;
    const result = await authService.requestPasswordReset({ email });
    setMessage(result.message);
  };

  if (message) {
    return (
      <div role="status" className="border hairline bg-coal p-6">
        <MailCheck aria-hidden className="size-7 text-ember" />
        <h2 className="mt-4 text-lg font-semibold text-bone">Request checked</h2>
        <p className="mt-2 text-sm leading-relaxed text-fog">{message}</p>
        <p className="mt-2 text-sm leading-relaxed text-fog">
          You can still preview the next step of the flow below.
        </p>
        <ButtonLink href="/reset-password?token=preview" variant="outline" className="mt-5">
          Preview reset screen
        </ButtonLink>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      <Field id="forgot-email" label="Email" error={error}>
        <Input id="forgot-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} invalid={Boolean(error)} placeholder="you@example.com" />
      </Field>
      <Button type="submit" size="lg" className="w-full">
        Send reset link (preview)
      </Button>
    </form>
  );
}
