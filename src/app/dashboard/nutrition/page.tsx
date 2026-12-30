import type { Metadata } from "next";
import { GuideLibrary } from "@/components/dashboard/guide-library";

export const metadata: Metadata = { title: "Nutrition Guides" };

export default function DashboardNutritionPage() {
  return <GuideLibrary />;
}
