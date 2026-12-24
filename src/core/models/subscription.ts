export type PlanId = "monthly" | "quarterly" | "annual";

export type SubscriptionStatus =
  | "trialing"
  | "active"
  | "paused"
  | "cancelled"
  | "none";

export interface PricingConfig {
  /**
   * Currency code reserved for Phase 3 billing integration.
   * Leave priceAmount as null until final pricing is approved.
   */
  currencyCode: string;
  currencySymbol: string;
  priceAmount: number | null;
  displayPlaceholder: string;
  billingNote: string;
}

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  durationLabel: string;
  durationMonths: number;
  badge?: string;
  tagline: string;
  trialDays: number;
  featured: boolean;
  pricing: PricingConfig;
  features: string[];
}

export interface ActiveSubscriptionSummary {
  planId: PlanId;
  planName: string;
  status: SubscriptionStatus;
  trialDaysRemaining?: number;
  renewalDateLabel: string;
  autoRenew: boolean;
  billingPlaceholder: string;
}

export interface PaymentRecord {
  id: string;
  reference: string;
  dateLabel: string;
  planName: string;
  amountLabel: string;
  status: "Demo Record" | "Trial Period" | "Scheduled" | "Refunded";
  methodLabel: string;
}
