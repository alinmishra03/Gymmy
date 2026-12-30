import { type ReactNode, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  formatInrFromPaise,
  formatShortDate,
  mapBackendSubscriptionStatus,
  type MembershipStateDto,
} from "@core/models/member-api";
import { Panel } from "@/components/dashboard";
import { SubscriptionStatusBadge } from "@/components/console";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, Chips, EmptyState, LinkRow, Stepper } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { MEMBER_NAV, useGo } from "@/lib/navigation";
import { ENVIRONMENTS, FITNESS_LEVELS, GOAL_RANGE } from "@/lib/workouts";
import { useAuth } from "@/state/auth-store";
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
  const { user, signedIn, restrictedSession, refreshUser, signOut } = useAuth();
  const [membership, setMembership] = useState<MembershipStateDto | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    mobileApi
      .getMembership()
      .then((data) => {
        if (active) setMembership(data);
      })
      .catch(() => {
        // Membership status fails gracefully if unavailable.
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

  const updatePref = async (patch: {
    fitnessLevel?: "Beginner" | "Intermediate" | "Advanced";
    preferredEnvironment?: "Gym" | "Home" | "Hybrid";
    weeklyGoalSessions?: number;
  }) => {
    if (!signedIn) return;
    setSaving(true);
    setError(null);
    try {
      await mobileApi.updateProfile(patch);
      await refreshUser();
    } catch (err) {
      setError(getMobileErrorMessage(err, "Unable to save preference."));
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.avatarInitials ?? "G";
  const subscription = signedIn ? (membership?.subscription ?? null) : null;
  const subStatus = mapBackendSubscriptionStatus(subscription?.status);

  return (
    <Screen>
      <View style={styles.identity}>
        <View accessible={false} style={styles.avatar}>
          <AppText maxFontSizeMultiplier={1} style={styles.initials}>
            {initials}
          </AppText>
        </View>
        <View style={styles.name}>
          <AppText variant="display" style={styles.fullName}>
            {user?.fullName ?? "Guest"}
          </AppText>
          <AppText>{user?.email ?? "Sign in to sync your training"}</AppText>
        </View>
      </View>

      <AppText variant="caption">
        {signedIn
          ? restrictedSession
            ? "Account active (email verification pending)."
            : `Signed in · Member since ${user?.memberSinceLabel ?? "—"}`
          : "You are browsing as a guest. Log in or create an account to save workouts and enrollments."}
      </AppText>

      {signedIn ? (
        <Button variant="outline" label="Log out" onPress={() => void signOut()} />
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

      {signedIn ? (
        <Panel title="Membership status" aside={<SubscriptionStatusBadge status={subStatus} />}>
          <View style={styles.planHeader}>
            <AppText variant="display" style={styles.planName}>
              {subscription?.planName ?? (restrictedSession ? "Unverified" : "Free tier")}
            </AppText>
          </View>
          <View style={[styles.row, styles.divided]}>
            <AppText>Access state</AppText>
            <AppText variant="title" style={styles.rowValue}>
              {membership?.entitlement.state ?? "free"}
            </AppText>
          </View>
          {subscription?.trialEndsAt ? (
            <View style={[styles.row, styles.divided]}>
              <AppText>Trial ends</AppText>
              <AppText variant="title" style={styles.rowValue}>
                {formatShortDate(subscription.trialEndsAt)}
              </AppText>
            </View>
          ) : null}
          {subscription?.amountPaise ? (
            <View style={[styles.row, styles.divided]}>
              <AppText>Plan amount</AppText>
              <AppText variant="title" style={styles.rowValue}>
                {formatInrFromPaise(subscription.amountPaise)}
              </AppText>
            </View>
          ) : null}
          <View style={[styles.setting, styles.divided]}>
            <Button variant="outline" label="Subscription details" onPress={() => go("/dashboard/subscription")} />
          </View>
        </Panel>
      ) : null}

      {signedIn && user ? (
        <Panel title="Training preferences" description={saving ? "Saving to account…" : "Synced with your Gymmy account"}>
          {error ? (
            <View style={styles.setting}>
              <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
                {error}
              </AppText>
            </View>
          ) : null}
          <View style={styles.setting}>
            <AppText variant="title">Fitness level</AppText>
            <Chips
              label="Fitness level"
              options={FITNESS_LEVELS}
              value={user.fitnessLevel}
              onChange={(fitnessLevel) => void updatePref({ fitnessLevel })}
            />
          </View>
          <Setting label="Where you train">
            <Chips
              label="Where you train"
              options={ENVIRONMENTS}
              value={user.preferredEnvironment}
              onChange={(preferredEnvironment) => void updatePref({ preferredEnvironment })}
            />
          </Setting>
          <Setting label="Weekly goal" hint="Used on your dashboard and progress charts">
            <Stepper
              label="weekly goal"
              value={user.weeklyGoalSessions}
              display={`${user.weeklyGoalSessions} / week`}
              onChange={(weeklyGoalSessions) => void updatePref({ weeklyGoalSessions })}
              {...GOAL_RANGE}
            />
          </Setting>
        </Panel>
      ) : (
        <Panel title="Account settings">
          <EmptyState title="Not signed in" message="Log in to customize your fitness level and weekly session goal." />
        </Panel>
      )}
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
