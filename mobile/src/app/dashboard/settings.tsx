import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DEMO_USER } from "@core/data/dashboard-demo";
import { validateEmail } from "@core/logic/auth";
import { ConsoleScreen } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { EmailField, Field, TextField } from "@/components/forms";
import { AppText } from "@/components/typography";
import { Button, Chips, Stepper } from "@/components/ui";
import { describeMember } from "@/lib/member";
import { ENVIRONMENTS, FITNESS_LEVELS, GOAL_RANGE } from "@/lib/workouts";
import { useDemoStore } from "@/state/demo-store";
import { colors } from "@/theme";

export default function ProfileSettingsScreen() {
  const { member, settings, updateMember, updateSettings } = useDemoStore();
  const [form, setForm] = useState(() => {
    const { fullName, email } = describeMember(member);
    const { fitnessLevel, environment, weeklyGoal } = settings;
    return { fullName, email, fitnessLevel, environment, weeklyGoal };
  });
  const [errors, setErrors] = useState<{ fullName?: string; email?: string }>({});
  const [saved, setSaved] = useState(false);

  const update = (changes: Partial<typeof form>) => {
    setSaved(false);
    setForm((current) => ({ ...current, ...changes }));
  };

  const save = () => {
    const fullName = form.fullName.trim();
    const next = {
      fullName: fullName.length < 2 ? "Please enter your full name." : undefined,
      email: validateEmail(form.email) ?? undefined,
    };
    setErrors(next);
    if (next.fullName || next.email) return setSaved(false);
    updateMember({ fullName, email: form.email.trim() });
    updateSettings({ fitnessLevel: form.fitnessLevel, environment: form.environment, weeklyGoal: form.weeklyGoal });
    setSaved(true);
  };

  return (
    <ConsoleScreen
      area="member"
      current="/dashboard/settings"
      title="Profile settings"
      description="Your details and training preferences."
    >
      <Panel title="Personal details">
        <View style={styles.body}>
          <TextField
            label="Full name"
            autoComplete="name"
            value={form.fullName}
            onChangeText={(fullName) => update({ fullName })}
            error={errors.fullName}
          />
          <EmailField label="Email" value={form.email} onChangeText={(email) => update({ email })} error={errors.email} />
          <AppText variant="caption">Member since: {DEMO_USER.memberSinceLabel}</AppText>
        </View>
      </Panel>
      <Panel title="Training preferences">
        <View style={styles.body}>
          <Field label="Fitness level">
            <Chips
              label="Fitness level"
              options={FITNESS_LEVELS}
              value={form.fitnessLevel}
              onChange={(fitnessLevel) => update({ fitnessLevel })}
            />
          </Field>
          <Field label="Where you train">
            <Chips
              label="Where you train"
              options={ENVIRONMENTS}
              value={form.environment}
              onChange={(environment) => update({ environment })}
            />
          </Field>
          <Field label="Weekly session goal" hint="Between 1 and 7 sessions per week.">
            <Stepper
              label="weekly goal"
              value={form.weeklyGoal}
              display={`${form.weeklyGoal} / week`}
              onChange={(weeklyGoal) => update({ weeklyGoal })}
              {...GOAL_RANGE}
            />
          </Field>
        </View>
      </Panel>
      <Button label="Save changes" onPress={save} />
      {saved ? (
        <AppText accessibilityLiveRegion="polite" style={{ color: colors.positive }}>
          Saved on this phone only. Accounts are not live yet, so no online account was changed.
        </AppText>
      ) : null}
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({ body: { gap: 20, padding: 16 } });
