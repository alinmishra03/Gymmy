import { useLocalSearchParams } from "expo-router";
import { StyleSheet, View } from "react-native";
import { NUTRITION_GUIDES } from "@core/data/nutrition";
import { GuideCard } from "@/components/cards";
import { Panel } from "@/components/dashboard";
import { Section } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Badge, BulletList, Button, CardGrid, EmptyState, HeroImage } from "@/components/ui";
import { useGo } from "@/lib/navigation";
import { colors } from "@/theme";

// Same wording as the website's guide page.
const GENERAL_DISCLAIMER =
  "Educational guidance only — not medical advice. Speak with a registered dietitian or healthcare provider about individual dietary needs.";

export default function NutritionGuideScreen() {
  const go = useGo();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const guide = NUTRITION_GUIDES.find((item) => item.slug === slug);

  if (!guide) {
    return (
      <Screen back>
        <EmptyState title="Guide not found" message="This guide may have been renamed or removed.">
          <Button variant="outline" label="All nutrition guides" onPress={() => go("/nutrition")} />
        </EmptyState>
      </Screen>
    );
  }

  const others = NUTRITION_GUIDES.filter((item) => item.id !== guide.id).slice(0, 3);

  return (
    <Screen back>
      <HeroImage image={guide.image} alt={guide.imageAlt} />
      <View style={styles.badges}>
        <Badge color={colors.ember}>{guide.category}</Badge>
        <Badge>{guide.readTimeMinutes} min read</Badge>
      </View>
      <AppText variant="display">{guide.title}</AppText>
      <AppText style={styles.lead}>{guide.summary}</AppText>

      <Panel title="Key takeaways">
        <View style={styles.padded}>
          <BulletList items={guide.keyTakeaways} />
        </View>
      </Panel>

      {guide.guidancePoints.map((point) => (
        <View key={point.heading} style={styles.point}>
          <AppText variant="title" accessibilityRole="header" style={styles.pointTitle}>
            {point.heading}
          </AppText>
          <AppText style={styles.lead}>{point.body}</AppText>
        </View>
      ))}

      {guide.exampleMeals?.length ? (
        <Panel title="Example meals" description="Ideas to adapt, not a meal plan">
          {guide.exampleMeals.map((meal, index) => (
            <View key={meal.name} style={[styles.meal, index > 0 && styles.divided]}>
              <AppText variant="title">{meal.name}</AppText>
              <AppText>{meal.components}</AppText>
              <AppText variant="caption" style={{ color: colors.ember }}>
                {meal.prepTime}
              </AppText>
            </View>
          ))}
        </Panel>
      ) : null}

      <View style={styles.disclaimer}>
        <AppText variant="caption">{guide.disclaimer ?? GENERAL_DISCLAIMER}</AppText>
      </View>

      <Section title="More guides">
        <CardGrid items={others} keyOf={(item) => item.id} render={(item) => <GuideCard guide={item} />} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  lead: { fontSize: 16, lineHeight: 25 },
  padded: { padding: 16 },
  point: { gap: 6 },
  pointTitle: { fontSize: 18, lineHeight: 24 },
  meal: { gap: 4, padding: 16 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  disclaimer: { paddingLeft: 14, borderLeftWidth: 2, borderLeftColor: colors.ember },
});
