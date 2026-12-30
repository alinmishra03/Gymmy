import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  formatInrFromPaise,
  formatShortDate,
  mapBackendSubscriptionStatus,
  type MembershipStateDto,
} from "@core/models/member-api";
import { ConsoleScreen, SubscriptionStatusBadge } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { AppText } from "@/components/typography";
import { DetailRows, EmptyState, Notice } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export default function SubscriptionScreen() {
  const { signedIn } = useAuth();
  const [membership, setMembership] = useState<MembershipStateDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    mobileApi
      .getMembership()
      .then((data) => {
        if (active) {
          setMembership(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(getMobileErrorMessage(err, "Unable to load subscription details."));
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

  const subscription = membership?.subscription ?? null;
  const statusBadge = mapBackendSubscriptionStatus(subscription?.status);
  const plans = membership?.plans ?? [];

  return (
    <ConsoleScreen
      current="/dashboard/subscription"
      title="Subscription status"
      description="Read-only view of your current membership, trial state, and published plans."
    >
      {error ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </AppText>
      ) : null}

      <Panel title="Current membership" aside={<SubscriptionStatusBadge status={statusBadge} />}>
        <View style={styles.body}>
          <AppText variant="display">{subscription?.planName ?? "No active paid plan"}</AppText>
          <AppText variant="caption">
            Entitlement tier: {membership?.entitlement.state ?? "unknown"}
          </AppText>
          <View style={styles.rows}>
            <DetailRows
              rows={[
                [
                  "Trial status",
                  subscription?.trialEndsAt
                    ? `Ends ${formatShortDate(subscription.trialEndsAt)}`
                    : membership?.trial.used
                      ? "Used"
                      : membership?.trial.eligible
                        ? `Eligible (${membership.trial.trialDays} days)`
                        : membership?.trial.ineligibleReason ?? "Unavailable",
                ],
                ["Current period end", formatShortDate(subscription?.currentPeriodEnd)],
                ["Billing gateway", membership?.billing.available ? "Razorpay configured" : "Not configured"],
              ]}
            />
          </View>
          <Notice>
            Read-only on mobile. Trials, plan switches, and online checkout are managed from the Gymmy website.
          </Notice>
        </View>
      </Panel>

      <Panel title="Published plans" description="Reference pricing from the backend">
        <View style={styles.body}>
          {plans.length === 0 ? (
            <EmptyState title="No published plans" message="Administrators have not published membership plans yet." />
          ) : (
            plans.map((plan) => (
              <View key={plan.id} style={styles.planCard}>
                <View style={styles.planHeader}>
                  <AppText variant="title">{plan.name}</AppText>
                  <AppText variant="title" style={{ color: colors.ember }}>
                    {formatInrFromPaise(plan.amountPaise)}
                  </AppText>
                </View>
                <AppText variant="caption">
                  {plan.intervalMonths} month(s) · {plan.trialDays}-day trial
                </AppText>
                <AppText variant="caption">{plan.description}</AppText>
              </View>
            ))
          )}
        </View>
      </Panel>
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16, padding: 16 },
  rows: { paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  planCard: { gap: 4, padding: 14, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.ink },
  planHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
});
