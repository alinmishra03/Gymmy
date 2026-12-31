import { useState } from "react";
import { StyleSheet, View } from "react-native";
import type { UserProfile } from "@core/models/user";
import { ConsoleScreen } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { EmailField, Field, TextField } from "@/components/forms";
import { AppText } from "@/components/typography";
import { Button, Chips, Stepper } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { ENVIRONMENTS, FITNESS_LEVELS, GOAL_RANGE } from "@/lib/workouts";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export default function ProfileSettingsScreen() {
  const { user } = useAuth();
  // Remount once a saved session is restored, so the form starts from the member's own values.
  return <ProfileSettings key={user?.id ?? "guest"} />;
}

function ProfileSettings() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.fullName ?? "");
  const [fitnessLevel, setFitnessLevel] = useState<UserProfile["fitnessLevel"]>(user?.fitnessLevel ?? "Beginner");
  const [environment, setEnvironment] = useState<UserProfile["preferredEnvironment"]>(
    user?.preferredEnvironment ?? "Hybrid"
  );
  const [weeklyGoal, setWeeklyGoal] = useState(user?.weeklyGoalSessions ?? 3);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setSaved(false);
    setError(null);
    if (name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    setSaving(true);
    try {
      await mobileApi.updateProfile({
        name: name.trim(),
        fitnessLevel,
        preferredEnvironment: environment,
        weeklyGoalSessions: weeklyGoal,
      });
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(getMobileErrorMessage(err, "Unable to save profile settings."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ConsoleScreen
      current="/dashboard/settings"
      title="Profile settings"
      description="Update your name and training preferences on your Gymmy account."
    >
      <Panel title="Personal details">
        <View style={styles.body}>
          <TextField label="Full name" autoComplete="name" value={name} onChangeText={setName} />
          <EmailField label="Email" editable={false} value={user?.email ?? ""} onChangeText={() => {}} />
          <AppText variant="caption">
            Member since: {user?.memberSinceLabel ?? "—"} · Verification:{" "}
            {user?.emailVerified ? "Verified" : "Pending"}
          </AppText>
        </View>
      </Panel>
      <Panel title="Training preferences">
        <View style={styles.body}>
          <Field label="Fitness level">
            <Chips label="Fitness level" options={FITNESS_LEVELS} value={fitnessLevel} onChange={setFitnessLevel} />
          </Field>
          <Field label="Where you train">
            <Chips label="Where you train" options={ENVIRONMENTS} value={environment} onChange={setEnvironment} />
          </Field>
          <Field label="Weekly session goal" hint="Between 1 and 7 sessions per week.">
            <Stepper
              label="weekly goal"
              value={weeklyGoal}
              display={`${weeklyGoal} / week`}
              onChange={setWeeklyGoal}
              {...GOAL_RANGE}
            />
          </Field>
        </View>
      </Panel>
      {error ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </AppText>
      ) : null}
      <Button label={saving ? "Saving…" : "Save changes"} disabled={saving} onPress={() => void save()} />
      {saved ? (
        <AppText accessibilityLiveRegion="polite" style={{ color: colors.positive }}>
          Saved to your Gymmy account.
        </AppText>
      ) : null}
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16, padding: 16 },
});
