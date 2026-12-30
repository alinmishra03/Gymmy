"use client";

import type { BackendUserDto } from "@/core/logic/auth";
import type {
  MemberNutritionSummaryDto,
  MemberOverviewDto,
  MemberProgressDto,
  MembershipPlanDto,
  MembershipStateDto,
  NutritionGuideDetailDto,
  PaymentDto,
  ProgramDetailDto,
  ProgramEnrollmentDto,
  ProgramSummaryDto,
  SessionItemDto,
  SubscriptionDto,
  WorkoutLogDto,
} from "@/core/models/member-api";
import { webApiRequest } from "./web-api";

export const memberApi = {
  getOverview() {
    return webApiRequest<MemberOverviewDto>("/member/overview");
  },

  listPrograms(params?: { search?: string; category?: string; level?: string; limit?: number }) {
    const query = new URLSearchParams();
    if (params?.search) query.set("search", params.search);
    if (params?.category && params.category !== "All") query.set("category", params.category);
    if (params?.level && params.level !== "All") query.set("level", params.level);
    query.set("limit", String(params?.limit ?? 20));
    return webApiRequest<{ programs: ProgramSummaryDto[]; pagination: unknown }>(
      `/programs?${query.toString()}`
    );
  },

  getProgramBySlug(slug: string) {
    return webApiRequest<{ program: ProgramDetailDto }>(`/programs/${encodeURIComponent(slug)}`);
  },

  listEnrollments() {
    return webApiRequest<{ enrollments: ProgramEnrollmentDto[]; pagination: unknown }>(
      "/member/enrollments?limit=20&status=all"
    );
  },

  enrollInProgram(programId: string) {
    return webApiRequest<{ enrollment: ProgramEnrollmentDto }>("/member/enrollments", {
      method: "POST",
      body: { programId },
    });
  },

  updateEnrollmentStatus(enrollmentId: string, status: "active" | "paused" | "cancelled") {
    return webApiRequest<{ enrollment: ProgramEnrollmentDto }>(
      `/member/enrollments/${encodeURIComponent(enrollmentId)}`,
      {
        method: "PATCH",
        body: { status },
      }
    );
  },

  completeProgramSession(input: {
    enrollmentId: string;
    sessionKey: string;
    durationMinutes: number;
    notes?: string;
  }) {
    return webApiRequest<{ enrollment: ProgramEnrollmentDto; workout: WorkoutLogDto }>(
      "/member/program-sessions",
      {
        method: "POST",
        body: input,
      }
    );
  },

  getProgress(weeks = 6) {
    return webApiRequest<MemberProgressDto>(`/member/progress?weeks=${weeks}`);
  },

  listWorkouts(limit = 20) {
    return webApiRequest<{ workouts: WorkoutLogDto[]; pagination: unknown }>(
      `/member/workouts?limit=${limit}`
    );
  },

  createWorkout(input: {
    title: string;
    category: "Strength" | "Cardio" | "Mobility" | "HIIT" | "Sports" | "Recovery" | "Other";
    performedAt: string;
    durationMinutes: number;
    perceivedEffort?: number | null;
    notes?: string | null;
  }) {
    return webApiRequest<{ workout: WorkoutLogDto }>("/member/workouts", {
      method: "POST",
      body: input,
    });
  },

  deleteWorkout(workoutId: string) {
    return webApiRequest<{ deleted: boolean }>(`/member/workouts/${encodeURIComponent(workoutId)}`, {
      method: "DELETE",
    });
  },

  listNutritionGuides(category?: string) {
    const query = new URLSearchParams({ limit: "50" });
    if (category && category !== "All") query.set("category", category);
    return webApiRequest<{ guides: MemberNutritionSummaryDto[]; pagination: unknown }>(
      `/member/nutrition?${query.toString()}`
    );
  },

  getNutritionGuideBySlug(slug: string) {
    return webApiRequest<{ guide: NutritionGuideDetailDto }>(
      `/member/nutrition/${encodeURIComponent(slug)}`
    );
  },

  listPublicPlans() {
    return webApiRequest<{ plans: MembershipPlanDto[] }>("/membership/plans");
  },

  getMembership() {
    return webApiRequest<MembershipStateDto>("/member/membership");
  },

  startTrial() {
    return webApiRequest<{ subscription: SubscriptionDto; trialStarted?: boolean }>(
      "/member/membership/trial",
      {
        method: "POST",
        body: {},
      }
    );
  },

  createCheckoutOrder(planCode: "monthly" | "quarterly" | "annual") {
    const key =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `chk_${crypto.randomUUID().replace(/-/g, "")}`
        : `chk_${Date.now().toString(36)}`;
    return webApiRequest<{
      paymentId: string;
      providerOrderId: string;
      amountPaise: number;
      currency: "INR";
      razorpayKeyId: string;
      planCode: string;
      planName: string;
    }>("/member/membership/checkout", {
      method: "POST",
      body: { planCode, idempotencyKey: key },
    });
  },

  verifyCheckoutPayment(input: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    return webApiRequest<{ verified: boolean; subscription: SubscriptionDto; payment: PaymentDto }>(
      "/member/membership/verify",
      {
        method: "POST",
        body: input,
      }
    );
  },

  cancelSubscription(reason?: string) {
    return webApiRequest<{ cancelled: boolean; subscription: SubscriptionDto }>(
      "/member/membership/cancel",
      {
        method: "POST",
        body: reason ? { reason } : {},
      }
    );
  },

  listSubscriptions() {
    return webApiRequest<{ subscriptions: SubscriptionDto[]; pagination: unknown }>(
      "/member/subscriptions?limit=20"
    );
  },

  listPayments() {
    return webApiRequest<{ payments: PaymentDto[]; pagination: unknown }>(
      "/member/payments?limit=20"
    );
  },

  updateProfile(input: {
    name?: string;
    fitnessLevel?: "Beginner" | "Intermediate" | "Advanced";
    preferredEnvironment?: "Gym" | "Home" | "Hybrid";
    weeklyGoalSessions?: number;
  }) {
    return webApiRequest<{ user: BackendUserDto }>("/users/profile", {
      method: "PATCH",
      body: input,
    });
  },

  requestEmailChange(input: { newEmail: string; currentPassword: string }) {
    return webApiRequest<{ requested: boolean; message?: string }>("/users/email-change", {
      method: "POST",
      body: input,
    });
  },

  changePassword(input: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }) {
    return webApiRequest<{ user: BackendUserDto }>("/auth/change-password", {
      method: "POST",
      body: input,
    });
  },

  listSessions() {
    return webApiRequest<{ sessions: SessionItemDto[] }>("/auth/sessions");
  },

  revokeSession(sessionId: string) {
    return webApiRequest<{ revoked: boolean }>(
      `/auth/sessions/${encodeURIComponent(sessionId)}`,
      { method: "DELETE" }
    );
  },

  logoutAll() {
    return webApiRequest<{ loggedOutAll: boolean }>("/auth/logout-all", {
      method: "POST",
      body: {},
    });
  },

  deleteAccount(input: { currentPassword: string; confirmation: "DELETE" }) {
    return webApiRequest<{ deleted: boolean }>("/users/account", {
      method: "DELETE",
      body: input,
    });
  },

  submitContactEnquiry(input: {
    type: "general" | "program" | "membership" | "support";
    name: string;
    email: string;
    subject: string;
    message: string;
  }) {
    return webApiRequest<{
      enquiry: { id: string; reference: string; status: string };
    }>("/contact", {
      method: "POST",
      skipRefresh: true,
      body: input,
    });
  },
};
