export type NutritionCategory =
  | "Balanced Meal Guides"
  | "Vegetarian Ideas"
  | "Non-Vegetarian Ideas"
  | "Nutrition Education"
  | "Healthy Habits"
  | "Hydration Guidance";

export interface NutritionGuide {
  id: string;
  slug: string;
  title: string;
  category: NutritionCategory;
  readTimeMinutes: number;
  summary: string;
  image: string;
  imageAlt: string;
  keyTakeaways: string[];
  exampleMeals?: {
    name: string;
    components: string;
    prepTime: string;
  }[];
  guidancePoints: {
    heading: string;
    body: string;
  }[];
  disclaimer?: string;
}
