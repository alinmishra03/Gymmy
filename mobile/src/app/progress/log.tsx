import { useRouter } from "expo-router";
import Check from "lucide-react-native/icons/check";
import { useState } from "react";
import { AccessibilityInfo } from "react-native";
import { SessionGate } from "@/components/console";
import { Field, TextField } from "@/components/forms";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, Chips, PageIntro, Stepper } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { useGo } from "@/lib/navigation";
import { DURATION_RANGE } from "@/lib/workouts";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

const CATEGORIES = ["Strength", "Cardio", "Mobility", "HIIT", "Sports", "Recovery", "Other"] as const;
const DAYS = ["Today", "Yesterday"] as const;

export default function LogWorkoutScreen() {
  const router = useRouter();
  const go = useGo();
  const { signedIn } = useAuth();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Strength");
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(40);
  const [day, setDay] = useState<(typeof DAYS)[number]>("Today");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!signedIn) {
    return (
      <Screen back>
        <PageIntro eyebrow="Workout log" title="Log a workout.">
          Sign in with your member account to record training sessions.
        </PageIntro>
        <SessionGate message="You need a signed-in member session to save workouts.">
          <Button label="Login" onPress={() => go("/login?next=/progress/log")} />
        </SessionGate>
      </Screen>
    );
  }

  const missingTitle = title.trim().length === 0;

  const save = async () => {
    setError(null);
    setSubmitted(true);
    if (missingTitle || saving) return;

    const performedAt = new Date();
    if (day === "Yesterday") {
      performedAt.setDate(performedAt.getDate() - 1);
    }

    setSaving(true);
    try {
      await mobileApi.createWorkout({
        title: title.trim(),
        category,
        performedAt: performedAt.toISOString(),
        durationMinutes: duration,
      });
      AccessibilityInfo.announceForAccessibility("Workout logged");
      router.dismissTo("/progress");
    } catch (err) {
      setError(getMobileErrorMessage(err, "Unable to save workout."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen back>
      <PageIntro eyebrow="Workout log" title="Log a workout.">
        Saved directly to your Gymmy account workout history.
      </PageIntro>

      {error ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </AppText>
      ) : null}

      <Field label="Category">
        <Chips label="Category" options={CATEGORIES} value={category} onChange={setCategory} />
      </Field>

      <TextField
        label="Workout name"
        error={submitted && missingTitle ? "Enter a workout name." : undefined}
        maxLength={140}
        onChangeText={(text) => {
          setTitle(text);
          setSubmitted(false);
        }}
        placeholder="For example, Upper body strength"
        returnKeyType="done"
        value={title}
      />

      <Field label="Duration">
        <Stepper
          label="duration"
          value={duration}
          display={`${duration} min`}
          onChange={setDuration}
          {...DURATION_RANGE}
        />
      </Field>

      <Field label="When">
        <Chips label="When" options={DAYS} value={day} onChange={setDay} />
      </Field>

      <Button icon={Check} label={saving ? "Saving…" : "Save completed workout"} disabled={saving} onPress={() => void save()} />
    </Screen>
  );
}
