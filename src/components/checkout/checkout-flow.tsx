"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Check, CheckCircle2, CreditCard, Lock } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";
import { DEFAULT_PRICING_CONFIG } from "@/core/config/pricing";
import { formatPlanPrice, formatPlanPriceWithDuration, getPlanById } from "@/core/logic/subscription";
import { PlanId } from "@/core/models/subscription";
import { cn } from "@/lib/cn";
import { useHydrated, useSession } from "@/lib/use-session";

export function CheckoutFlow() {
  const params = useSearchParams();
  const session = useSession();
  const hydrated = useHydrated();
  const fallbackPlan = DEFAULT_PRICING_CONFIG.find((plan) => plan.featured) ?? DEFAULT_PRICING_CONFIG[0];
  const initial = getPlanById(DEFAULT_PRICING_CONFIG, params.get("plan")) ?? fallbackPlan;
  const [planId, setPlanId] = useState<PlanId>(initial.id);
  const [confirmed, setConfirmed] = useState(false);
  const plan = getPlanById(DEFAULT_PRICING_CONFIG, planId) ?? fallbackPlan;

  if (!hydrated) {
    return <div className="h-80 animate-pulse border hairline bg-coal" aria-hidden />;
  }

  if (!session.isAuthenticated) {
    const next = encodeURIComponent("/checkout?plan=" + planId);
    return (
      <div className="mx-auto max-w-xl border hairline bg-coal p-6 text-center sm:p-10">
        <Lock aria-hidden className="mx-auto size-8 text-ember" />
        <h2 className="display mt-5 text-4xl text-bone sm:text-5xl">Log in to continue</h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-fog">
          You need a Gymmy account before starting a free trial or choosing a subscription.
        </p>
        <div className="mt-8 grid gap-3 xs:grid-cols-2">
          <ButtonLink href={"/login?next=" + next}>Login</ButtonLink>
          <ButtonLink href={"/register?next=" + next} variant="outline">
            Create account
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="mx-auto max-w-xl border hairline bg-coal p-6 text-center sm:p-10" role="status">
        <CheckCircle2 aria-hidden className="mx-auto size-10 text-ember" />
        <h2 className="display mt-5 text-4xl text-bone sm:text-5xl">Trial preview complete</h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-fog">
          You selected the {plan.name} plan. Checkout is not live yet, so this was a preview only: no subscription was created, no payment
          details were collected, and nothing was charged.
        </p>
        <div className="mt-8 grid gap-3 xs:grid-cols-2">
          <ButtonLink href="/dashboard">Open dashboard</ButtonLink>
          <ButtonLink href="/programs" variant="outline">
            Browse programs
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
      <div>
        <fieldset>
          <legend className="display text-3xl text-bone">1. Choose your plan</legend>
          <div className="mt-5 space-y-3">
            {DEFAULT_PRICING_CONFIG.map((option) => {
              const selected = option.id === planId;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-4 border p-4 transition-colors sm:p-5",
                    selected ? "border-ember bg-graphite" : "border-line bg-coal hover:border-bone/30"
                  )}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={option.id}
                    checked={selected}
                    onChange={() => setPlanId(option.id)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember",
                      selected ? "border-ember bg-ember text-ink" : "border-smoke"
                    )}
                  >
                    {selected ? <Check className="size-3" strokeWidth={3} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-bone">{option.name}</span>
                    <span className="block text-xs text-fog">{option.durationLabel}</span>
                  </span>
                  <span className="text-right font-display text-xl font-bold text-bone uppercase">{formatPlanPrice(option)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-10">
          <h2 className="display text-3xl text-bone">2. Payment</h2>
          <div className="mt-5 flex gap-4 border border-dashed border-line bg-coal p-5">
            <CreditCard aria-hidden className="mt-0.5 size-5 shrink-0 text-smoke" />
            <p className="text-sm leading-relaxed text-fog">
              <strong className="font-semibold text-bone">No payment gateway is connected. </strong>
              Card entry will appear here once billing is live. This preview does not ask for or store payment details.
            </p>
          </div>
        </div>
      </div>

      <aside className="self-start border hairline bg-coal p-6 sm:p-8 lg:sticky lg:top-24">
        <h2 className="eyebrow text-smoke">Order summary</h2>
        <p className="display mt-4 text-4xl text-bone">{plan.name}</p>
        <p className="mt-2 text-sm leading-relaxed text-fog">{plan.tagline}</p>
        <dl className="mt-6 space-y-3 border-y hairline py-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Account</dt>
            <dd className="min-w-0 truncate text-bone">{session.user?.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Billing period</dt>
            <dd className="text-bone">{plan.durationLabel}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Free trial</dt>
            <dd className="text-bone">{plan.trialDays} days</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Price after trial</dt>
            <dd className="text-right text-bone">{formatPlanPriceWithDuration(plan)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Due today</dt>
            <dd className="font-semibold text-bone">Nothing (preview)</dd>
          </div>
        </dl>
        <Button size="lg" className="mt-6 w-full" onClick={() => setConfirmed(true)}>
          Start trial preview
        </Button>
        <DemoNotice className="mt-5">
          Pressing the button completes a preview only. No subscription, charge, or email is created.
        </DemoNotice>
        <p className="mt-5 text-xs text-smoke">
          Not you?{" "}
          <Link href="/login" className="text-fog underline underline-offset-4 hover:text-bone">
            Switch account
          </Link>
        </p>
      </aside>
    </div>
  );
}
