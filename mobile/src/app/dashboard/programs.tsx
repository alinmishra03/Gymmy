import Check from "lucide-react-native/icons/check";
import RotateCcw from "lucide-react-native/icons/rotate-ccw";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DEMO_ENROLLED_PROGRAMS } from "@core/data/dashboard-demo";
import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { ProgramCard } from "@/components/cards";
import { ConsoleScreen } from "@/components/console";
import { ProgressBar } from "@/components/dashboard";
import { Section } from "@/components/marketing";
import { AppText } from "@/components/typography";
import { Button, CardGrid, HeroImage } from "@/components/ui";
import { programsHref, useGo } from "@/lib/navigation";
import { colors } from "@/theme";

const ENROLLED = new Set(DEMO_ENROLLED_PROGRAMS.map((program) => program.programSlug));
const SUGGESTIONS = WORKOUT_PROGRAMS.filter((program) => !ENROLLED.has(program.slug)).slice(0, 3);

export default function MyProgramsScreen() {
  const go = useGo();
  const [extra, setExtra] = useState<Record<string, number>>({});

  return (
    <ConsoleScreen
      area="member"
      current="/dashboard/programs"
      title="My programs"
      description="The programs you are following, with your progress through each block."
    >
      <CardGrid
        items={DEMO_ENROLLED_PROGRAMS}
        keyOf={(program) => program.programSlug}
        render={(program) => {
          const added = extra[program.programSlug] ?? 0;
          const completed = Math.min(program.totalSessions, program.completedSessions + added);
          const percent = (completed / program.totalSessions) * 100;
          const setAdded = (next: number) => setExtra((current) => ({ ...current, [program.programSlug]: next }));
          return (
            <View style={styles.card}>
              <HeroImage image={program.coverImage} alt={program.programTitle} />
              <View style={styles.body}>
                <AppText variant="eyebrow">
                  {program.level} · Week {program.currentWeek} of {program.totalWeeks}
                </AppText>
                <AppText variant="display" style={styles.title}>
                  {program.programTitle}
                </AppText>
                <AppText>Next session: {program.nextSessionLabel}</AppText>
                <View style={styles.counts}>
                  <AppText variant="caption" accessibilityLiveRegion="polite">
                    {completed} of {program.totalSessions} sessions
                  </AppText>
                  <AppText variant="caption">{Math.round(percent)}%</AppText>
                </View>
                <View style={styles.bar}>
                  <ProgressBar value={percent} label={`${program.programTitle} progress`} />
                </View>
                <Button
                  icon={Check}
                  label="Mark session done"
                  disabled={completed >= program.totalSessions}
                  onPress={() => setAdded(added + 1)}
                />
                {added > 0 ? <Button variant="outline" icon={RotateCcw} label="Undo" onPress={() => setAdded(0)} /> : null}
                <Button variant="outline" label="Program details" onPress={() => go(`/programs/${program.programSlug}`)} />
              </View>
            </View>
          );
        }}
      />
      <AppText variant="caption">
        Progress changes here are a preview and reset when you leave the page. To keep a session, log it in the Progress tab.
      </AppText>
      <Section title="More to explore">
        <CardGrid items={SUGGESTIONS} keyOf={(program) => program.id} render={(program) => <ProgramCard program={program} />} />
        <Button variant="outline" label="Browse library" onPress={() => go(programsHref())} />
      </Section>
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  body: { gap: 12, padding: 16 },
  title: { fontSize: 30, lineHeight: 32 },
  counts: { flexDirection: "row", justifyContent: "space-between", gap: 12, marginTop: 4 },
  bar: { flexDirection: "row" },
});
