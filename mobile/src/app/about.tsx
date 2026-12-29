import { StyleSheet, View } from "react-native";
import { BRAND_PRINCIPLES } from "@core/data/marketing";
import { NUTRITION_GUIDES } from "@core/data/nutrition";
import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { PROGRAM_CATEGORIES } from "@core/logic/programs";
import { Facts, FinalCta, NumberedList, PageHero, Section } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { HeroImage } from "@/components/ui";
import { colors } from "@/theme";

const LIBRARY = [
  { value: String(WORKOUT_PROGRAMS.length), label: "Workout programs" },
  { value: String(PROGRAM_CATEGORIES.length), label: "Training categories" },
  { value: String(NUTRITION_GUIDES.length), label: "Nutrition guides" },
];

// The website lists the app as a later stage. Here it is already in the reader's hands.
const ROADMAP = [
  {
    stage: "Now",
    title: "The website and this app",
    body: "The full program library, nutrition guides, pricing, and previews of the member dashboard.",
  },
  {
    stage: "Next",
    title: "Accounts and subscriptions",
    body: "Live sign-in, free trials, and billing, with your progress saved to your account.",
  },
];

export default function AboutScreen() {
  return (
    <Screen
      back
      hero={
        <PageHero
          eyebrow="About Gymmy"
          title="Fitness, organised."
          description="Gymmy is a fitness and wellness platform that brings structured training programs and balanced nutrition education into one clear, well-designed place."
        />
      }
    >
      <Section eyebrow="Why we are building it" title="Most people do not need more workouts. They need a plan.">
        <HeroImage image="/images/prog-general.jpg" alt="Athlete reaching for dumbbells on a rack beside a gym mirror" />
        <AppText style={styles.lead}>
          There is no shortage of exercise content. What is harder to find is a sensible sequence: what to do this week,
          how it builds on last week, and how food and rest fit around it.
        </AppText>
        <AppText style={styles.lead}>
          Gymmy is built to answer that. Programs run as complete blocks with written sessions and coaching cues, and the
          nutrition guides teach balanced eating without rules or extremes.
        </AppText>
        <Facts items={LIBRARY} />
      </Section>
      <Section raised eyebrow="What we believe" title="Three principles.">
        <NumberedList items={BRAND_PRINCIPLES} />
      </Section>
      <Section
        eyebrow="Where we are"
        title="Built in stages."
        description="We are building Gymmy in stages and being upfront about what is live today."
      >
        <View style={styles.roadmap}>
          {ROADMAP.map((item) => (
            <View key={item.stage} style={styles.stage}>
              <AppText variant="eyebrow" style={styles.stageLabel}>
                {item.stage}
              </AppText>
              <View style={styles.stageBody}>
                <AppText variant="title">{item.title}</AppText>
                <AppText>{item.body}</AppText>
              </View>
            </View>
          ))}
        </View>
      </Section>
      <FinalCta />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { fontSize: 16, lineHeight: 25 },
  roadmap: { borderTopWidth: 1, borderTopColor: colors.line },
  stage: { flexDirection: "row", gap: 16, paddingVertical: 20, borderBottomWidth: 1, borderBottomColor: colors.line },
  stageLabel: { width: 56, paddingTop: 3, color: colors.ember },
  stageBody: { flex: 1, gap: 6 },
});
