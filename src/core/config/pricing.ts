import { SubscriptionPlan } from "../models/subscription";

/**
 * Centralised, configurable pricing definition.
 * This is the single source of truth for plan prices — do NOT hardcode them inside UI components.
 * priceAmount is the total, in INR, for the plan's whole duration (not a per-month rate).
 */
export const TRIAL_DURATION_DAYS = 7;

export const DEFAULT_PRICING_CONFIG: SubscriptionPlan[] = [
  {
    id: "monthly",
    name: "Monthly",
    durationLabel: "1 Month",
    durationMonths: 1,
    tagline: "Flexible access to build your training habit month by month.",
    trialDays: TRIAL_DURATION_DAYS,
    featured: false,
    pricing: {
      currencyCode: "INR",
      currencySymbol: "₹",
      priceAmount: 399,
      displayPlaceholder: "Not set",
      billingNote: "One payment covers 1 month, after your free trial",
    },
    features: [
      "Full access to all structured workout programs",
      "Beginner, intermediate, and advanced training paths",
      "Balanced vegetarian and non-vegetarian meal guides",
      "Hydration and healthy-habit educational library",
      "Member dashboard with workout tracking previews",
      "7-day free trial included before billing begins",
    ],
  },
  {
    id: "quarterly",
    name: "Quarterly",
    durationLabel: "3 Months",
    durationMonths: 3,
    badge: "Most Balanced",
    tagline: "Designed to match a complete 12-week progressive training block.",
    trialDays: TRIAL_DURATION_DAYS,
    featured: true,
    pricing: {
      currencyCode: "INR",
      currencySymbol: "₹",
      priceAmount: 999,
      displayPlaceholder: "Not set",
      billingNote: "One payment covers 3 months, after your free trial",
    },
    features: [
      "Everything included in Monthly access",
      "Full 12-week strength and conditioning progression blocks",
      "Home, gym, and hybrid program switching anytime",
      "Complete nutrition foundations and meal prep ideas",
      "Workout consistency and volume chart views",
      "7-day free trial included before billing begins",
    ],
  },
  {
    id: "annual",
    name: "Annual",
    durationLabel: "12 Months",
    durationMonths: 12,
    badge: "Full Year",
    tagline: "Steady, year-round structure across every training season.",
    trialDays: TRIAL_DURATION_DAYS,
    featured: false,
    pricing: {
      currencyCode: "INR",
      currencySymbol: "₹",
      priceAmount: 3999,
      displayPlaceholder: "Not set",
      billingNote: "One payment covers 12 months, after your free trial",
    },
    features: [
      "Everything included in Quarterly access",
      "Uninterrupted access to new seasonal training blocks",
      "Full mobility, flexibility, and recovery libraries",
      "Priority access to upcoming mobile app sync (Phase 5)",
      "Long-term progress view across all completed blocks",
      "7-day free trial included before billing begins",
    ],
  },
];
