"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { PlanCards } from "@/components/pricing/plan-cards";
import { Panel } from "@/components/console/primitives";
import { Button } from "@/components/ui/button";
import { DemoNotice } from "@/components/ui/demo-notice";
import { Field, Input } from "@/components/ui/field";
import { formatPlanPrice } from "@/core/logic/subscription";
import { SubscriptionPlan } from "@/core/models/subscription";

export function PricingEditor({ plans }: { plans: SubscriptionPlan[] }) {
  const [draft, setDraft] = useState(plans);
  const dirty = draft !== plans;

  const setPrice = (id: string, raw: string) => {
    const parsed = raw === "" ? null : Number(raw);
    const priceAmount = parsed === null || Number.isNaN(parsed) || parsed < 0 ? null : parsed;
    setDraft((current) =>
      current.map((plan) => (plan.id === id ? { ...plan, pricing: { ...plan.pricing, priceAmount } } : plan))
    );
  };

  return (
    <div className="space-y-8">
      <Panel
        title="Plan prices"
        description="Leave a field empty to preview a plan without a price"
        action={
          <Button variant="ghost" size="sm" disabled={!dirty} onClick={() => setDraft(plans)}>
            <RotateCcw aria-hidden className="size-3.5" />
            Reset
          </Button>
        }
      >
        <div className="grid gap-6 md:grid-cols-3">
          {draft.map((plan) => (
            <div key={plan.id} className="min-w-0">
              <Field
                id={"price-" + plan.id}
                label={plan.name + " (" + plan.pricing.currencyCode + ")"}
                hint={"Shown as: " + formatPlanPrice(plan) + " · " + plan.durationLabel}
              >
                <Input
                  id={"price-" + plan.id}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  placeholder={plan.pricing.displayPlaceholder}
                  value={plan.pricing.priceAmount ?? ""}
                  onChange={(event) => setPrice(plan.id, event.target.value)}
                />
              </Field>
            </div>
          ))}
        </div>
        <DemoNotice className="mt-6">
          Values typed here only update the preview below. They are not saved and do not change the public pricing page;
          real prices are set in the central pricing config.
        </DemoNotice>
      </Panel>

      <section aria-labelledby="pricing-preview">
        <h2 id="pricing-preview" className="display text-3xl text-bone">Card preview</h2>
        <div className="mt-6 lg:py-4">
          <PlanCards plans={draft} headingLevel="h3" />
        </div>
      </section>
    </div>
  );
}
