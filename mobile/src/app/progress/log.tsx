import { useLocalSearchParams, useRouter } from "expo-router";
import Check from "lucide-react-native/icons/check";
import { useState } from "react";
import { AccessibilityInfo } from "react-native";
import { DEMO_ENROLLED_PROGRAMS } from "@core/data/dashboard-demo";
import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { Field, TextField } from "@/components/forms";
import { Screen } from "@/components/screen";
import { Button, Chips, PageIntro, Stepper } from "@/components/ui";
import { dateKey, DURATION_RANGE } from "@/lib/workouts";
import { useDemoStore } from "@/state/demo-store";

const OTHER = "Other workout";
const PROGRAM_OPTIONS = [...WORKOUT_PROGRAMS.map((program) => program.title), OTHER];
const DAYS = ["Today", "Yesterday"] as const;

export default function LogWorkoutScreen() {
  const router = useRouter();
  const { logWorkout } = useDemoStore();
  const params = useLocalSearchParams<{ program?: string }>();
  const startSlug = params.program ?? DEMO_ENROLLED_PROGRAMS[0]?.programSlug;
  const [programTitle, setProgramTitle] = useState(
    () => WORKOUT_PROGRAMS.find((item) => item.slug === startSlug)?.title ?? OTHER
  );
  // Null means "use the suggestion for the chosen program".
  const [customTitle, setCustomTitle] = useState<string | null>(null);
  const [customDuration, setCustomDuration] = useState<number | null>(null);
  const [day, setDay] = useState<(typeof DAYS)[number]>("Today");
  const [submitted, setSubmitted] = useState(false);

  const program = WORKOUT_PROGRAMS.find((item) => item.title === programTitle);
  const title = customTitle ?? program?.sampleSessions[0]?.title ?? "";
  const duration = customDuration ?? program?.sessionLengthMinutes ?? 30;
  const missingTitle = title.trim().length === 0;

  const save = () => {
    // A second tap while the screen is closing must not log the workout twice.
    if (submitted && !missingTitle) return;
    setSubmitted(true);
    if (missingTitle) return;
    logWorkout({
      loggedOn: dateKey(day === "Today" ? 0 : 1),
      sessionTitle: title.trim(),
      programTitle,
      durationMinutes: duration,
    });
    AccessibilityInfo.announceForAccessibility("Workout logged");
    router.dismissTo("/progress");
  };

  return (
    <Screen back>
      <PageIntro eyebrow="Workout log" title="Log a workout.">
        Saved only on this phone. You can remove it later from your history.
      </PageIntro>

      <Field label="Program">
        <Chips
          label="Program"
          options={PROGRAM_OPTIONS}
          value={programTitle}
          onChange={(next) => {
            setProgramTitle(next);
            setCustomTitle(null);
            setCustomDuration(null);
          }}
        />
      </Field>

      <TextField
        label="Workout name"
        error={submitted && missingTitle ? "Enter a workout name." : undefined}
        maxLength={60}
        onChangeText={(text) => {
          setCustomTitle(text);
          setSubmitted(false);
        }}
        placeholder="For example, Morning run"
        returnKeyType="done"
        value={title}
      />

      <Field label="Duration">
        <Stepper
          label="duration"
          value={duration}
          display={`${duration} min`}
          onChange={setCustomDuration}
          {...DURATION_RANGE}
        />
      </Field>

      <Field label="When">
        <Chips label="When" options={DAYS} value={day} onChange={setDay} />
      </Field>

      <Button icon={Check} label="Save completed workout" onPress={save} />
    </Screen>
  );
}
