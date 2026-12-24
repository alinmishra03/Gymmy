"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";
import { Field, Input, inputClass } from "@/components/ui/field";
import { SITE_CONFIG } from "@/core/config/site";
import { validateEmail } from "@/core/logic/auth";
import { cn } from "@/lib/cn";

const TOPICS = ["General question", "Workout programs", "Nutrition guides", "Subscription and trial", "Something else"];

export function ContactForm() {
  const [values, setValues] = useState({ name: "", email: "", topic: TOPICS[0], message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const set = (key: keyof typeof values) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setValues((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name.";
    const emailError = validateEmail(values.email);
    if (emailError) next.email = emailError;
    if (values.message.trim().length < 10) next.message = "Please write at least a short message.";
    setErrors(next);
    if (Object.keys(next).length === 0) setDone(true);
  };

  if (done) {
    return (
      <div className="border hairline bg-coal p-6 sm:p-10" role="status">
        <CheckCircle2 aria-hidden className="size-8 text-ember" />
        <h2 className="display mt-5 text-4xl text-bone">Form checked — not sent</h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-fog">
          Your message passed validation, but this preview is not connected to an email service, so nothing was
          delivered. Until messaging is live, please write to{" "}
          <a href={"mailto:" + SITE_CONFIG.supportEmail} className="text-bone underline decoration-ember underline-offset-4">
            {SITE_CONFIG.supportEmail}
          </a>
          .
        </p>
        <Button
          variant="outline"
          className="mt-7"
          onClick={() => {
            setDone(false);
            setValues({ name: "", email: "", topic: TOPICS[0], message: "" });
          }}
        >
          Write another message
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="border hairline bg-coal p-6 sm:p-10">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name}>
          <Input id="contact-name" name="name" autoComplete="name" value={values.name} onChange={set("name")} invalid={Boolean(errors.name)} />
        </Field>
        <Field id="contact-email" label="Email" error={errors.email}>
          <Input id="contact-email" name="email" type="email" autoComplete="email" value={values.email} onChange={set("email")} invalid={Boolean(errors.email)} />
        </Field>
        <Field id="contact-topic" label="Topic" className="sm:col-span-2">
          <select id="contact-topic" name="topic" value={values.topic} onChange={set("topic")} className={inputClass}>
            {TOPICS.map((topic) => (
              <option key={topic}>{topic}</option>
            ))}
          </select>
        </Field>
        <Field id="contact-message" label="Message" error={errors.message} className="sm:col-span-2">
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            value={values.message}
            onChange={set("message")}
            aria-invalid={Boolean(errors.message) || undefined}
            aria-describedby={errors.message ? "contact-message-error" : undefined}
            className={cn(inputClass, "h-auto resize-y py-3 leading-relaxed")}
          />
        </Field>
      </div>
      <DemoNotice className="mt-6">
        This form validates your input but does not send anything yet. Messaging is connected in a later phase.
      </DemoNotice>
      <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto">
        Check message
      </Button>
    </form>
  );
}
