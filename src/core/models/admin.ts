import { PlanId, SubscriptionStatus } from "./subscription";

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: "Member" | "Coach" | "Admin";
  plan: PlanId | "none";
  status: SubscriptionStatus;
  joinedLabel: string;
}

export interface AdminTrialRow {
  id: string;
  memberName: string;
  email: string;
  selectedPlan: PlanId;
  startedLabel: string;
  endsLabel: string;
  state: "Active Trial" | "Ending Soon" | "Converted (Sample)" | "Expired";
}

export interface AdminSubscriptionRow {
  id: string;
  memberName: string;
  planName: string;
  billingCycle: string;
  status: SubscriptionStatus;
  nextEventLabel: string;
  amountPlaceholder: string;
}

export interface AdminPlatformSeriesPoint {
  period: string;
  activeDemoUsers: number;
  trialStarts: number;
}

export interface AdminPaymentRow {
  id: string;
  reference: string;
  memberName: string;
  planName: string;
  dateLabel: string;
  amountLabel: string;
  status: "Sample Record" | "Trial Period" | "Scheduled" | "Refunded";
}
