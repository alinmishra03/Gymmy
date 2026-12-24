import { NutritionGuide } from "../models/nutrition";
import { WorkoutProgram } from "../models/program";
import {
  ActiveSubscriptionSummary,
  PaymentRecord,
  PlanId,
  SubscriptionPlan,
} from "../models/subscription";
import { UserProfile } from "../models/user";
import { WorkoutLogEntry } from "../models/workout-log";

/**
 * Planned REST surface for Phase 2/3. Nothing here is implemented yet —
 * these types document the contract shared by the website and the future mobile app.
 */
export interface ApiContracts {
  "GET /programs": { response: WorkoutProgram[] };
  "GET /programs/:slug": { response: WorkoutProgram };
  "GET /nutrition": { response: NutritionGuide[] };
  "GET /nutrition/:slug": { response: NutritionGuide };
  "GET /plans": { response: SubscriptionPlan[] };
  "GET /me": { response: UserProfile };
  "PATCH /me": { body: Partial<UserProfile>; response: UserProfile };
  "GET /me/subscription": { response: ActiveSubscriptionSummary };
  "POST /me/subscription/trial": { body: { planId: PlanId }; response: ActiveSubscriptionSummary };
  "GET /me/payments": { response: PaymentRecord[] };
  "GET /me/workout-logs": { response: WorkoutLogEntry[] };
}

export type ApiRoute = keyof ApiContracts;
