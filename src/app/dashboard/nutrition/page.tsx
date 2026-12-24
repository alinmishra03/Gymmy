import type { Metadata } from "next";
import { ConsoleHeader } from "@/components/console/primitives";
import { GuideLibrary } from "@/components/dashboard/guide-library";
import { NUTRITION_GUIDES } from "@/core/data/nutrition";

export const metadata: Metadata = { title: "Nutrition Guides" };

export default function DashboardNutritionPage() {
  return (
    <div className="space-y-8">
      <ConsoleHeader
        title="Nutrition guides"
        description="Balanced meal ideas and general nutrition education to support your training. Educational content only — not medical advice."
      />
      <GuideLibrary guides={NUTRITION_GUIDES} />
    </div>
  );
}
