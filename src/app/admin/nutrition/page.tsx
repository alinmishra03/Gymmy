import type { Metadata } from "next";
import { ContentTable } from "@/components/admin/content-table";
import { ConsoleHeader } from "@/components/console/primitives";
import { NUTRITION_GUIDES } from "@/core/data/nutrition";

export const metadata: Metadata = { title: "Nutrition Content" };

export default function AdminNutritionPage() {
  const rows = NUTRITION_GUIDES.map((guide) => ({
    id: guide.id,
    title: guide.title,
    subtitle: guide.category,
    meta: guide.readTimeMinutes + " min",
    detail: (guide.exampleMeals?.length ?? 0) + " meals · " + guide.keyTakeaways.length + " takeaways",
    href: "/nutrition/" + guide.slug,
  }));

  return (
    <div className="space-y-8">
      <ConsoleHeader title="Nutrition content management" description="Nutrition guides as they appear on the public site, read from the shared guide data." />
      <ContentTable rows={rows} noun="guides" metaHeader="Read time" detailHeader="Contents" />
    </div>
  );
}
