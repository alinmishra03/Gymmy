"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Panel, Switch } from "@/components/console/primitives";
import { SubscriptionStatusBadge } from "@/components/console/status";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";
import { formatPlanPrice, formatPlanPriceWithDuration, getPlanById } from "@/core/logic/subscription";
import { ActiveSubscriptionSummary, PlanId, SubscriptionPlan, SubscriptionStatus } from "@/core/models/subscription";
import { cn } from "@/lib/cn";

export function SubscriptionManager({
  subscription,
  plans,
}: {
  subscription: ActiveSubscriptionSummary;
  plans: SubscriptionPlan[];
}) {
  const [planId, setPlanId] = useState<PlanId>(subscription.planId);
  const [autoRenew, setAutoRenew] = useState(subscription.autoRenew);
  const [status, setStatus] = useState<SubscriptionStatus>(subscription.status);
  const plan = getPlanById(plans, planId) ?? plans[0];
  const cancelled = status === "cancelled";

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
      <Panel title="Current plan" action={<SubscriptionStatusBadge status={status} />}>
        <p className="display text-5xl text-bone">{plan.name}</p>
        <p className="mt-2 text-sm leading-relaxed text-fog">{plan.tagline}</p>
        <dl className="mt-6 space-y-3 border-y hairline py-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Billing period</dt>
            <dd className="text-bone">{plan.durationLabel}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Trial remaining</dt>
            <dd className="text-bone">{cancelled ? "—" : (subscription.trialDaysRemaining ?? 0) + " days"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Price after trial</dt>
            <dd className="text-right text-bone">{formatPlanPriceWithDuration(plan)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="shrink-0 text-fog">Next charge</dt>
            <dd className="text-right text-bone">{cancelled ? "None" : subscription.renewalDateLabel}</dd>
          </div>
        </dl>
        <div className="mt-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-bone">Auto-renew</p>
            <p className="text-xs text-smoke">Continue on this plan when the period ends</p>
          </div>
          <Switch checked={autoRenew && !cancelled} onChange={setAutoRenew} label="Auto-renew" />
        </div>
        <div className="mt-6">
          {cancelled ? (
            <Button variant="outline" size="sm" onClick={() => setStatus("trialing")}>
              Resume trial
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setStatus("cancelled")}>
              Cancel trial
            </Button>
          )}
        </div>
        <DemoNotice className="mt-6">
          Changes on this page update the screen only. No subscription exists and nothing is billed.
        </DemoNotice>
      </Panel>

      <Panel title="Change plan" description="Every plan includes the same free trial">
        <fieldset disabled={cancelled} className="space-y-3 disabled:opacity-50">
          <legend className="sr-only">Choose a plan</legend>
          {plans.map((option) => {
            const selected = option.id === planId;
            return (
              <label
                key={option.id}
                className={cn(
                  "flex cursor-pointer gap-4 border p-4 transition-colors sm:p-5",
                  selected ? "border-ember bg-graphite" : "border-line hover:border-bone/30"
                )}
              >
                <input type="radio" name="plan" checked={selected} onChange={() => setPlanId(option.id)} className="peer sr-only" />
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember",
                    selected ? "border-ember bg-ember text-ink" : "border-smoke"
                  )}
                >
                  {selected ? <Check className="size-3" strokeWidth={3} /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <span className="text-base font-semibold text-bone">
                      {option.name} <span className="font-normal text-smoke">· {option.durationLabel}</span>
                    </span>
                    <span className="font-display text-xl font-bold text-bone uppercase">{formatPlanPrice(option)}</span>
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-fog">{option.tagline}</span>
                </span>
              </label>
            );
          })}
        </fieldset>
      </Panel>
    </div>
  );
}
