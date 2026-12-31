import CalendarCheck from "lucide-react-native/icons/calendar-check";
import Clock from "lucide-react-native/icons/clock";
import Dumbbell from "lucide-react-native/icons/dumbbell";
import Plus from "lucide-react-native/icons/plus";
import Target from "lucide-react-native/icons/target";
import { useCallback, useEffect, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { formatShortDate, type MemberProgressDto, type WorkoutLogDto } from "@core/models/member-api";
import { SessionGate } from "@/components/console";
import { Panel, ProgressBar, StatCard, WeeklyChart } from "@/components/dashboard";
import { HistoryList } from "@/components/history-list";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, Chips, EmptyState, PageIntro } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { useGo } from "@/lib/navigation";
import type { HistoryEntry } from "@/lib/workouts";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

const METRICS = ["Sessions", "Minutes"] as const;
const PREVIEW_COUNT = 10;

export default function ProgressScreen() {
  const go = useGo();
  const { signedIn, user } = useAuth();
  const [progress, setProgress] = useState<MemberProgressDto | null>(null);
  const [workouts, setWorkouts] = useState<WorkoutLogDto[]>([]);
  const [metric, setMetric] = useState<(typeof METRICS)[number]>("Sessions");
  const [showAll, setShowAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!signedIn) return;
    setError(null);
    try {
      const [pr, wk] = await Promise.all([mobileApi.getProgress(6), mobileApi.listWorkouts(30)]);
      setProgress(pr);
      setWorkouts(wk.workouts);
    } catch (err) {
      setError(getMobileErrorMessage(err, "Unable to load workout progress."));
    }
  }, [signedIn]);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    Promise.all([mobileApi.getProgress(6), mobileApi.listWorkouts(30)])
      .then(([pr, wk]) => {
        if (!active) return;
        setProgress(pr);
        setWorkouts(wk.workouts);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(getMobileErrorMessage(err, "Unable to load workout progress."));
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

  if (!signedIn) {
    return (
      <Screen>
        <PageIntro eyebrow="Your progress" title="Track every session.">
          Log in with your Gymmy member account to record workouts and view training trends.
        </PageIntro>
        <SessionGate message="Sign in to track your workouts and weekly goal adherence.">
          <Button label="Login" onPress={() => go("/login?next=/progress")} />
          <Button variant="outline" label="Create account" onPress={() => go("/register?next=/progress")} />
        </SessionGate>
      </Screen>
    );
  }

  const trend = progress?.weeklyTrend ?? [];
  const sessions = (progress?.manual.totalWorkouts ?? 0) + (progress?.programSessions.totalCompleted ?? 0);
  const minutes = (progress?.manual.totalDurationMinutes ?? 0) + (progress?.programSessions.totalDurationMinutes ?? 0);
  const goal = progress?.consistency.weeklyGoalSessions ?? user?.weeklyGoalSessions ?? 3;
  const onGoal = trend.filter((week) => week.totalWorkouts >= goal).length;
  const bySessions = metric === "Sessions";

  const history: HistoryEntry[] = workouts.map((entry) => ({
    id: entry.id,
    dateLabel: formatShortDate(entry.performedAt),
    sessionTitle: entry.title,
    programTitle: entry.program ? entry.program.programTitle : entry.category,
    durationMinutes: entry.durationMinutes,
    completionStatus: "Completed" as const,
    own: entry.editable,
  }));

  const visible = showAll ? history : history.slice(0, PREVIEW_COUNT);

  const categoryCounts = new Map<string, number>();
  for (const w of workouts) {
    categoryCounts.set(w.category, (categoryCounts.get(w.category) ?? 0) + 1);
  }
  const categories = Array.from(categoryCounts.entries()).map(([category, count]) => ({
    category,
    sessions: count,
    percentage: workouts.length > 0 ? Math.round((count / workouts.length) * 100) : 0,
  }));

  const confirmRemove = (entry: HistoryEntry) =>
    Alert.alert("Remove workout?", `${entry.sessionTitle} will be deleted from your account.`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          void mobileApi
            .deleteWorkout(entry.id)
            .then(() => load())
            .catch((err) => setError(getMobileErrorMessage(err)));
        },
      },
    ]);

  return (
    <Screen>
      <PageIntro eyebrow="Your progress" title="Keep it steady.">
        Workouts and program sessions synced to your Gymmy account.
      </PageIntro>

      {error ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </AppText>
      ) : null}

      <Button icon={Plus} label="Log a workout" onPress={() => go("/progress/log")} />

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
        description={bySessions ? "Workouts completed. Dashed line marks your goal" : "Minutes trained each week"}
      >
        <View style={styles.metric}>
          <Chips label="Chart metric" options={METRICS} value={metric} onChange={setMetric} />
        </View>
        {trend.length === 0 ? (
          <EmptyState title="No weekly data yet" message="Log workouts above to build your trend chart." />
        ) : (
          <WeeklyChart
            unit={bySessions ? "workouts completed" : "minutes trained"}
            data={trend.map((week) => ({
              label: formatShortDate(week.weekStart),
              value: bySessions ? week.totalWorkouts : week.durationMinutes,
              target: bySessions ? goal : undefined,
            }))}
          />
        )}
      </Panel>

      {categories.length > 0 ? (
        <Panel title="Training mix" description="Breakdown across recorded categories">
          <View style={styles.mix}>
            {categories.map((item) => (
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
        <StatCard label="Total sessions" value={String(sessions)} note="Last 6 weeks" icon={Dumbbell} />
        <StatCard label="Total minutes" value={String(minutes)} note="Last 6 weeks" icon={Clock} />
        <StatCard
          label="Average session"
          value={sessions > 0 ? `${Math.round(minutes / sessions)} min` : "—"}
          note="Minutes per session"
          icon={CalendarCheck}
        />
        <StatCard label="Weeks on goal" value={`${onGoal}/${trend.length}`} note="Weekly goal reached" icon={Target} />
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
