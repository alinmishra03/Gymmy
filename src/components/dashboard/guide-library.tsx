"use client";

import { useState } from "react";
import { GuideCard } from "@/components/nutrition/guide-card";
import { NUTRITION_CATEGORIES, filterNutritionGuides } from "@/core/logic/nutrition";
import { NutritionCategory, NutritionGuide } from "@/core/models/nutrition";
import { cn } from "@/lib/cn";

export function GuideLibrary({ guides }: { guides: NutritionGuide[] }) {
  const [category, setCategory] = useState<NutritionCategory | "All">("All");
  const results = filterNutritionGuides(guides, category);
  const options: (NutritionCategory | "All")[] = ["All", ...NUTRITION_CATEGORIES];

  return (
    <div>
      <div role="group" aria-label="Guide category" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={category === option}
            onClick={() => setCategory(option)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center rounded-[3px] border px-3.5 text-xs font-medium whitespace-nowrap transition-colors",
              category === option ? "border-ember bg-ember text-ink" : "border-line text-fog hover:border-bone/40 hover:text-bone"
            )}
          >
            {option === "All" ? "All guides" : option}
          </button>
        ))}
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
