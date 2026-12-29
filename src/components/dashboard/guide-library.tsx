"use client";

import { useState } from "react";
import { GuideCard } from "@/components/nutrition/guide-card";
import { FilterSelect } from "@/components/ui/filter-select";
import { NUTRITION_CATEGORIES, filterNutritionGuides } from "@/core/logic/nutrition";
import { NutritionCategory, NutritionGuide } from "@/core/models/nutrition";

export function GuideLibrary({ guides }: { guides: NutritionGuide[] }) {
  const [category, setCategory] = useState<NutritionCategory | "All">("All");
  const results = filterNutritionGuides(guides, category);

  return (
    <div>
      <div className="sm:max-w-64">
        <FilterSelect
          id="guide-type"
          label="Guide type"
          allLabel="All guides"
          value={category}
          options={NUTRITION_CATEGORIES.map((item) => ({ value: item, label: item }))}
          onChange={(next) => setCategory(NUTRITION_CATEGORIES.find((item) => item === next) ?? "All")}
        />
      </div>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
        {results.map((guide) => (
          <li key={guide.id}>
            <GuideCard guide={guide} headingLevel="h2" />
          </li>
        ))}
      </ul>
    </div>
  );
}
