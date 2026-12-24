import { SubscriptionPlan } from "../models/subscription";

/**
 * Centralised, configurable pricing definition.
 * Phase 1 uses placeholders — do NOT hardcode final prices inside UI components.
 * In Phase 3 (Subscription), values will be loaded dynamically from the backend/CMS.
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
      currencyCode: "USD",
      currencySymbol: "$",
      priceAmount: null,
      displayPlaceholder: "Price TBD",
      billingNote: "Configurable monthly rate — set in Phase 3",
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
      currencyCode: "USD",
      currencySymbol: "$",
      priceAmount: null,
      displayPlaceholder: "Price TBD",
      billingNote: "Configurable 3-month rate — set in Phase 3",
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
      currencyCode: "USD",
      currencySymbol: "$",
      priceAmount: null,
      displayPlaceholder: "Price TBD",
      billingNote: "Configurable annual rate — set in Phase 3",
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
