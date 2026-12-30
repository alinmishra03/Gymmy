import CreditCard from "lucide-react-native/icons/credit-card";
import { StyleSheet, View } from "react-native";
import { PageHero } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, Notice } from "@/components/ui";
import { useGo } from "@/lib/navigation";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export default function CheckoutScreen() {
  const go = useGo();
  const { signedIn } = useAuth();

  return (
    <Screen
      back
      hero={
        <PageHero
          eyebrow="Membership & Billing"
          title="Manage on the web."
          description="Subscription checkout and trials are activated through the Gymmy web platform."
        />
      }
    >
      <View style={styles.card}>
        <CreditCard size={28} color={colors.ember} />
        <AppText variant="title">Mobile billing is read-only</AppText>
        <AppText>
          To keep billing simple and transparent, plan activation and online payments are handled only on the Gymmy website. Your active membership status syncs automatically to this app.
        </AppText>
        <Notice>Read-only membership details are available in your Subscription screen.</Notice>
        {signedIn ? (
          <Button label="View subscription status" onPress={() => go("/dashboard/subscription", "replace")} />
        ) : (
          <Button label="Login" onPress={() => go("/login")} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.coal,
  },
});
