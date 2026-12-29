import { type Href, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { validateLoginForm } from "@core/logic/auth";
import { AuthScreen } from "@/components/auth";
import { Checkbox, EmailField, PasswordField } from "@/components/forms";
import { Button } from "@/components/ui";
import { nameFromEmail } from "@/lib/member";
import { safeNextPath, useGo } from "@/lib/navigation";
import { useDemoStore } from "@/state/demo-store";

export default function LoginScreen() {
  const router = useRouter();
  const go = useGo();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { signIn } = useDemoStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const submit = () => {
    const result = validateLoginForm(email, password);
    setErrors(result.errors);
    if (!result.valid) return;
    signIn({ fullName: nameFromEmail(email), email: email.trim() }, remember);
    // Returns to the waiting screen when there is one; otherwise it takes this screen's place.
    router.dismissTo(safeNextPath(next, "/dashboard") as Href);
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
      <Button label="Login (preview)" onPress={submit} />
      <Button variant="outline" label="Forgot password?" onPress={() => go("/forgot-password")} />
    </AuthScreen>
  );
}
