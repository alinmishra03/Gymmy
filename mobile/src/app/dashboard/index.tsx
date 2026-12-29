import ArrowRight from "lucide-react-native/icons/arrow-right";
import CalendarCheck from "lucide-react-native/icons/calendar-check";
import Clock from "lucide-react-native/icons/clock";
import Dumbbell from "lucide-react-native/icons/dumbbell";
import Timer from "lucide-react-native/icons/timer";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { DEMO_ENROLLED_PROGRAMS, DEMO_SUBSCRIPTION } from "@core/data/dashboard-demo";
import { ConsoleScreen, SubscriptionStatusBadge } from "@/components/console";
import { Panel, ProgressBar, StatCard, WeeklyChart } from "@/components/dashboard";
import { HistoryList } from "@/components/history-list";
import { AppText } from "@/components/typography";
import { Button, DetailRows, EmptyState } from "@/components/ui";
import { contentImage } from "@/lib/images";
import { describeMember } from "@/lib/member";
import { useGo } from "@/lib/navigation";
import { useDemoStore, useTraining } from "@/state/demo-store";
import { colors } from "@/theme";

const RECENT_COUNT = 4;

export default function DashboardScreen() {
  const go = useGo();
  const { member } = useDemoStore();
  const { weeks, history } = useTraining();
  const latest = weeks[weeks.length - 1];
  const totalSessions = weeks.reduce((sum, week) => sum + week.sessionsCompleted, 0);

  return (
    <ConsoleScreen
      area="member"
      current="/dashboard"
      title={`Welcome back, ${describeMember(member).firstName}.`}
      description="Your programs, weekly sessions and subscription in one place, shown with sample data."
    >
      <Button icon={ArrowRight} label="Continue training" onPress={() => go("/dashboard/programs")} />

      <View style={styles.stats}>
        <StatCard label="Sessions this week" value={`${latest.sessionsCompleted}/${latest.targetSessions}`} note="Against your weekly goal" icon={CalendarCheck} />
        <StatCard label="Minutes this week" value={String(latest.minutesTrained)} note="Total training time" icon={Clock} />
        <StatCard label={`Sessions, ${weeks.length} weeks`} value={String(totalSessions)} note="Across all programs" icon={Dumbbell} />
        <StatCard label="Trial days left" value={String(DEMO_SUBSCRIPTION.trialDaysRemaining ?? "—")} note="Quarterly plan" icon={Timer} />
      </View>

      <Panel
        title="My programs"
        description="Pick up your next session"
        action={{ label: "View all", onPress: () => go("/dashboard/programs") }}
      >
        {DEMO_ENROLLED_PROGRAMS.map((program, index) => (
          <Pressable
            key={program.programSlug}
            accessibilityRole="button"
            onPress={() => go(`/programs/${program.programSlug}`)}
            style={({ pressed }) => [styles.program, index > 0 && styles.divided, pressed && { opacity: 0.7 }]}
          >
            <Image source={contentImage(program.coverImage)} accessible={false} style={styles.programImage} />
            <View style={styles.programBody}>
              <AppText variant="eyebrow" style={styles.small}>
                {program.level} · Week {program.currentWeek} of {program.totalWeeks}
              </AppText>
              <AppText variant="title">{program.programTitle}</AppText>
              <AppText variant="caption">Next: {program.nextSessionLabel}</AppText>
              <View style={styles.progressRow}>
                <ProgressBar
                  value={(program.completedSessions / program.totalSessions) * 100}
                  label={`${program.programTitle} progress`}
                />
                <AppText variant="caption">
                  {program.completedSessions}/{program.totalSessions}
                </AppText>
              </View>
            </View>
          </Pressable>
        ))}
      </Panel>

      <Panel
        title="Weekly sessions"
        description="Dashed line marks your weekly goal"
        action={{ label: "Charts", onPress: () => go("/progress") }}
      >
        <WeeklyChart
          unit="sessions completed"
          data={weeks.map((week) => ({
            label: week.label,
            value: week.sessionsCompleted,
            target: week.targetSessions,
          }))}
        />
      </Panel>

      <Panel title="Recent workouts" description="Latest and upcoming sessions">
        {history.length > 0 ? (
          <HistoryList entries={history.slice(0, RECENT_COUNT)} />
        ) : (
          <EmptyState title="No workouts yet" message="Log a workout in the Progress tab and it will appear here." />
        )}
      </Panel>

      <Panel
        title="Subscription"
        description={DEMO_SUBSCRIPTION.planName}
        aside={<SubscriptionStatusBadge status={DEMO_SUBSCRIPTION.status} />}
      >
        <View style={styles.subscription}>
          <DetailRows
            rows={[
              ["Trial remaining", `${DEMO_SUBSCRIPTION.trialDaysRemaining ?? 0} days`],
              ["Renewal", DEMO_SUBSCRIPTION.renewalDateLabel],
              ["Price", DEMO_SUBSCRIPTION.billingPlaceholder],
            ]}
          />
          <Button variant="outline" label="Manage subscription" onPress={() => go("/dashboard/subscription")} />
        </View>
      </Panel>
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  program: { flexDirection: "row", gap: 14, padding: 16 },
  programImage: { width: 76, height: 76, backgroundColor: colors.graphite },
  programBody: { flex: 1, gap: 4 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 6 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  small: { fontSize: 10, letterSpacing: 1 },
  subscription: { gap: 18, padding: 16 },
});
