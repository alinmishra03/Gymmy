"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, inputClass } from "@/components/ui/field";
import { SITE_CONFIG } from "@/core/config/site";
import { validateEmail } from "@/core/logic/auth";
import { cn } from "@/lib/cn";
import { memberApi } from "@/lib/member-api";
import { getApiErrorMessage } from "@/lib/web-api";

const TOPIC_OPTIONS: Array<{ label: string; type: "general" | "program" | "membership" | "support" }> = [
  { label: "General question", type: "general" },
  { label: "Workout programs", type: "program" },
  { label: "Nutrition guides", type: "general" },
  { label: "Subscription and trial", type: "membership" },
  { label: "Account or technical support", type: "support" },
];

export function ContactForm() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    topic: TOPIC_OPTIONS[0].label,
    subject: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const set = (key: keyof typeof values) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => setValues((current) => ({ ...current, [key]: event.target.value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const next: Record<string, string> = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name.";
    const emailError = validateEmail(values.email);
    if (emailError) next.email = emailError;
    if (values.message.trim().length < 10) next.message = "Please write at least 10 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const selected = TOPIC_OPTIONS.find((item) => item.label === values.topic) ?? TOPIC_OPTIONS[0];
    const subject = values.subject.trim() || values.topic;

    setPending(true);
    try {
      const res = await memberApi.submitContactEnquiry({
        type: selected.type,
        name: values.name.trim(),
        email: values.email.trim(),
        subject,
        message: values.message.trim(),
      });
      setReference(res.enquiry?.reference ?? "Submitted");
    } catch (err) {
      setFormError(getApiErrorMessage(err, "Unable to send your message right now."));
    } finally {
      setPending(false);
    }
  };

  if (reference) {
    return (
      <div className="border hairline bg-coal p-6 sm:p-10" role="status">
        <CheckCircle2 aria-hidden className="size-8 text-ember" />
        <h2 className="display mt-5 text-4xl text-bone">Enquiry received</h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-fog">
          Your message has been logged with our team (reference{" "}
          <span className="font-mono text-bone">{reference}</span>). For urgent follow-ups you can also reach{" "}
          <a href={"mailto:" + SITE_CONFIG.supportEmail} className="text-bone underline decoration-ember underline-offset-4">
            {SITE_CONFIG.supportEmail}
          </a>
          .
        </p>
        <Button
          variant="outline"
          className="mt-7"
          onClick={() => {
            setReference(null);
            setValues({ name: "", email: "", topic: TOPIC_OPTIONS[0].label, subject: "", message: "" });
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="border hairline bg-coal p-6 sm:p-10">
      {formError ? (
        <p role="alert" className="mb-5 border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {formError}
        </p>
      ) : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="contact-name" label="Name" error={errors.name}>
          <Input id="contact-name" name="name" autoComplete="name" value={values.name} onChange={set("name")} invalid={Boolean(errors.name)} />
        </Field>
        <Field id="contact-email" label="Email" error={errors.email}>
          <Input id="contact-email" name="email" type="email" autoComplete="email" value={values.email} onChange={set("email")} invalid={Boolean(errors.email)} />
        </Field>
        <Field id="contact-topic" label="Topic">
          <select id="contact-topic" name="topic" value={values.topic} onChange={set("topic")} className={inputClass}>
            {TOPIC_OPTIONS.map((topic) => (
              <option key={topic.label}>{topic.label}</option>
            ))}
          </select>
        </Field>
        <Field id="contact-subject" label="Subject (optional)">
          <Input id="contact-subject" name="subject" value={values.subject} onChange={set("subject")} placeholder="Short summary" />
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
      <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
