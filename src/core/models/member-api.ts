import type { DifficultyLevel } from "./program";
import type { SubscriptionStatus } from "./subscription";
import type { UserProfile } from "./user";

export interface MemberEntitlementDto {
  state:
    | "restricted"
    | "free"
    | "trialing"
    | "active_paid"
    | "past_due"
    | "cancelled"
    | "expired"
    | "blocked"
    | "not_member";
  emailVerified: boolean;
  canAccessBasicDashboard: boolean;
  canManageProfile: boolean;
  canLogManualWorkouts: boolean;
  canBrowsePublicPreviews: boolean;
  canRequestEmailChange: boolean;
  canStartTrial: boolean;
  canCheckout: boolean;
  canEnrollPrograms: boolean;
  canAccessPaidPrograms: boolean;
  canAccessProtectedNutrition: boolean;
}

export interface ProgramSummaryDto {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string;
  tags: string[];
  level: DifficultyLevel;
  environment: "Gym" | "Home" | "Hybrid" | "Gym or Home";
  durationWeeks: number;
  sessionsPerWeek: number;
  sessionLengthMinutes: number;
  equipment: string[];
  accessTier: "free" | "trial_or_paid" | "paid_only";
  totalSessions: number;
  previewSessionsCount: number;
  publishedAt: string | null;
}

export interface ProgramSessionDto {
  sessionKey: string;
  weekNumber: number;
  orderInWeek: number;
  title: string;
  category: string;
  estimatedMinutes: number;
  isFreePreview: boolean;
  exercisesLocked?: boolean;
}

export interface ProgramDetailDto extends ProgramSummaryDto {
  sessions: ProgramSessionDto[];
  contentLocked: boolean;
  lockReason: string | null;
  lockedSessionCount: number;
  myActiveEnrollment: ProgramEnrollmentDto | null;
}

export interface ProgramEnrollmentDto {
  id: string;
  programId: string;
  programSlug: string;
  programTitle: string;
  programLevel: string;
  programCategory: string;
  programEnvironment: string;
  accessTier: "free" | "trial_or_paid" | "paid_only";
  status: "active" | "paused" | "completed" | "cancelled";
  currentWeek: number;
  totalSessions: number;
  completedCount: number;
  completionPercent: number;
  lastSessionCompletedAt: string | null;
  startedAt: string;
  pausedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  updatedAt: string;
}

export interface MemberNutritionSummaryDto {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTimeMinutes: number;
  summary: string;
  accessTier: "free" | "trial_or_paid" | "paid_only";
  publishedAt: string | null;
  hasFullAccess: boolean;
  lockReason: string | null;
}

export interface NutritionGuideDetailDto {
  id: string;
  slug: string;
  title: string;
  category: string;
  readTimeMinutes: number;
  summary: string;
  accessTier: "free" | "trial_or_paid" | "paid_only";
  disclaimer: string;
  contentLocked: boolean;
  lockReason: string | null;
  keyTakeaways: string[] | null;
  exampleMeals: Array<{
    mealTime: string;
    title: string;
    description: string;
  }> | null;
  guidancePoints: string[] | null;
}

export interface MemberOverviewDto {
  profile: UserProfile & { name?: string };
  verification: {
    emailVerified: boolean;
    accountStatus: string;
    verificationRequired: boolean;
  };
  entitlement: MemberEntitlementDto;
  membershipSummary: {
    state: MemberEntitlementDto["state"];
    subscriptionStatus: string;
    trialUsed: boolean;
    trialEndsAt: string | null;
    currentPeriodEnd: string | null;
    billingAvailable: boolean;
    scheduledPhase: string;
  };
  programsSummary: {
    activeCount: number;
    maxActiveAllowed: number;
    pausedCount: number;
    completedCount: number;
    cancelledCount: number;
    activeEnrollments: ProgramEnrollmentDto[];
  };
  nutritionSummary: {
    publishedCount: number;
    freeCount: number;
    protectedCount: number;
    canAccessProtectedContent: boolean;
  };
  workoutsSummary: {
    available: boolean;
    totalWorkouts: number;
    recentWorkouts: Array<{
      id: string;
      title: string;
      category: string;
      durationMinutes: number;
      performedAt: string;
    }>;
  };
  recentActivity: Array<{
    id: string;
    type: "enrollment" | "account";
    title: string;
    action: string;
    occurredAt: string;
    referenceId: string | null;
  }>;
}

export interface WorkoutLogDto {
  id: string;
  source: "manual" | "program_session";
  title: string;
  category: string;
  performedAt: string;
  durationMinutes: number;
  perceivedEffort: number | null;
  completed: boolean;
  notes: string | null;
  totalSets: number;
  totalReps: number;
  totalVolumeKg: number;
  countsTowardProgramProgress: boolean;
  program: {
    enrollmentId: string;
    programId: string;
    programSlug: string;
    programTitle: string;
    sessionKey: string;
  } | null;
  editable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MemberProgressDto {
  generatedAt: string;
  windowWeeks: number;
  manual: {
    totalWorkouts: number;
    workoutsThisWeek: number;
    workoutsThisMonth: number;
    totalDurationMinutes: number;
    averageDurationMinutes: number;
    totalVolumeKg: number;
  };
  programSessions: {
    totalCompleted: number;
    completedThisWeek: number;
    completedThisMonth: number;
    totalDurationMinutes: number;
  };
  consistency: {
    weeklyGoalSessions: number;
    activeWeeksInWindow: number;
    currentStreakWeeks: number;
    longestStreakWeeks: number;
    goalAdherencePercent: number;
  };
  programCompletion: Array<{
    enrollmentId: string;
    programId: string;
    programTitle: string;
    status: string;
    completedCount: number;
    totalSessions: number;
    completionPercent: number;
    lastSessionCompletedAt: string | null;
  }>;
  weeklyTrend: Array<{
    weekStart: string;
    manualWorkouts: number;
    programSessions: number;
    totalWorkouts: number;
    durationMinutes: number;
    volumeKg: number;
  }>;
}

export interface MembershipPlanDto {
  id: string;
  code: "monthly" | "quarterly" | "annual";
  name: string;
  description: string;
  amountPaise: number;
  currency: "INR";
  intervalMonths: number;
  trialDays: number;
  features: string[];
  sortOrder: number;
}

export interface SubscriptionDto {
  id: string;
  kind: "trial_internal" | "paid_order";
  status: "pending" | "trialing" | "active" | "past_due" | "cancelled" | "expired";
  planCode: string | null;
  planName: string | null;
  amountPaise: number | null;
  currency: "INR";
  intervalMonths: number | null;
  trialStartedAt: string | null;
  trialEndsAt: string | null;
  currentPeriodStart: string | null;
  currentPeriodEnd: string | null;
  activatedAt: string | null;
  cancelAtPeriodEnd: boolean;
  cancelledAt: string | null;
  expiredAt: string | null;
  createdAt: string;
}

export interface PaymentDto {
  id: string;
  status: "created" | "authorized" | "captured" | "failed" | "refunded" | "partially_refunded";
  provider: "razorpay";
  amountPaise: number;
  currency: "INR";
  planCode: string | null;
  planName: string | null;
  providerOrderId: string | null;
  providerPaymentId: string | null;
  method: string | null;
  failureCode: string | null;
  signatureVerified: boolean;
  capturedAt: string | null;
  refundedAmountPaise: number;
  createdAt: string;
}

export interface MembershipStateDto {
  entitlement: MemberEntitlementDto;
  subscription: SubscriptionDto | null;
  trial: {
    used: boolean;
    eligible: boolean;
    ineligibleReason: string | null;
    trialDays: number;
    startedAt: string | null;
    endsAt: string | null;
  };
  billing: {
    provider: "razorpay";
    available: boolean;
    currency: "INR";
  };
  plans: MembershipPlanDto[];
}

export interface SessionItemDto {
  id: string;
  isCurrent: boolean;
  deviceLabel: string;
  ipAddressMasked: string | null;
  userAgent: string | null;
  createdAt: string;
  lastActivityAt: string;
  expiresAt: string;
}

export function mapBackendSubscriptionStatus(status: string | null | undefined): SubscriptionStatus {
  if (status === "trialing" || status === "active" || status === "cancelled") {
    return status;
  }
  if (status === "past_due" || status === "pending") {
    return "paused";
  }
  return "none";
}

export function formatInrFromPaise(amountPaise: number | null | undefined): string {
  if (amountPaise === null || amountPaise === undefined) return "₹0";
  const inr = Math.round(amountPaise / 100);
  return `₹${inr.toLocaleString("en-IN")}`;
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function programCoverBySlug(slug: string, environment?: string): string {
  const map: Record<string, string> = {
    "beginner-foundation": "/images/hero-gym.jpg",
    "progressive-strength-builder": "/images/prog-gym.jpg",
    "minimalist-home-sculpt": "/images/prog-home.jpg",
    "mobility-and-joint-care": "/images/prog-mobility.jpg",
    "athletic-conditioning-engine": "/images/hero-gym.jpg",
    "advanced-athletic-performance": "/images/prog-gym.jpg",
  };
  if (map[slug]) return map[slug];
  if (environment?.toLowerCase().includes("home")) return "/images/prog-home.jpg";
  return "/images/prog-gym.jpg";
}

export function nutritionCoverByCategory(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes("vegetarian idea") && !lower.includes("non-")) {
    return "/images/nutrition-veg.jpg";
  }
  return "/images/nutrition-nonveg.jpg";
}
