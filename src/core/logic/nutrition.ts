import { NutritionCategory, NutritionGuide } from "../models/nutrition";

export const NUTRITION_CATEGORIES: NutritionCategory[] = [
  "Balanced Meal Guides",
  "Vegetarian Ideas",
  "Non-Vegetarian Ideas",
  "Nutrition Education",
  "Healthy Habits",
  "Hydration Guidance",
];

export function filterNutritionGuides(
  guides: NutritionGuide[],
  category: NutritionCategory | "All"
): NutritionGuide[] {
  if (category === "All") return guides;
  return guides.filter((guide) => guide.category === category);
}
