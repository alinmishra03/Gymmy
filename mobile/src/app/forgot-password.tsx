import MailCheck from "lucide-react-native/icons/mail-check";
import { useState } from "react";
import { validateEmail } from "@core/logic/auth";
import { AuthResult, AuthScreen } from "@/components/auth";
import { EmailField } from "@/components/forms";
import { AppText } from "@/components/typography";
import { Button } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { useGo } from "@/lib/navigation";
import { colors } from "@/theme";

export default function ForgotPasswordScreen() {
  const go = useGo();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [resultMessage, setResultMessage] = useState<string | null>(null);

  const submit = async () => {
    setFormError(null);
    const emailError = validateEmail(email);
    setError(emailError ?? undefined);
    if (emailError) return;

    setPending(true);
    try {
      const res = await mobileApi.forgotPassword(email);
      const base =
        res.message ??
        "If an account matches this email address, password reset instructions have been sent.";
      const suffix =
        res.emailDelivery && res.emailDelivery.configured === false
          ? " Note: Email delivery is currently not configured on the backend."
          : "";
      setResultMessage(base + suffix);
    } catch (err) {
      setFormError(getMobileErrorMessage(err, "Unable to submit password reset request."));
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthScreen
      title="Forgot password"
      description="Enter your email and we will send instructions to reset your password."
      image="/images/hero-gym.jpg"
      footer={{ question: "Remembered it?", label: "Back to login", onPress: () => go("/login", "replace") }}
    >
      {resultMessage ? (
        <AuthResult icon={MailCheck} title="Reset request received" message={resultMessage}>
          <Button variant="outline" label="Enter reset token" onPress={() => go("/reset-password", "replace")} />
          <Button label="Back to login" onPress={() => go("/login", "replace")} />
        </AuthResult>
      ) : (
        <>
          {formError ? (
            <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
              {formError}
            </AppText>
          ) : null}
          <EmailField label="Email" onSubmitEditing={submit} value={email} onChangeText={setEmail} error={error} />
          <Button label={pending ? "Sending request…" : "Send reset link"} disabled={pending} onPress={submit} />
        </>
      )}
    </AuthScreen>
  );
}
