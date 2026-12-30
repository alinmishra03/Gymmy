import { useLocalSearchParams } from "expo-router";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import { useState } from "react";
import { validateResetPasswordForm } from "@core/logic/auth";
import { AuthResult, AuthScreen } from "@/components/auth";
import { PasswordField, TextField } from "@/components/forms";
import { AppText } from "@/components/typography";
import { Button } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { useGo } from "@/lib/navigation";
import { colors } from "@/theme";

export default function ResetPasswordScreen() {
  const go = useGo();
  const params = useLocalSearchParams<{ token?: string }>();
  const [token, setToken] = useState(params.token ?? "");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);
  const toLogin = () => go("/login", "replace");

  const submit = async () => {
    setFormError(null);
    if (!token.trim()) {
      setErrors({ token: "Enter the reset token from your email." });
      return;
    }
    const result = validateResetPasswordForm(password, confirmPassword);
    setErrors(result.errors);
    if (!result.valid) return;

    setPending(true);
    try {
      const res = await mobileApi.resetPassword({
        token: token.trim(),
        newPassword: password,
        confirmNewPassword: confirmPassword,
      });
      setDoneMessage(res.message ?? "Your password has been updated.");
    } catch (err) {
      setFormError(getMobileErrorMessage(err, "Unable to reset password. Check the token and try again."));
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthScreen
      title="Reset password"
      description="Choose a new password for your account."
      image="/images/prog-home.jpg"
      footer={{ question: "Changed your mind?", label: "Cancel and log in", onPress: toLogin }}
    >
      {doneMessage ? (
        <AuthResult icon={ShieldCheck} title="Password updated" message={doneMessage}>
          <Button label="Back to login" onPress={toLogin} />
        </AuthResult>
      ) : (
        <>
          {formError ? (
            <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
              {formError}
            </AppText>
          ) : null}
          <TextField
            label="Reset token"
            autoCapitalize="none"
            autoCorrect={false}
            value={token}
            onChangeText={setToken}
            error={errors.token}
          />
          <PasswordField
            label="New password"
            autoComplete="new-password"
            hint="At least 12 characters."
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
          <Button label={pending ? "Updating password…" : "Update password"} disabled={pending} onPress={submit} />
        </>
      )}
    </AuthScreen>
  );
}
