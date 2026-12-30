import ArrowRight from "lucide-react-native/icons/arrow-right";
import CalendarCheck from "lucide-react-native/icons/calendar-check";
import Clock from "lucide-react-native/icons/clock";
import Dumbbell from "lucide-react-native/icons/dumbbell";
import Timer from "lucide-react-native/icons/timer";
import { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import {
  formatShortDate,
  mapBackendSubscriptionStatus,
  programCoverBySlug,
  type MemberOverviewDto,
  type MemberProgressDto,
  type WorkoutLogDto,
} from "@core/models/member-api";
import { ConsoleScreen, SubscriptionStatusBadge } from "@/components/console";
import { Panel, ProgressBar, StatCard, WeeklyChart } from "@/components/dashboard";
import { HistoryList } from "@/components/history-list";
import { AppText } from "@/components/typography";
import { Button, DetailRows, EmptyState } from "@/components/ui";
import { contentImage } from "@/lib/images";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { useGo } from "@/lib/navigation";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export default function DashboardScreen() {
  const go = useGo();
  const { user, signedIn } = useAuth();
  const [overview, setOverview] = useState<MemberOverviewDto | null>(null);
  const [progress, setProgress] = useState<MemberProgressDto | null>(null);
  const [workouts, setWorkouts] = useState<WorkoutLogDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    Promise.all([
      mobileApi.getOverview(),
      mobileApi.getProgress(6).catch(() => null),
      mobileApi.listWorkouts(4).catch(() => ({ workouts: [] })),
    ])
      .then(([ov, pr, wk]) => {
        if (!active) return;
        setOverview(ov);
        setProgress(pr);
        setWorkouts(wk.workouts);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(getMobileErrorMessage(err, "Unable to load your dashboard."));
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

  const firstName = user?.fullName?.split(/\s+/)[0] || "Member";
  const trend = progress?.weeklyTrend ?? [];
  const latestWeek = trend[trend.length - 1];
  const goal = progress?.consistency.weeklyGoalSessions ?? user?.weeklyGoalSessions ?? 3;
  const totalMinutes = trend.reduce((sum, w) => sum + w.durationMinutes, 0);
  const activePrograms = overview?.programsSummary.activeEnrollments ?? [];
  const subStatus = mapBackendSubscriptionStatus(overview?.membershipSummary.subscriptionStatus);

  return (
    <ConsoleScreen
      current="/dashboard"
      title={`Welcome back, ${firstName}.`}
      description="Your programs, workouts, and membership state synchronized from your account."
    >
      {error ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </AppText>
      ) : null}

      <Button icon={ArrowRight} label="My programs" onPress={() => go("/dashboard/programs")} />

      <View style={styles.stats}>
        <StatCard
          label="This week"
          value={`${latestWeek?.totalWorkouts ?? 0}/${goal}`}
          note="Against weekly goal"
          icon={CalendarCheck}
        />
        <StatCard label="Minutes, 6w" value={String(totalMinutes)} note="Total training logged" icon={Clock} />
        <StatCard
          label="Active programs"
          value={String(overview?.programsSummary.activeCount ?? 0)}
          note="Current enrollments"
          icon={Dumbbell}
        />
        <StatCard
          label="Membership"
          value={overview?.membershipSummary.state ?? "free"}
          note={overview?.membershipSummary.trialEndsAt ? `Ends ${formatShortDate(overview.membershipSummary.trialEndsAt)}` : "Access tier"}
          icon={Timer}
        />
      </View>

      <Panel
        title="My programs"
        description="Your active training blocks"
        action={{ label: "Manage", onPress: () => go("/dashboard/programs") }}
      >
        {activePrograms.length === 0 ? (
          <EmptyState title="No active programs" message="Open My Programs to browse and enroll." />
        ) : (
          activePrograms.map((program, index) => (
            <Pressable
              key={program.id}
              accessibilityRole="button"
              onPress={() => go("/dashboard/programs")}
              style={({ pressed }) => [styles.program, index > 0 && styles.divided, pressed && { opacity: 0.7 }]}
            >
              <Image
                source={contentImage(programCoverBySlug(program.programSlug, program.programEnvironment))}
                accessible={false}
                style={styles.programImage}
              />
              <View style={styles.programBody}>
                <AppText variant="eyebrow" style={styles.small}>
                  {program.programLevel} · Week {program.currentWeek}
                </AppText>
                <AppText variant="title">{program.programTitle}</AppText>
                <View style={styles.progressRow}>
                  <ProgressBar value={program.completionPercent} label={`${program.programTitle} progress`} />
                  <AppText variant="caption">
                    {program.completedCount}/{program.totalSessions}
                  </AppText>
                </View>
              </View>
            </Pressable>
          ))
        )}
      </Panel>

      <Panel
        title="Weekly sessions"
        description="Dashed line marks your weekly goal"
        action={{ label: "Charts", onPress: () => go("/progress") }}
      >
        {trend.length === 0 ? (
          <EmptyState title="No sessions yet" message="Log a workout in the Progress tab." />
        ) : (
          <WeeklyChart
            unit="workouts completed"
            data={trend.map((week) => ({
              label: formatShortDate(week.weekStart),
              value: week.totalWorkouts,
              target: goal,
            }))}
          />
        )}
      </Panel>

      <Panel title="Recent workouts" description="Synced workout entries">
        {workouts.length > 0 ? (
          <HistoryList
            entries={workouts.map((entry) => ({
              id: entry.id,
              dateLabel: formatShortDate(entry.performedAt),
              sessionTitle: entry.title,
              programTitle: entry.program ? entry.program.programTitle : entry.category,
              durationMinutes: entry.durationMinutes,
              completionStatus: "Completed" as const,
              own: entry.editable,
            }))}
          />
        ) : (
          <EmptyState title="No workouts yet" message="Log a workout in the Progress tab and it will appear here." />
        )}
      </Panel>

      <Panel
        title="Membership"
        aside={<SubscriptionStatusBadge status={subStatus} />}
        action={{ label: "Details", onPress: () => go("/dashboard/subscription") }}
      >
        <View style={styles.subBody}>
          <DetailRows
            rows={[
              ["Status", overview?.membershipSummary.state ?? "free"],
              ["Protected nutrition", overview?.nutritionSummary.canAccessProtectedContent ? "Unlocked" : "Locked"],
              ["Trial used", overview?.membershipSummary.trialUsed ? "Yes" : "Eligible"],
            ]}
          />
        </View>
      </Panel>
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  program: { flexDirection: "row", gap: 14, padding: 16 },
  programImage: { width: 72, height: 72, backgroundColor: colors.graphite },
  programBody: { flex: 1, gap: 4 },
  small: { fontSize: 10 },
  progressRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 },
  subBody: { padding: 16 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
});
