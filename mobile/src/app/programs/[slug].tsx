import { useLocalSearchParams } from "expo-router";
import ArrowRight from "lucide-react-native/icons/arrow-right";
import Plus from "lucide-react-native/icons/plus";
import { StyleSheet, View } from "react-native";
import { TRIAL_DURATION_DAYS } from "@core/config/pricing";
import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { ProgramCard } from "@/components/cards";
import { Panel } from "@/components/dashboard";
import { Section } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Badge, BulletList, Button, CardGrid, EmptyState, HeroImage } from "@/components/ui";
import { programsHref, useGo } from "@/lib/navigation";
import { colors, fonts } from "@/theme";

export default function ProgramDetailScreen() {
  const go = useGo();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const program = WORKOUT_PROGRAMS.find((item) => item.slug === slug);

  if (!program) {
    return (
      <Screen back>
        <EmptyState title="Program not found" message="This program may have been renamed or removed.">
          <Button variant="outline" label="All programs" onPress={() => go(programsHref())} />
        </EmptyState>
      </Screen>
    );
  }

  const inTrial = program.accessTier === "trial-included";
  const related = WORKOUT_PROGRAMS.filter(
    (item) => item.id !== program.id && (item.level === program.level || item.category === program.category)
  ).slice(0, 3);
  const facts = [
    ["Duration", `${program.durationWeeks} weeks`],
    ["Frequency", `${program.sessionsPerWeek} × week`],
    ["Session", `${program.sessionLengthMinutes} min`],
    ["Where", program.environment],
  ];

  return (
    <Screen back>
      <HeroImage image={program.coverImage} alt={program.imageAlt} />
      <View style={styles.badges}>
        <Badge color={colors.ember}>{program.level}</Badge>
        <Badge>{program.category}</Badge>
        <Badge color={inTrial ? colors.positive : colors.fog}>{inTrial ? "Included in trial" : "Subscription"}</Badge>
      </View>
      <AppText variant="display">{program.title}</AppText>
      <AppText style={styles.lead}>{program.overview}</AppText>

      <View style={styles.facts}>
        {facts.map(([label, value]) => (
          <View key={label} accessible style={styles.fact}>
            <AppText variant="eyebrow">{label}</AppText>
            <AppText style={styles.factValue}>{value}</AppText>
          </View>
        ))}
      </View>

      <Button
        icon={Plus}
        label="Log a workout"
        onPress={() => go(`/progress/log?program=${program.slug}`)}
      />

      <Panel title="Schedule" description={`${program.sessionsPerWeek} sessions a week`}>
        {program.weeklyStructure.map((week, index) => (
          <View key={week.weekNumber + week.theme} style={[styles.week, index > 0 && styles.divided]}>
            <AppText style={styles.weekNumber}>Wk {String(week.weekNumber).padStart(2, "0")}</AppText>
            <View style={styles.main}>
              <AppText variant="title">{week.theme}</AppText>
              <AppText>{week.description}</AppText>
            </View>
          </View>
        ))}
      </Panel>

      {program.sampleSessions.map((session) => (
        <Panel
          key={session.title}
          title={`Exercises: ${session.title}`}
          description={`Sample session · ${session.focus} · ${session.durationMinutes} min`}
        >
          {session.exercises.map((exercise, index) => (
            <View key={exercise.name} style={[styles.exercise, index > 0 && styles.divided]}>
              <AppText variant="title">
                {index + 1}. {exercise.name}
              </AppText>
              <AppText>{exercise.coachingCue}</AppText>
              <View style={styles.numbers}>
                {[
                  ["Sets", exercise.sets],
                  ["Reps", exercise.reps],
                  ["Rest", exercise.rest],
                ].map(([label, value]) => (
                  <View key={label} accessible style={styles.number}>
                    <AppText variant="eyebrow" style={styles.small}>
                      {label}
                    </AppText>
                    <AppText variant="title">{value}</AppText>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </Panel>
      ))}

      <Panel title="Who it is for">
        <View style={styles.padded}>
          <BulletList items={program.whoItIsFor} />
        </View>
      </Panel>
      <Panel title="Highlights">
        <View style={styles.padded}>
          <BulletList items={program.highlights} />
        </View>
      </Panel>
      <Panel title="Equipment">
        <View style={styles.padded}>
          <BulletList items={program.equipment} />
        </View>
      </Panel>
      <Panel title="Focus">
        <View style={[styles.badges, styles.padded]}>
          {program.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </View>
      </Panel>
      <Panel title="Safety note">
        <AppText style={styles.padded}>{program.safetyNote}</AppText>
      </Panel>

      <View style={styles.trial}>
        <AppText variant="eyebrow" style={{ color: colors.ember }}>
          {TRIAL_DURATION_DAYS}-day free trial
        </AppText>
        <AppText variant="display" style={styles.trialTitle}>
          Start this program
        </AppText>
        <AppText>
          {inTrial
            ? "This program is available during the free trial on every plan."
            : "This program is part of a Gymmy subscription. Every plan begins with a free trial."}
        </AppText>
        <Button icon={ArrowRight} label="Start Free Trial" onPress={() => go("/checkout")} />
        <Button variant="outline" label="Compare plans" onPress={() => go("/pricing")} />
      </View>

      {related.length > 0 ? (
        <Section title="Related programs">
          <CardGrid items={related} keyOf={(item) => item.id} render={(item) => <ProgramCard program={item} />} />
        </Section>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  lead: { fontSize: 16, lineHeight: 25 },
  facts: { flexDirection: "row", flexWrap: "wrap", borderTopWidth: 1, borderLeftWidth: 1, borderColor: colors.line },
  fact: { width: "50%", gap: 6, padding: 14, borderRightWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  factValue: { fontFamily: fonts.display, fontSize: 24, lineHeight: 26, color: colors.bone, textTransform: "uppercase" },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  week: { flexDirection: "row", gap: 14, padding: 16 },
  weekNumber: { minWidth: 58, fontFamily: fonts.display, fontSize: 22, lineHeight: 24, color: colors.ember, textTransform: "uppercase" },
  main: { flex: 1, gap: 4 },
  exercise: { gap: 8, padding: 16 },
  numbers: { flexDirection: "row", gap: 12, marginTop: 4 },
  number: { flex: 1, gap: 2 },
  small: { fontSize: 10 },
  padded: { padding: 16 },
  trial: { gap: 14, padding: 20, borderWidth: 1, borderColor: colors.ember, backgroundColor: colors.graphite },
  trialTitle: { fontSize: 32, lineHeight: 34 },
});
