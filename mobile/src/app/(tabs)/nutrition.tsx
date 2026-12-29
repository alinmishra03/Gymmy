import ArrowRight from "lucide-react-native/icons/arrow-right";
import Ban from "lucide-react-native/icons/ban";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { NUTRITION_GUIDES } from "@core/data/nutrition";
import { filterNutritionGuides, NUTRITION_CATEGORIES } from "@core/logic/nutrition";
import type { NutritionCategory, NutritionGuide } from "@core/models/nutrition";
import { GuideCard } from "@/components/cards";
import { PageHero, Section } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { Select } from "@/components/select";
import { AppText } from "@/components/typography";
import { BulletList, Button, CardGrid, EmptyState, HeroImage } from "@/components/ui";
import { useGo } from "@/lib/navigation";
import { colors } from "@/theme";

const CATEGORIES: (NutritionCategory | "All")[] = ["All", ...NUTRITION_CATEGORIES];
const MEAL_CATEGORIES: NutritionCategory[] = ["Balanced Meal Guides", "Vegetarian Ideas", "Non-Vegetarian Ideas"];
const EDUCATION_CATEGORIES: NutritionCategory[] = ["Nutrition Education", "Healthy Habits"];
const NOT_HERE = [
  "Crash diets or detoxes",
  "Calorie or weight targets",
  "Cutting out food groups",
  "Good-food and bad-food labels",
];

const MEAL_GUIDES = NUTRITION_GUIDES.filter((guide) => MEAL_CATEGORIES.includes(guide.category));
const EDUCATION_GUIDES = NUTRITION_GUIDES.filter((guide) => EDUCATION_CATEGORIES.includes(guide.category));
const HYDRATION = NUTRITION_GUIDES.find((guide) => guide.category === "Hydration Guidance");

function GuideGrid({ guides }: { guides: NutritionGuide[] }) {
  return <CardGrid items={guides} keyOf={(guide) => guide.id} render={(guide) => <GuideCard guide={guide} />} />;
}

function AllGuides() {
  const go = useGo();
  return (
    <>
      <Section
        eyebrow="Balanced meal ideas"
        title="Meals worth repeating."
        description="Start with the balanced plate, then pick the ideas that suit how you eat."
      >
        <GuideGrid guides={MEAL_GUIDES} />
      </Section>
      {HYDRATION ? (
        <Section raised eyebrow="Hydration guidance" title="Drink steadily, not perfectly." description={HYDRATION.summary}>
          <HeroImage image={HYDRATION.image} alt={HYDRATION.imageAlt} />
          <BulletList items={HYDRATION.keyTakeaways} />
          <Button
            variant="outline"
            icon={ArrowRight}
            label="Read the hydration guide"
            onPress={() => go(`/nutrition/${HYDRATION.slug}`)}
          />
        </Section>
      ) : null}
      <Section eyebrow="Nutrition education and healthy habits" title="Understand it. Then keep it simple.">
        <GuideGrid guides={EDUCATION_GUIDES} />
      </Section>
    </>
  );
}

export default function NutritionScreen() {
  const [category, setCategory] = useState<NutritionCategory | "All">("All");
  const guides = filterNutritionGuides(NUTRITION_GUIDES, category);

  return (
    <Screen
      hero={
        <PageHero
          image="/images/nutrition-veg.jpg"
          eyebrow="Nutrition guides"
          title="Balanced food for active days."
          description="Practical meal ideas and plain-language education to support your training. Flexible by design — no strict rules, no extremes."
        />
      }
    >
      <View style={styles.filter}>
        <Select
          label="Guide type"
          options={CATEGORIES}
          labels={{ All: "All guides" }}
          value={category}
          active={category !== "All"}
          onChange={setCategory}
        />
      </View>
      {category === "All" ? (
        <AllGuides />
      ) : guides.length > 0 ? (
        <GuideGrid guides={guides} />
      ) : (
        <EmptyState title="No guides here yet" message="Choose another category to keep reading.">
          <Button variant="outline" label="Show all guides" onPress={() => setCategory("All")} />
        </EmptyState>
      )}

      <Section
        raised
        title="What you will not find here"
        description="Gymmy nutrition content is general education for healthy, active people. It is not medical advice. If you have a health condition or specific dietary needs, speak with a registered dietitian or your doctor."
      >
        <View style={styles.notHere}>
          {NOT_HERE.map((item) => (
            <View key={item} style={styles.notHereItem}>
              <Ban size={18} color={colors.ember} />
              <AppText variant="title" style={styles.flex}>
                {item}
              </AppText>
            </View>
          ))}
        </View>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  filter: { width: "100%", maxWidth: 360 },
  notHere: { borderTopWidth: 1, borderTopColor: colors.line },
  notHereItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
});
