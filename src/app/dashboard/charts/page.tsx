import type { Metadata } from "next";
import { WorkoutChartsClient } from "@/components/dashboard/workout-charts";

export const metadata: Metadata = { title: "Workout Charts" };

export default function DashboardChartsPage() {
  return <WorkoutChartsClient />;
}
