import { DEFAULT_PRICING_CONFIG } from "../config/pricing";
import { getPlanPriceLabel } from "../logic/subscription";
import {
  AdminPaymentRow,
  AdminPlatformSeriesPoint,
  AdminSubscriptionRow,
  AdminTrialRow,
  AdminUserRow,
} from "../models/admin";

/**
 * Clearly labelled sample datasets for the Phase 1 Admin Console preview.
 * None of these figures represent live users, payments, or platform statistics.
 */
export const DEMO_ADMIN_USERS: AdminUserRow[] = [
  {
    id: "usr-01",
    name: "Sample Member A",
    email: "member.a@sample.gymmy.example",
    role: "Member",
    plan: "quarterly",
    status: "trialing",
    joinedLabel: "Sample Day 1",
  },
  {
    id: "usr-02",
    name: "Sample Member B",
    email: "member.b@sample.gymmy.example",
    role: "Member",
    plan: "monthly",
    status: "active",
    joinedLabel: "Sample Day 3",
  },
  {
    id: "usr-03",
    name: "Sample Member C",
    email: "member.c@sample.gymmy.example",
    role: "Member",
    plan: "annual",
    status: "active",
    joinedLabel: "Sample Day 8",
  },
  {
    id: "usr-04",
    name: "Sample Coach D",
    email: "coach.d@sample.gymmy.example",
    role: "Coach",
    plan: "none",
    status: "none",
    joinedLabel: "Sample Day 10",
  },
  {
    id: "usr-05",
    name: "Sample Member E",
    email: "member.e@sample.gymmy.example",
    role: "Member",
    plan: "monthly",
    status: "paused",
    joinedLabel: "Sample Day 14",
  },
];

export const DEMO_ADMIN_TRIALS: AdminTrialRow[] = [
  {
    id: "trl-01",
    memberName: "Sample Member A",
    email: "member.a@sample.gymmy.example",
    selectedPlan: "quarterly",
    startedLabel: "Sample Day 1",
    endsLabel: "Sample Day 8",
    state: "Active Trial",
  },
  {
    id: "trl-02",
    memberName: "Sample Member F",
    email: "member.f@sample.gymmy.example",
    selectedPlan: "annual",
    startedLabel: "Sample Day 2",
    endsLabel: "Sample Day 9",
    state: "Ending Soon",
  },
  {
    id: "trl-03",
    memberName: "Sample Member B",
    email: "member.b@sample.gymmy.example",
    selectedPlan: "monthly",
    startedLabel: "Previous week",
    endsLabel: "Completed",
    state: "Converted (Sample)",
  },
  {
    id: "trl-04",
    memberName: "Sample Member G",
    email: "member.g@sample.gymmy.example",
    selectedPlan: "monthly",
    startedLabel: "Previous month",
    endsLabel: "Ended",
    state: "Expired",
  },
];

export const DEMO_ADMIN_SUBSCRIPTIONS: AdminSubscriptionRow[] = [
  {
    id: "sub-01",
    memberName: "Sample Member A",
    planName: "Quarterly",
    billingCycle: "3 Months",
    status: "trialing",
    nextEventLabel: "Trial ends (Sample)",
    amountPlaceholder: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "quarterly"),
  },
  {
    id: "sub-02",
    memberName: "Sample Member B",
    planName: "Monthly",
    billingCycle: "1 Month",
    status: "active",
    nextEventLabel: "Renewal (Sample)",
    amountPlaceholder: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "monthly"),
  },
  {
    id: "sub-03",
    memberName: "Sample Member C",
    planName: "Annual",
    billingCycle: "12 Months",
    status: "active",
    nextEventLabel: "Renewal (Sample)",
    amountPlaceholder: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "annual"),
  },
  {
    id: "sub-04",
    memberName: "Sample Member E",
    planName: "Monthly",
    billingCycle: "1 Month",
    status: "paused",
    nextEventLabel: "Paused (Sample)",
    amountPlaceholder: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "monthly"),
  },
];

export const DEMO_ADMIN_PLATFORM_SERIES: AdminPlatformSeriesPoint[] = [
  { period: "Wk 1", activeDemoUsers: 18, trialStarts: 6 },
  { period: "Wk 2", activeDemoUsers: 24, trialStarts: 9 },
  { period: "Wk 3", activeDemoUsers: 31, trialStarts: 11 },
  { period: "Wk 4", activeDemoUsers: 29, trialStarts: 8 },
  { period: "Wk 5", activeDemoUsers: 38, trialStarts: 14 },
  { period: "Wk 6", activeDemoUsers: 44, trialStarts: 16 },
];

export const DEMO_ADMIN_PAYMENTS: AdminPaymentRow[] = [
  {
    id: "apy-01",
    reference: "SAMPLE-TRIAL-0001",
    memberName: "Sample Member A",
    planName: "Quarterly (7-Day Trial)",
    dateLabel: "Sample Day 1",
    amountLabel: "₹0 (Sample Trial)",
    status: "Trial Period",
  },
  {
    id: "apy-02",
    reference: "SAMPLE-REC-0002",
    memberName: "Sample Member B",
    planName: "Monthly",
    dateLabel: "Sample Day 3",
    amountLabel: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "monthly"),
    status: "Sample Record",
  },
  {
    id: "apy-03",
    reference: "SAMPLE-REC-0003",
    memberName: "Sample Member C",
    planName: "Annual",
    dateLabel: "Sample Day 8",
    amountLabel: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "annual"),
    status: "Sample Record",
  },
  {
    id: "apy-04",
    reference: "SAMPLE-SCHED-0004",
    memberName: "Sample Member F",
    planName: "Annual",
    dateLabel: "Sample Day 9",
    amountLabel: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "annual"),
    status: "Scheduled",
  },
  {
    id: "apy-05",
    reference: "SAMPLE-REF-0005",
    memberName: "Sample Member E",
    planName: "Monthly",
    dateLabel: "Sample Day 15",
    amountLabel: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "monthly"),
    status: "Refunded",
  },
];

