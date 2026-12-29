import CalendarCheck from "lucide-react-native/icons/calendar-check";
import Clock from "lucide-react-native/icons/clock";
import Dumbbell from "lucide-react-native/icons/dumbbell";
import Plus from "lucide-react-native/icons/plus";
import Target from "lucide-react-native/icons/target";
import { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { DEMO_CATEGORY_BREAKDOWN } from "@core/data/dashboard-demo";
import { Panel, ProgressBar, StatCard, WeeklyChart } from "@/components/dashboard";
import { HistoryList } from "@/components/history-list";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, Chips, EmptyState, PageIntro } from "@/components/ui";
import { useGo } from "@/lib/navigation";
import type { HistoryEntry } from "@/lib/workouts";
import { useDemoStore, useTraining } from "@/state/demo-store";

const METRICS = ["Sessions", "Minutes"] as const;
const PREVIEW_COUNT = 10;

export default function ProgressScreen() {
  const go = useGo();
  const { removeWorkout, settings } = useDemoStore();
  const { weeks, history } = useTraining();
  const [metric, setMetric] = useState<(typeof METRICS)[number]>("Sessions");
  const [showAll, setShowAll] = useState(false);

  const sessions = weeks.reduce((sum, week) => sum + week.sessionsCompleted, 0);
  const minutes = weeks.reduce((sum, week) => sum + week.minutesTrained, 0);
  const onGoal = weeks.filter((week) => week.sessionsCompleted >= week.targetSessions).length;
  const range = `Last ${weeks.length} weeks`;
  const bySessions = metric === "Sessions";
  const visible = showAll ? history : history.slice(0, PREVIEW_COUNT);

  const logWorkout = () => go("/progress/log");
  const confirmRemove = (entry: HistoryEntry) =>
    Alert.alert("Remove workout?", `${entry.sessionTitle} will be deleted from this phone.`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => removeWorkout(entry.id) },
    ]);

  return (
    <Screen>
      <PageIntro eyebrow="Your progress" title="Keep it steady.">
        Sample data plus any workouts you log. Your entries stay on this phone.
      </PageIntro>
      <Button icon={Plus} label="Log a workout" onPress={logWorkout} />

      <Panel title="Workout history" description="Your latest entries come first">
        {history.length > 0 ? (
          <HistoryList entries={visible} onRemove={confirmRemove} />
        ) : (
          <EmptyState title="No workouts yet" message="Log your first workout and it will appear here." />
        )}
        {history.length > PREVIEW_COUNT ? (
          <View style={styles.more}>
            <Button
              variant="outline"
              label={showAll ? "Show fewer" : `Show all ${history.length}`}
              onPress={() => setShowAll(!showAll)}
            />
          </View>
        ) : null}
      </Panel>

      <Panel
        title="Weekly activity"
        description={bySessions ? "Sessions completed. Dashed line marks your goal" : "Minutes trained each week"}
      >
        <View style={styles.metric}>
          <Chips label="Chart metric" options={METRICS} value={metric} onChange={setMetric} />
        </View>
        <WeeklyChart
          unit={bySessions ? "sessions completed" : "minutes trained"}
          data={weeks.map((week) => ({
            label: week.label,
            value: bySessions ? week.sessionsCompleted : week.minutesTrained,
            target: bySessions ? week.targetSessions : undefined,
          }))}
        />
      </Panel>

      {settings.showSampleHistory ? (
        <Panel title="Training mix" description="Share of sample sessions by type">
          <View style={styles.mix}>
            {DEMO_CATEGORY_BREAKDOWN.map((item) => (
              <View key={item.category} style={styles.mixItem}>
                <View style={styles.mixLabel}>
                  <AppText variant="title">{item.category}</AppText>
                  <AppText variant="caption">
                    {item.sessions} sessions · {item.percentage}%
                  </AppText>
                </View>
                <View style={styles.bar}>
                  <ProgressBar value={item.percentage} label={`${item.category}, share of sessions`} />
                </View>
              </View>
            ))}
          </View>
        </Panel>
      ) : null}

      <View style={styles.stats}>
        <StatCard label="Total sessions" value={String(sessions)} note={range} icon={Dumbbell} />
        <StatCard label="Total minutes" value={String(minutes)} note={range} icon={Clock} />
        <StatCard
          label="Average session"
          value={sessions > 0 ? `${Math.round(minutes / sessions)} min` : "—"}
          note="Minutes per session"
          icon={CalendarCheck}
        />
        <StatCard label="Weeks on goal" value={`${onGoal}/${weeks.length}`} note="Weekly goal reached" icon={Target} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metric: { paddingHorizontal: 16, paddingTop: 16 },
  more: { padding: 16 },
  mix: { gap: 18, padding: 16 },
  mixItem: { gap: 8 },
  mixLabel: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  bar: { flexDirection: "row" },
});
