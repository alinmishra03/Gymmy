import { useLocalSearchParams } from "expo-router";
import CircleCheck from "lucide-react-native/icons/circle-check";
import CreditCard from "lucide-react-native/icons/credit-card";
import Lock from "lucide-react-native/icons/lock";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DEFAULT_PRICING_CONFIG, TRIAL_DURATION_DAYS } from "@core/config/pricing";
import { formatPlanPriceWithDuration, getPlanById } from "@core/logic/subscription";
import type { PlanId } from "@core/models/subscription";
import { PageHero } from "@/components/marketing";
import { PlanPicker } from "@/components/plans";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, DetailRows, Notice } from "@/components/ui";
import { describeMember } from "@/lib/member";
import { programsHref, useGo } from "@/lib/navigation";
import { useDemoStore } from "@/state/demo-store";
import { colors } from "@/theme";

const FALLBACK_PLAN = DEFAULT_PRICING_CONFIG.find((plan) => plan.featured) ?? DEFAULT_PRICING_CONFIG[0];

export default function CheckoutScreen() {
  return (
    <Screen
      back
      hero={
        <PageHero
          eyebrow="Checkout preview"
          title="Start your free trial."
          description={`Pick a plan to begin a ${TRIAL_DURATION_DAYS}-day free trial. This checkout is a preview and nothing is charged.`}
        />
      }
    >
      <CheckoutFlow />
    </Screen>
  );
}

function CheckoutFlow() {
  const go = useGo();
  const params = useLocalSearchParams<{ plan?: string }>();
  const { member, signedIn } = useDemoStore();
  const [planId, setPlanId] = useState<PlanId>((getPlanById(DEFAULT_PRICING_CONFIG, params.plan) ?? FALLBACK_PLAN).id);
  const [confirmed, setConfirmed] = useState(false);
  const plan = getPlanById(DEFAULT_PRICING_CONFIG, planId) ?? FALLBACK_PLAN;
  const next = encodeURIComponent(`/checkout?plan=${planId}`);

  if (!signedIn) {
    return (
      <View style={styles.message}>
        <Lock size={32} color={colors.ember} />
        <AppText variant="display" style={styles.center}>
          Log in to continue
        </AppText>
        <AppText style={styles.center}>
          You need a Gymmy account before starting a free trial or choosing a subscription.
        </AppText>
        <View style={styles.actions}>
          <Button label="Login" onPress={() => go(`/login?next=${next}`)} />
          <Button variant="outline" label="Create account" onPress={() => go(`/register?next=${next}`)} />
        </View>
      </View>
    );
  }

  if (confirmed) {
    return (
      <View accessibilityLiveRegion="polite" style={styles.message}>
        <CircleCheck size={40} color={colors.ember} />
        <AppText variant="display" style={styles.center}>
          Trial preview complete
        </AppText>
        <AppText style={styles.center}>
          You selected the {plan.name} plan. Checkout is not live yet, so this was a preview only: no subscription was created, no
          payment details were collected, and nothing was charged.
        </AppText>
        <View style={styles.actions}>
          <Button label="Open dashboard" onPress={() => go("/dashboard", "replace")} />
          <Button variant="outline" label="Browse programs" onPress={() => go(programsHref())} />
        </View>
      </View>
    );
  }

  return (
    <>
      <AppText variant="display" style={styles.step}>
        1. Choose your plan
      </AppText>
      <PlanPicker value={planId} onChange={setPlanId} />

      <AppText variant="display" style={styles.step}>
        2. Payment
      </AppText>
      <View style={styles.payment}>
        <CreditCard size={20} color={colors.smoke} />
        <AppText style={styles.flex}>
          <AppText variant="title">No payment gateway is connected. </AppText>
          Card entry will appear here once billing is live. This preview does not ask for or store payment details.
        </AppText>
      </View>

      <View style={styles.summary}>
        <AppText variant="eyebrow">Order summary</AppText>
        <AppText variant="display">{plan.name}</AppText>
        <AppText>{plan.tagline}</AppText>
        <View style={styles.rows}>
          <DetailRows
            rows={[
              ["Account", describeMember(member).email],
              ["Billing period", plan.durationLabel],
              ["Free trial", `${plan.trialDays} days`],
              ["Price after trial", formatPlanPriceWithDuration(plan)],
              ["Due today", "Nothing (preview)"],
            ]}
          />
        </View>
        <Button label="Start trial preview" onPress={() => setConfirmed(true)} />
        <Notice>
          Pressing the button completes a preview only. No subscription, charge, or email is created.
        </Notice>
        <Button variant="outline" label="Switch account" onPress={() => go(`/login?next=${next}`)} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  message: {
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 36,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.coal,
  },
  actions: { alignSelf: "stretch", gap: 12, marginTop: 8 },
  step: { fontSize: 30, lineHeight: 32, marginTop: 4 },
  payment: { flexDirection: "row", gap: 14, padding: 16, borderWidth: 1, borderStyle: "dashed", borderColor: colors.smoke, backgroundColor: colors.coal },
  summary: { gap: 14, padding: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  rows: { paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
});
