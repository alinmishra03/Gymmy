import type { ReactNode } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { DEFAULT_PRICING_CONFIG } from "@core/config/pricing";
import { DEMO_SUBSCRIPTION } from "@core/data/dashboard-demo";
import { getPlanById, getPlanPriceLabel } from "@core/logic/subscription";
import { Panel } from "@/components/dashboard";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Badge, BulletList, Button, Chips, EmptyState, LinkRow, Stepper, Toggle } from "@/components/ui";
import { describeMember } from "@/lib/member";
import { MEMBER_NAV, useGo } from "@/lib/navigation";
import { ENVIRONMENTS, FITNESS_LEVELS, GOAL_RANGE } from "@/lib/workouts";
import { useDemoStore } from "@/state/demo-store";
import { colors, fonts } from "@/theme";

function Setting({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <View style={[styles.setting, styles.divided]}>
      <AppText variant="title">{label}</AppText>
      {hint ? <AppText variant="caption">{hint}</AppText> : null}
      {children}
    </View>
  );
}

export default function ProfileScreen() {
  const go = useGo();
  const { settings, updateSettings, member, signedIn, signOut, reset } = useDemoStore();
  const profile = describeMember(member);
  const plan = getPlanById(DEFAULT_PRICING_CONFIG, DEMO_SUBSCRIPTION.planId);
  const planRows = [
    ["Trial remaining", `${DEMO_SUBSCRIPTION.trialDaysRemaining ?? 0} days`],
    ["Price after trial", getPlanPriceLabel(DEFAULT_PRICING_CONFIG, DEMO_SUBSCRIPTION.planId)],
    ["Auto-renew", DEMO_SUBSCRIPTION.autoRenew ? "On" : "Off"],
  ];

  const confirmReset = () =>
    Alert.alert("Reset saved data?", "Your logged workouts, settings and preview sign-in on this phone will be deleted.", [
      { text: "Cancel", style: "cancel" },
      { text: "Reset", style: "destructive", onPress: reset },
    ]);

  return (
    <Screen>
      <View style={styles.identity}>
        <View accessible={false} style={styles.avatar}>
          <AppText maxFontSizeMultiplier={1} style={styles.initials}>
            {profile.initials}
          </AppText>
        </View>
        <View style={styles.name}>
          <AppText variant="display" style={styles.fullName}>
            {profile.fullName}
          </AppText>
          <AppText>{profile.email}</AppText>
        </View>
      </View>
      <AppText variant="caption">
        {signedIn
          ? "Preview session. Your name and email stay on this phone and no real account exists."
          : "You are viewing a sample member. Log in to try the preview with your own name."}
      </AppText>
      {signedIn ? (
        <Button variant="outline" label="Sign out of preview" onPress={signOut} />
      ) : (
        <View style={styles.pair}>
          <View style={styles.name}>
            <Button variant="outline" label="Login" onPress={() => go("/login")} />
          </View>
          <View style={styles.name}>
            <Button label="Create account" onPress={() => go("/register")} />
          </View>
        </View>
      )}

      <Panel title="Member area" description="Everything in your dashboard">
        <View style={styles.links}>
          {MEMBER_NAV.map((item) => (
            <LinkRow
              key={item.href}
              label={item.href === "/dashboard" ? "Dashboard overview" : item.label}
              onPress={() => go(item.href)}
            />
          ))}
        </View>
      </Panel>

      {plan ? (
        <Panel title="Current plan" description="Sample only. No payment method is connected">
          <View style={styles.planHeader}>
            <AppText variant="display" style={styles.planName}>
              {plan.name}
            </AppText>
            <Badge color={colors.positive}>Free trial</Badge>
          </View>
          {planRows.map(([label, value]) => (
            <View key={label} style={[styles.row, styles.divided]}>
              <AppText>{label}</AppText>
              <AppText variant="title" style={styles.rowValue}>
                {value}
              </AppText>
            </View>
          ))}
          <View style={[styles.setting, styles.divided]}>
            <AppText variant="title">What is included</AppText>
            <BulletList items={plan.features} />
            <Button variant="outline" label="Manage subscription" onPress={() => go("/dashboard/subscription")} />
          </View>
        </Panel>
      ) : (
        <Panel title="Current plan">
          <EmptyState title="No plan" message="This sample member has no plan selected." />
        </Panel>
      )}

      <Panel title="Settings" description="Saved only on this phone">
        <View style={styles.setting}>
          <AppText variant="title">Fitness level</AppText>
          <Chips
            label="Fitness level"
            options={FITNESS_LEVELS}
            value={settings.fitnessLevel}
            onChange={(fitnessLevel) => updateSettings({ fitnessLevel })}
          />
        </View>
        <Setting label="Where you train">
          <Chips
            label="Where you train"
            options={ENVIRONMENTS}
            value={settings.environment}
            onChange={(environment) => updateSettings({ environment })}
          />
        </Setting>
        <Setting label="Weekly goal" hint="Used on your dashboard and in your progress chart">
          <Stepper
            label="weekly goal"
            value={settings.weeklyGoal}
            display={`${settings.weeklyGoal} / week`}
            onChange={(weeklyGoal) => updateSettings({ weeklyGoal })}
            {...GOAL_RANGE}
          />
        </Setting>
        <View style={[styles.row, styles.divided]}>
          <View style={styles.name}>
            <AppText variant="title">Show sample workouts</AppText>
            <AppText variant="caption">Turn off to see only workouts you log</AppText>
          </View>
          <Toggle
            label="Show sample workouts"
            value={settings.showSampleHistory}
            onChange={(showSampleHistory) => updateSettings({ showSampleHistory })}
          />
        </View>
        <View style={[styles.setting, styles.divided]}>
          <Button variant="outline" label="Reset saved data" onPress={confirmReset} />
        </View>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: "row", alignItems: "center", gap: 16, paddingTop: 8 },
  avatar: { width: 64, height: 64, alignItems: "center", justifyContent: "center", backgroundColor: colors.ember },
  initials: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: colors.ink },
  name: { flex: 1, gap: 2 },
  fullName: { fontSize: 32, lineHeight: 34 },
  planHeader: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, padding: 16 },
  planName: { fontSize: 32, lineHeight: 34 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 16 },
  rowValue: { flexShrink: 1, textAlign: "right" },
  setting: { gap: 12, padding: 16 },
  pair: { flexDirection: "row", gap: 12 },
  links: { paddingHorizontal: 16 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
});
