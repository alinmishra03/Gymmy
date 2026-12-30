import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { validateRegisterForm } from "@core/logic/auth";
import { AuthScreen } from "@/components/auth";
import { Checkbox, EmailField, PasswordField, TextField } from "@/components/forms";
import { AppText } from "@/components/typography";
import { Button } from "@/components/ui";
import { getMobileErrorMessage } from "@/lib/mobile-api";
import { safeNextPath, useGo } from "@/lib/navigation";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export default function RegisterScreen() {
  const go = useGo();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { register } = useAuth();
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const set = (key: "fullName" | "email" | "password" | "confirmPassword") => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    setFormError(null);
    const result = validateRegisterForm(values);
    setErrors(result.errors);
    if (!result.valid) return;

    setPending(true);
    try {
      await register({
        name: values.fullName.trim(),
        email: values.email.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
      });
      const safeNext = safeNextPath(next, "");
      const target = safeNext
        ? `/login?registered=1&next=${encodeURIComponent(safeNext)}`
        : "/login?registered=1";
      go(target, "replace");
    } catch (err) {
      setFormError(getMobileErrorMessage(err, "Unable to create your account right now."));
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthScreen
      title="Create account"
      description="Set up your member account to track workouts and save your programs."
      image="/images/prog-mobility.jpg"
      focus={50}
      footer={{
        question: "Already have an account?",
        label: "Login",
        onPress: () => go(next ? `/login?next=${encodeURIComponent(next)}` : "/login", "replace"),
      }}
    >
      {formError ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {formError}
        </AppText>
      ) : null}
      <TextField label="Full name" autoComplete="name" value={values.fullName} onChangeText={set("fullName")} error={errors.fullName} />
      <EmailField label="Email" value={values.email} onChangeText={set("email")} error={errors.email} />
      <PasswordField
        label="Password"
        autoComplete="new-password"
        hint="At least 8 characters."
        value={values.password}
        onChangeText={set("password")}
        error={errors.password}
      />
      <PasswordField
        label="Confirm password"
        autoComplete="new-password"
        value={values.confirmPassword}
        onChangeText={set("confirmPassword")}
        error={errors.confirmPassword}
      />
      <Checkbox
        label="I accept the terms of service and acknowledge Gymmy provides general fitness and nutrition education, not medical advice."
        checked={values.acceptTerms}
        onChange={(acceptTerms) => setValues((current) => ({ ...current, acceptTerms }))}
        error={errors.acceptTerms}
      />
      <Button label={pending ? "Creating account…" : "Create account"} disabled={pending} onPress={submit} />
    </AuthScreen>
  );
}
