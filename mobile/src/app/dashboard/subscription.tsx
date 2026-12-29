import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DEFAULT_PRICING_CONFIG } from "@core/config/pricing";
import { DEMO_SUBSCRIPTION } from "@core/data/dashboard-demo";
import { formatPlanPriceWithDuration, getPlanById } from "@core/logic/subscription";
import { ConsoleScreen, SubscriptionStatusBadge } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { PlanPicker } from "@/components/plans";
import { AppText } from "@/components/typography";
import { Button, DetailRows, Notice, Toggle } from "@/components/ui";
import { colors } from "@/theme";

export default function SubscriptionScreen() {
  const [planId, setPlanId] = useState(DEMO_SUBSCRIPTION.planId);
  const [autoRenew, setAutoRenew] = useState(DEMO_SUBSCRIPTION.autoRenew);
  const [status, setStatus] = useState(DEMO_SUBSCRIPTION.status);
  const plan = getPlanById(DEFAULT_PRICING_CONFIG, planId) ?? DEFAULT_PRICING_CONFIG[0];
  const cancelled = status === "cancelled";

  return (
    <ConsoleScreen
      area="member"
      current="/dashboard/subscription"
      title="Subscription status"
      description="Your current plan, trial, and renewal settings."
    >
      <Panel title="Current plan" aside={<SubscriptionStatusBadge status={status} />}>
        <View style={styles.body}>
          <AppText variant="display">{plan.name}</AppText>
          <AppText>{plan.tagline}</AppText>
          <View style={styles.rows}>
            <DetailRows
              rows={[
                ["Billing period", plan.durationLabel],
                ["Trial remaining", cancelled ? "—" : `${DEMO_SUBSCRIPTION.trialDaysRemaining ?? 0} days`],
                ["Price after trial", formatPlanPriceWithDuration(plan)],
                ["Next charge", cancelled ? "None" : DEMO_SUBSCRIPTION.renewalDateLabel],
              ]}
            />
          </View>
          <View style={styles.renew}>
            <View style={styles.flex}>
              <AppText variant="title">Auto-renew</AppText>
              <AppText variant="caption">Continue on this plan when the period ends</AppText>
            </View>
            <Toggle label="Auto-renew" value={autoRenew && !cancelled} onChange={setAutoRenew} disabled={cancelled} />
          </View>
          <Button
            variant="outline"
            label={cancelled ? "Resume trial" : "Cancel trial"}
            onPress={() => setStatus(cancelled ? "trialing" : "cancelled")}
          />
          <Notice>Changes on this page update the screen only. No subscription exists and nothing is billed.</Notice>
        </View>
      </Panel>
      <Panel title="Change plan" description="Every plan includes the same free trial">
        <View style={styles.body}>
          <PlanPicker detailed value={planId} onChange={setPlanId} disabled={cancelled} />
        </View>
      </Panel>
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  body: { gap: 16, padding: 16 },
  rows: { paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  renew: { flexDirection: "row", alignItems: "center", gap: 16 },
});
