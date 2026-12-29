import MailCheck from "lucide-react-native/icons/mail-check";
import { useState } from "react";
import { validateEmail } from "@core/logic/auth";
import { AuthResult, AuthScreen } from "@/components/auth";
import { EmailField } from "@/components/forms";
import { Button } from "@/components/ui";
import { useGo } from "@/lib/navigation";

export default function ForgotPasswordScreen() {
  const go = useGo();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  const submit = () => {
    const emailError = validateEmail(email);
    setError(emailError ?? undefined);
    setDone(emailError === null);
  };

  return (
    <AuthScreen
      title="Forgot password"
      description="Enter your email and we will send a link to reset your password."
      image="/images/hero-gym.jpg"
      footer={{ question: "Remembered it?", label: "Back to login", onPress: () => go("/login", "replace") }}
    >
      {done ? (
        <AuthResult
          icon={MailCheck}
          title="Request checked"
          message="Not available yet. No email was sent. You can still preview the next step of the flow below."
        >
          <Button variant="outline" label="Preview reset screen" onPress={() => go("/reset-password", "replace")} />
        </AuthResult>
      ) : (
        <>
          <EmailField label="Email" onSubmitEditing={submit} value={email} onChangeText={setEmail} error={error} />
          <Button label="Send reset link (preview)" onPress={submit} />
        </>
      )}
    </AuthScreen>
  );
}
