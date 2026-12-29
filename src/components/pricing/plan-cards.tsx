import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { DEFAULT_PRICING_CONFIG } from "@/core/config/pricing";
import { formatPlanDuration, formatPlanPrice } from "@/core/logic/subscription";
import { SubscriptionPlan } from "@/core/models/subscription";
import { cn } from "@/lib/cn";

interface PlanCardsProps {
  plans?: SubscriptionPlan[];
  headingLevel?: "h2" | "h3";
}

/** Subscription cards. Prices come only from the central pricing config. */
export function PlanCards({ plans = DEFAULT_PRICING_CONFIG, headingLevel: Heading = "h3" }: PlanCardsProps) {
  return (
    <div className="@container">
    <ul className="grid gap-5 @4xl:grid-cols-3 @4xl:gap-0">
      {plans.map((plan) => (
        <li
          key={plan.id}
          className={cn(
            "relative flex flex-col border bg-coal p-6 sm:p-8",
            plan.featured
              ? "z-10 border-ember bg-graphite @4xl:-my-4 @4xl:py-12"
              : "hairline @4xl:first:border-r-0 @4xl:last:border-l-0"
          )}
        >
          <div className="flex min-h-6 items-center justify-between gap-3">
            <p className="eyebrow text-smoke">{plan.durationLabel}</p>
            {plan.badge ? (
              <span
                className={cn(
                  "font-mono text-[10px] font-medium tracking-[0.14em] uppercase",
                  plan.featured ? "bg-ember px-2 py-1 text-ink" : "text-fog"
                )}
              >
                {plan.badge}
              </span>
            ) : null}
          </div>

          <Heading className="display mt-5 text-5xl text-bone">{plan.name}</Heading>
          <p className="mt-3 min-h-10 text-sm leading-relaxed text-fog">{plan.tagline}</p>

          <div className="mt-7 border-y hairline py-5">
            <p className="font-display text-4xl leading-none font-bold text-bone uppercase">
              {formatPlanPrice(plan)}
              {plan.pricing.priceAmount !== null ? (
                <span className="font-sans text-sm font-normal text-fog normal-case"> {formatPlanDuration(plan)}</span>
              ) : null}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-smoke">{plan.pricing.billingNote}</p>
          </div>

          <ul className="mt-6 flex-1 space-y-3">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-3 text-sm leading-relaxed text-fog">
                <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ember" />
                {feature}
              </li>
            ))}
          </ul>

          <ButtonLink
            href={"/checkout?plan=" + plan.id}
            variant={plan.featured ? "primary" : "outline"}
            className="mt-8 w-full"
            aria-label={"Subscribe to the " + plan.name + " plan"}
          >
            Subscribe
          </ButtonLink>
          <p className="mt-3 text-center text-xs text-smoke">
            Includes a {plan.trialDays}-day free trial
          </p>
        </li>
      ))}
    </ul>
    </div>
  );
}
