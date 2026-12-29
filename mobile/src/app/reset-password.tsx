import ShieldCheck from "lucide-react-native/icons/shield-check";
import { useState } from "react";
import { validateResetPasswordForm } from "@core/logic/auth";
import { AuthResult, AuthScreen } from "@/components/auth";
import { PasswordField } from "@/components/forms";
import { Button } from "@/components/ui";
import { useGo } from "@/lib/navigation";

export default function ResetPasswordScreen() {
  const go = useGo();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const toLogin = () => go("/login", "replace");

  const submit = () => {
    const result = validateResetPasswordForm(password, confirmPassword);
    setErrors(result.errors);
    setDone(result.valid);
  };

  return (
    <AuthScreen
      title="Reset password"
      description="Choose a new password for your account."
      image="/images/prog-home.jpg"
      footer={{ question: "Changed your mind?", label: "Cancel and log in", onPress: toLogin }}
    >
      {done ? (
        <AuthResult icon={ShieldCheck} title="Form checked" message="Not available yet. No password was changed.">
          <Button label="Back to login" onPress={toLogin} />
        </AuthResult>
      ) : (
        <>
          <PasswordField
            label="New password"
            autoComplete="new-password"
            hint="At least 8 characters."
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />
          <PasswordField
            label="Confirm new password"
            autoComplete="new-password"
            onSubmitEditing={submit}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={errors.confirmPassword}
          />
          <Button label="Update password (preview)" onPress={submit} />
        </>
      )}
    </AuthScreen>
  );
}
