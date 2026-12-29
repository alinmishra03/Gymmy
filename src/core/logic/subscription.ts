import { PlanId, SubscriptionPlan } from "../models/subscription";

export function formatPlanPrice(plan: SubscriptionPlan): string {
  if (plan.pricing.priceAmount === null) {
    return plan.pricing.displayPlaceholder;
  }
  const { currencySymbol, priceAmount } = plan.pricing;
  const amount = priceAmount.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(priceAmount) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return currencySymbol + amount;
}

/** Duration wording shown next to a price, e.g. "for 3 months". */
export function formatPlanDuration(plan: SubscriptionPlan): string {
  return "for " + plan.durationLabel.toLowerCase();
}

/** Price with its billing duration, e.g. "₹999 for 3 months". */
export function formatPlanPriceWithDuration(plan: SubscriptionPlan): string {
  return plan.pricing.priceAmount === null
    ? formatPlanPrice(plan)
    : formatPlanPrice(plan) + " " + formatPlanDuration(plan);
}

export function getPlanPriceLabel(plans: SubscriptionPlan[], id: PlanId): string {
  const plan = getPlanById(plans, id);
  return plan ? formatPlanPriceWithDuration(plan) : "—";
}

export function getPlanById(
  plans: SubscriptionPlan[],
  id: string | null | undefined
): SubscriptionPlan | undefined {
  if (!id) return undefined;
  return plans.find((plan) => plan.id === id);
}

export function isTrialEligible(hasPreviousTrial: boolean): boolean {
  return !hasPreviousTrial;
}
