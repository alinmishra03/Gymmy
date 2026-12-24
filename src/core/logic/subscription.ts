import { SubscriptionPlan } from "../models/subscription";

export function formatPlanPrice(plan: SubscriptionPlan): string {
  if (plan.pricing.priceAmount === null) {
    return plan.pricing.displayPlaceholder;
  }
  return `${plan.pricing.currencySymbol}${plan.pricing.priceAmount.toFixed(2)}`;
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
