import { useRouter } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import Menu from "lucide-react-native/icons/menu";
import type { ReactNode, Ref } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Logo } from "@/components/logo";
import { AppText } from "@/components/typography";
import { colors } from "@/theme";

interface ScreenProps {
  children: ReactNode;
  /** Shows a back button instead of the logo. Use it on every screen outside the tab bar. */
  back?: boolean;
  /** Edge-to-edge content above the padded body. */
  hero?: ReactNode;
  /** Fixed strip under the header, used for dashboard and admin sections. */
  nav?: ReactNode;
  scrollRef?: Ref<ScrollViewInstance>;
}

/** Shared page frame: safe area, branded header with the menu, and scrolling content. */
export function Screen({ children, back = false, hero, nav, scrollRef }: ScreenProps) {
  const router = useRouter();
  return (
    // iOS adjusts the scroll view itself. Android is edge-to-edge, so the view has to make room for the keyboard.
    <KeyboardAvoidingView behavior="padding" enabled={Platform.OS === "android"} style={styles.safe}>
      <SafeAreaView edges={back ? ["top", "left", "right", "bottom"] : ["top", "left", "right"]} style={styles.safe}>
        <View style={styles.header}>
          {back ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              hitSlop={12}
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
            >
              <ArrowLeft size={20} color={colors.ember} />
              <AppText variant="title">Back</AppText>
            </Pressable>
          ) : (
            <Logo />
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open menu"
            hitSlop={10}
            onPress={() => router.navigate("/menu")}
            style={({ pressed }) => pressed && { opacity: 0.6 }}
          >
            <Menu size={24} color={colors.bone} />
          </Pressable>
        </View>
        {nav}
        <ScrollView
          ref={scrollRef}
          automaticallyAdjustKeyboardInsets
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        >
          {hero}
          <View style={styles.content}>{children}</View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ink },
  header: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  back: { flexDirection: "row", alignItems: "center", gap: 8 },
  content: { width: "100%", maxWidth: 840, alignSelf: "center", padding: 20, paddingBottom: 40, gap: 20 },
});
