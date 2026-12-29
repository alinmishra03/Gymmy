import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { PageHero } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, Notice } from "@/components/ui";
import { colors } from "@/theme";

interface AuthScreenProps {
  title: string;
  description: string;
  image: string;
  focus?: number;
  children: ReactNode;
  /** Link to the related auth screen. */
  footer: { question: string; label: string; onPress: () => void };
}

export function AuthScreen({ title, description, image, focus = 70, children, footer }: AuthScreenProps) {
  return (
    <Screen back hero={<PageHero image={image} focus={focus} eyebrow="Your account" title={title} description={description} />}>
      <Notice>
        Authentication is not connected yet. Forms are checked on your phone and open a preview with sample data. No account is
        created and no password is sent or stored.
      </Notice>
      {children}
      <View style={styles.footer}>
        <AppText style={styles.center}>{footer.question}</AppText>
        <Button variant="outline" label={footer.label} onPress={footer.onPress} />
      </View>
    </Screen>
  );
}

interface AuthResultProps {
  icon: LucideIcon;
  title: string;
  message: string;
  children: ReactNode;
}

export function AuthResult({ icon: Icon, title, message, children }: AuthResultProps) {
  return (
    <View accessibilityLiveRegion="polite" style={styles.result}>
      <Icon size={28} color={colors.ember} />
      <AppText variant="title" style={styles.resultTitle}>
        {title}
      </AppText>
      <AppText>{message}</AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: "center" },
  footer: { gap: 12, paddingTop: 20, borderTopWidth: 1, borderTopColor: colors.line },
  result: { gap: 14, padding: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  resultTitle: { fontSize: 18, lineHeight: 24 },
});
