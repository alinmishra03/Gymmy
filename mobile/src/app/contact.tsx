import CircleCheck from "lucide-react-native/icons/circle-check";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SITE_CONFIG } from "@core/config/site";
import { validateEmail } from "@core/logic/auth";
import { Panel } from "@/components/dashboard";
import { EmailField, Field, TextField } from "@/components/forms";
import { PageHero } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, Chips, LinkRow } from "@/components/ui";
import { openSupportEmail } from "@/lib/email";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { useGo } from "@/lib/navigation";
import { colors } from "@/theme";

const TOPIC_MAP: Record<string, "general" | "program" | "membership" | "support"> = {
  "General question": "general",
  "Workout programs": "program",
  "Nutrition guides": "general",
  "Subscription and trial": "membership",
  "Account support": "support",
};
const TOPICS = Object.keys(TOPIC_MAP);
const EMPTY = { name: "", email: "", topic: TOPICS[0], subject: "", message: "" };

const QUICK_LINKS = [
  { label: "Frequently asked questions", href: "/pricing#faq" },
  { label: "How Gymmy works", href: "/how-it-works" },
  { label: "Plans and free trial", href: "/pricing" },
];

function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof EMPTY, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  const set = (key: keyof typeof EMPTY) => (value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  const submit = async () => {
    setFormError(null);
    const next: typeof errors = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name.";
    const emailError = validateEmail(values.email);
    if (emailError) next.email = emailError;
    if (values.message.trim().length < 10) next.message = "Please write at least 10 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setPending(true);
    try {
      const res = await mobileApi.submitContactEnquiry({
        type: TOPIC_MAP[values.topic] ?? "general",
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim() || values.topic,
        message: values.message.trim(),
      });
      setReference(res.enquiry.reference);
    } catch (err) {
      setFormError(getMobileErrorMessage(err, "Unable to submit your message right now."));
    } finally {
      setPending(false);
    }
  };

  if (reference) {
    return (
      <View accessibilityLiveRegion="polite" style={styles.card}>
        <CircleCheck size={32} color={colors.ember} />
        <AppText variant="display" style={styles.doneTitle}>
          Enquiry sent
        </AppText>
        <AppText>
          Your message has been logged (reference {reference}). For urgent matters you can also email {SITE_CONFIG.supportEmail}.
        </AppText>
        <Button
          variant="outline"
          label="Write another message"
          onPress={() => {
            setValues(EMPTY);
            setReference(null);
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {formError ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {formError}
        </AppText>
      ) : null}
      <TextField label="Name" autoComplete="name" value={values.name} onChangeText={set("name")} error={errors.name} />
      <EmailField label="Email" value={values.email} onChangeText={set("email")} error={errors.email} />
      <Field label="Topic">
        <Chips label="Topic" options={TOPICS} value={values.topic} onChange={set("topic")} />
      </Field>
      <TextField label="Subject (optional)" value={values.subject} onChangeText={set("subject")} />
      <TextField label="Message" multiline value={values.message} onChangeText={set("message")} error={errors.message} />
      <Button label={pending ? "Sending…" : "Send message"} disabled={pending} onPress={() => void submit()} />
    </View>
  );
}

export default function ContactScreen() {
  const go = useGo();
  return (
    <Screen
      back
      hero={
        <PageHero
          eyebrow="Contact"
          title="Talk to us."
          description="Questions about a program, the nutrition guides, or your membership? Start here."
        />
      }
    >
      <ContactForm />
      <Panel title="Email">
        <View style={styles.panelBody}>
          <LinkRow label={SITE_CONFIG.supportEmail} onPress={openSupportEmail} />
        </View>
      </Panel>
      <Panel title="Quick answers">
        <View style={styles.panelBody}>
          {QUICK_LINKS.map((link) => (
            <LinkRow key={link.href} label={link.label} onPress={() => go(link.href)} />
          ))}
        </View>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: 20, padding: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  doneTitle: { fontSize: 34, lineHeight: 36 },
  panelBody: { paddingHorizontal: 16 },
});
