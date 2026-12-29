import { useRouter } from "expo-router";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { type NavItem, PRIMARY_NAV_LINKS, SITE_CONFIG } from "@core/config/site";
import { Logo } from "@/components/logo";
import { AppText } from "@/components/typography";
import { Button, LinkRow } from "@/components/ui";
import { openSupportEmail } from "@/lib/email";
import { describeMember } from "@/lib/member";
import { ADMIN_NAV, HELP_NAV, MEMBER_NAV, programsHref, useGo } from "@/lib/navigation";
import { useDemoStore } from "@/state/demo-store";
import { colors, fonts } from "@/theme";

/** Every destination in the app, grouped like the website's header, sidebars and footer. */
export default function MenuScreen() {
  const router = useRouter();
  const go = useGo();
  const { member, signedIn, signOut } = useDemoStore();
  const profile = describeMember(member);
  // The menu gives way to the chosen screen, so Back returns to where the menu was opened.
  const open = (href: string) => go(href === "/programs" ? programsHref() : href, "replace");

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Logo />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close menu"
          hitSlop={12}
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
        >
          <X size={26} color={colors.bone} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          {PRIMARY_NAV_LINKS.map((item) => (
            <Pressable
              key={item.href}
              accessibilityRole="link"
              onPress={() => open(item.href)}
              style={({ pressed }) => [styles.primary, pressed && { opacity: 0.6 }]}
            >
              <AppText style={styles.primaryText}>{item.label}</AppText>
            </Pressable>
          ))}
        </View>

        {signedIn ? (
          <View style={styles.account}>
            <AppText variant="eyebrow">Preview session</AppText>
            <AppText variant="title">{profile.fullName}</AppText>
            <AppText variant="caption">{profile.email}</AppText>
            <View style={styles.pair}>
              <View style={styles.flex}>
                <Button label="Dashboard" onPress={() => open("/dashboard")} />
              </View>
              <View style={styles.flex}>
                <Button variant="outline" label="Sign out" hint="Sign out of preview" onPress={signOut} />
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.pair}>
            <View style={styles.flex}>
              <Button variant="outline" label="Login" onPress={() => open("/login")} />
            </View>
            <View style={styles.flex}>
              <Button label="Get Started" onPress={() => open("/register")} />
            </View>
          </View>
        )}

        <View>
          <MenuGroup title="Member dashboard" items={MEMBER_NAV} onOpen={open} />
          <MenuGroup title="Admin console (preview)" items={ADMIN_NAV} onOpen={open} />
          <MenuGroup title="Company and help" items={HELP_NAV} onOpen={open} />
        </View>

        <View style={styles.footer}>
          <AppText>{SITE_CONFIG.description}</AppText>
          <Pressable accessibilityRole="link" hitSlop={10} onPress={openSupportEmail}>
            <AppText variant="title" style={styles.email}>
              {SITE_CONFIG.supportEmail}
            </AppText>
          </Pressable>
          <AppText variant="caption">
            © {SITE_CONFIG.name}. Fitness and nutrition content is general education, not medical advice.
          </AppText>
          <AppText variant="caption">Preview app. Sign-in, payments and online accounts are not connected yet.</AppText>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function MenuGroup({ title, items, onOpen }: { title: string; items: NavItem[]; onOpen: (href: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={styles.group}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(!expanded)}
        style={styles.groupHeader}
      >
        <AppText variant="title" style={styles.flex}>
          {title}
        </AppText>
        <AppText variant="title" style={{ color: colors.ember }}>
          {expanded ? "Hide" : "Show"}
        </AppText>
      </Pressable>
      {expanded ? (
        <View style={styles.groupLinks}>
          {items.map((item) => (
            <LinkRow key={item.href} label={item.label} onPress={() => onOpen(item.href)} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.ink },
  flex: { flex: 1 },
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
  content: { width: "100%", maxWidth: 840, alignSelf: "center", gap: 28, padding: 20, paddingBottom: 40 },
  primary: { minHeight: 52, justifyContent: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line },
  primaryText: { fontFamily: fonts.display, fontSize: 30, lineHeight: 34, color: colors.bone, textTransform: "uppercase" },
  account: { gap: 6 },
  pair: { flexDirection: "row", gap: 12, marginTop: 6 },
  group: { borderTopWidth: 1, borderTopColor: colors.line },
  groupHeader: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 12 },
  groupLinks: { paddingLeft: 16, paddingBottom: 12 },
  footer: { gap: 12 },
  email: { color: colors.ember },
});
