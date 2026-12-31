import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { validateLoginForm } from "@core/logic/auth";
import { AuthScreen } from "@/components/auth";
import { Checkbox, EmailField, PasswordField } from "@/components/forms";
import { AppText } from "@/components/typography";
import { Button, Notice } from "@/components/ui";
import { getMobileErrorMessage } from "@/lib/mobile-api";
import { safeNextPath, useGo } from "@/lib/navigation";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export default function LoginScreen() {
  const go = useGo();
  const { next, registered } = useLocalSearchParams<{
    next?: string;
    registered?: string;
  }>();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const infoNotice =
    registered === "1"
      ? "Log in with your email and password to access your member dashboard."
      : null;

  const submit = async () => {
    setFormError(null);
    const result = validateLoginForm(email, password);
    setErrors(result.errors);
    if (!result.valid) return;

    setPending(true);
    try {
      await signIn(email.trim(), password, remember);
      go(safeNextPath(next, "/dashboard"), "replace");
    } catch (err) {
      setFormError(getMobileErrorMessage(err, "Unable to log in. Please check your credentials."));
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthScreen
      title="Login"
      description="Welcome back. Sign in to pick up where you left off."
      image="/images/prog-gym.jpg"
      footer={{
        question: "New to Gymmy?",
        label: "Create an account",
        onPress: () => go(next ? `/register?next=${encodeURIComponent(next)}` : "/register", "replace"),
      }}
    >
      {infoNotice && !formError ? <Notice title="Account created">{infoNotice}</Notice> : null}
      {formError ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {formError}
        </AppText>
      ) : null}
      <EmailField label="Email" value={email} onChangeText={setEmail} error={errors.email} />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        onSubmitEditing={submit}
        returnKeyType="go"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
      />
      <Checkbox label="Keep me signed in on this device" checked={remember} onChange={setRemember} />
      <Button label={pending ? "Signing in…" : "Login"} disabled={pending} onPress={submit} />
      <Button variant="outline" label="Forgot password?" onPress={() => go("/forgot-password")} />
    </AuthScreen>
  );
}
