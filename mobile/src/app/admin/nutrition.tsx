import { NUTRITION_GUIDES } from "@core/data/nutrition";
import { ConsoleScreen } from "@/components/console";
import { type ContentRow, ContentManager } from "@/components/content-manager";

const ROWS: ContentRow[] = NUTRITION_GUIDES.map((guide) => ({
  id: guide.id,
  title: guide.title,
  subtitle: guide.category,
  fields: [
    ["Read time", `${guide.readTimeMinutes} min`],
    ["Contents", `${guide.exampleMeals?.length ?? 0} meals · ${guide.keyTakeaways.length} takeaways`],
  ],
  href: `/nutrition/${guide.slug}`,
}));

export default function AdminNutritionScreen() {
  return (
    <ConsoleScreen
      area="admin"
      current="/admin/nutrition"
      title="Nutrition content management"
      description="Nutrition guides as they appear to members, read from the shared guide data."
    >
      <ContentManager title="Guides" noun="guides" rows={ROWS} />
    </ConsoleScreen>
  );
}
