import { DEFAULT_PRICING_CONFIG } from "../config/pricing";
import { getPlanPriceLabel } from "../logic/subscription";
import {
  ActiveSubscriptionSummary,
  PaymentRecord,
} from "../models/subscription";
import { UserProfile } from "../models/user";
import {
  CategoryBreakdownItem,
  EnrolledProgramProgress,
  WeeklyWorkoutMetric,
  WorkoutLogEntry,
} from "../models/workout-log";

/**
 * Clearly labelled sample data used strictly in Phase 1 frontend previews.
 * Replace with real API calls in Phase 2 (Backend) and Phase 3 (Subscription).
 */
export const DEMO_USER: UserProfile = {
  id: "demo-user-01",
  fullName: "Jordan Patel (Sample)",
  email: "jordan.sample@gymmy.example",
  role: "member",
  fitnessLevel: "Intermediate",
  preferredEnvironment: "Hybrid",
  weeklyGoalSessions: 4,
  memberSinceLabel: "Sample profile",
  avatarInitials: "JP",
};

export const DEMO_SUBSCRIPTION: ActiveSubscriptionSummary = {
  planId: "quarterly",
  planName: "Quarterly Plan (Sample)",
  status: "trialing",
  trialDaysRemaining: 7,
  renewalDateLabel: "Configurable — no live charge",
  autoRenew: false,
  billingPlaceholder: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "quarterly"),
};

export const DEMO_ENROLLED_PROGRAMS: EnrolledProgramProgress[] = [
  {
    programSlug: "progressive-strength-builder",
    programTitle: "Progressive Strength Builder",
    level: "Intermediate",
    coverImage: "/images/prog-strength.jpg",
    currentWeek: 3,
    totalWeeks: 10,
    completedSessions: 9,
    totalSessions: 40,
    nextSessionLabel: "Day 1 · Lower Body Strength",
  },
  {
    programSlug: "mobility-and-joint-care",
    programTitle: "Daily Mobility & Joint Flow",
    level: "Beginner",
    coverImage: "/images/prog-mobility.jpg",
    currentWeek: 2,
    totalWeeks: 4,
    completedSessions: 8,
    totalSessions: 20,
    nextSessionLabel: "Flow A · Desk Reset Sequence",
  },
];

export const DEMO_WEEKLY_METRICS: WeeklyWorkoutMetric[] = [
  { label: "Wk 1", sessionsCompleted: 3, minutesTrained: 135, targetSessions: 4 },
  { label: "Wk 2", sessionsCompleted: 4, minutesTrained: 185, targetSessions: 4 },
  { label: "Wk 3", sessionsCompleted: 3, minutesTrained: 140, targetSessions: 4 },
  { label: "Wk 4", sessionsCompleted: 4, minutesTrained: 195, targetSessions: 4 },
  { label: "Wk 5", sessionsCompleted: 4, minutesTrained: 170, targetSessions: 4 },
  { label: "Wk 6", sessionsCompleted: 5, minutesTrained: 210, targetSessions: 4 },
];

export const DEMO_CATEGORY_BREAKDOWN: CategoryBreakdownItem[] = [
  { category: "Strength", sessions: 12, percentage: 52 },
  { category: "Mobility", sessions: 7, percentage: 30 },
  { category: "Conditioning", sessions: 4, percentage: 18 },
];

export const DEMO_WORKOUT_LOGS: WorkoutLogEntry[] = [
  {
    id: "log-01",
    dateLabel: "Mon · Sample Week",
    sessionTitle: "Lower Body Strength",
    programTitle: "Progressive Strength Builder",
    durationMinutes: 55,
    completionStatus: "Completed",
  },
  {
    id: "log-02",
    dateLabel: "Tue · Sample Week",
    sessionTitle: "Desk Reset Sequence",
    programTitle: "Daily Mobility & Joint Flow",
    durationMinutes: 20,
    completionStatus: "Completed",
  },
  {
    id: "log-03",
    dateLabel: "Wed · Sample Week",
    sessionTitle: "Recovery & Walk",
    programTitle: "Daily Mobility & Joint Flow",
    durationMinutes: 25,
    completionStatus: "Rest Day",
  },
  {
    id: "log-04",
    dateLabel: "Thu · Sample Week",
    sessionTitle: "Upper Body Push & Pull",
    programTitle: "Progressive Strength Builder",
    durationMinutes: 50,
    completionStatus: "Planned",
  },
];

export const DEMO_PAYMENT_HISTORY: PaymentRecord[] = [
  {
    id: "pay-01",
    reference: "SAMPLE-TRIAL-0001",
    dateLabel: "Sample Start Date",
    planName: "Quarterly Plan (7-Day Trial)",
    amountLabel: "₹0 (Sample Trial)",
    status: "Trial Period",
    methodLabel: "No payment method collected",
  },
  {
    id: "pay-02",
    reference: "SAMPLE-SCHED-0002",
    dateLabel: "After Trial (Preview)",
    planName: "Quarterly Plan",
    amountLabel: getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "quarterly"),
    status: "Scheduled",
    methodLabel: "No gateway connected",
  },
];
