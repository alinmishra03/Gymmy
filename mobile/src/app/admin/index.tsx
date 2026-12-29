import Dumbbell from "lucide-react-native/icons/dumbbell";
import Timer from "lucide-react-native/icons/timer";
import Users from "lucide-react-native/icons/users";
import WalletCards from "lucide-react-native/icons/wallet-cards";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  DEMO_ADMIN_PLATFORM_SERIES,
  DEMO_ADMIN_SUBSCRIPTIONS,
  DEMO_ADMIN_TRIALS,
  DEMO_ADMIN_USERS,
} from "@core/data/admin-demo";
import { NUTRITION_GUIDES } from "@core/data/nutrition";
import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { ConsoleScreen, RecordList, SubscriptionStatusBadge, TrialStateBadge } from "@/components/console";
import { Panel, StatCard, WeeklyChart } from "@/components/dashboard";
import { Chips } from "@/components/ui";
import { useGo } from "@/lib/navigation";

const OPEN_TRIALS = DEMO_ADMIN_TRIALS.filter((trial) => trial.state === "Active Trial" || trial.state === "Ending Soon");
const ACTIVE_COUNT = DEMO_ADMIN_SUBSCRIPTIONS.filter((item) => item.status === "active").length;
const METRICS = ["Active users", "Trial starts"] as const;

export default function AdminOverviewScreen() {
  const go = useGo();
  const [metric, setMetric] = useState<(typeof METRICS)[number]>("Active users");

  return (
    <ConsoleScreen
      area="admin"
      current="/admin"
      title="Admin overview"
      description="A preview of the admin console using sample records. Figures are counted from the sample dataset, not from real members."
    >
      <View style={styles.stats}>
        <StatCard label="Sample users" value={String(DEMO_ADMIN_USERS.length)} note="Records in the sample dataset" icon={Users} />
        <StatCard label="Open trials" value={String(OPEN_TRIALS.length)} note="Active or ending soon (sample)" icon={Timer} />
        <StatCard label="Active subscriptions" value={String(ACTIVE_COUNT)} note="Of the sample subscriptions" icon={WalletCards} />
        <StatCard
          label="Content items"
          value={String(WORKOUT_PROGRAMS.length + NUTRITION_GUIDES.length)}
          note={`${WORKOUT_PROGRAMS.length} programs · ${NUTRITION_GUIDES.length} guides`}
          icon={Dumbbell}
        />
      </View>

      <Panel title={`${metric} per week`} description="Illustrative sample series, not real platform activity">
        <View style={styles.metric}>
          <Chips label="Chart metric" options={METRICS} value={metric} onChange={setMetric} />
        </View>
        <WeeklyChart
          unit={metric.toLowerCase()}
          data={DEMO_ADMIN_PLATFORM_SERIES.map((point) => ({
            label: point.period,
            value: metric === "Active users" ? point.activeDemoUsers : point.trialStarts,
          }))}
        />
      </Panel>

      <Panel
        title="Trials needing attention"
        description="Sample records"
        action={{ label: "All trials", onPress: () => go("/admin/trials", "replace") }}
      >
        <RecordList
          empty="No open sample trials."
          items={OPEN_TRIALS.map((trial) => ({
            id: trial.id,
            title: trial.memberName,
            subtitle: `Ends ${trial.endsLabel} · ${trial.selectedPlan}`,
            badge: <TrialStateBadge state={trial.state} />,
            fields: [],
          }))}
        />
      </Panel>

      <Panel
        title="Recent subscriptions"
        description="Sample records"
        action={{ label: "Manage", onPress: () => go("/admin/subscriptions", "replace") }}
      >
        <RecordList
          empty="No sample subscriptions."
          items={DEMO_ADMIN_SUBSCRIPTIONS.map((row) => ({
            id: row.id,
            title: row.memberName,
            subtitle: row.id.toUpperCase(),
            badge: <SubscriptionStatusBadge status={row.status} />,
            fields: [
              ["Plan", row.planName],
              ["Amount", row.amountPlaceholder],
              ["Next event", row.nextEventLabel],
            ],
          }))}
        />
      </Panel>
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  metric: { paddingHorizontal: 16, paddingTop: 16 },
});
