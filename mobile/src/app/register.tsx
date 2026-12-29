import { type Href, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { validateRegisterForm } from "@core/logic/auth";
import { AuthScreen } from "@/components/auth";
import { Checkbox, EmailField, PasswordField, TextField } from "@/components/forms";
import { Button } from "@/components/ui";
import { safeNextPath, useGo } from "@/lib/navigation";
import { useDemoStore } from "@/state/demo-store";

export default function RegisterScreen() {
  const router = useRouter();
  const go = useGo();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { signIn } = useDemoStore();
  const [values, setValues] = useState({ fullName: "", email: "", password: "", confirmPassword: "", acceptTerms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (key: "fullName" | "email" | "password" | "confirmPassword") => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = () => {
    const result = validateRegisterForm(values);
    setErrors(result.errors);
    if (!result.valid) return;
    signIn({ fullName: values.fullName.trim(), email: values.email.trim() }, true);
    router.dismissTo(safeNextPath(next, "/dashboard") as Href);
  };

  return (
    <AuthScreen
      title="Create account"
      description="Set up your account to start a free trial and save your programs."
      image="/images/prog-mobility.jpg"
      focus={50}
      footer={{
        question: "Already have an account?",
        label: "Login",
        onPress: () => go(next ? `/login?next=${encodeURIComponent(next)}` : "/login", "replace"),
      }}
    >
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
        label="I understand this is a frontend preview and no real account will be created."
        checked={values.acceptTerms}
        onChange={(acceptTerms) => setValues((current) => ({ ...current, acceptTerms }))}
        error={errors.acceptTerms}
      />
      <Button label="Create account (preview)" onPress={submit} />
    </AuthScreen>
  );
}
