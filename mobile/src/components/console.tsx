import { type ReactNode, useRef } from "react";
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, View } from "react-native";
import type { PaymentRecord, SubscriptionStatus } from "@core/models/subscription";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Badge, Button, EmptyState, PageIntro } from "@/components/ui";
import { MEMBER_NAV, useGo } from "@/lib/navigation";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

interface ConsoleScreenProps {
  area?: "member";
  current: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** Shown in place of member content while signed out, checking a saved session, or unable to check it. */
export function SessionGate({ message, children }: { message: string; children: ReactNode }) {
  const { restoring, restoreError, sessionExpired, restoreSession } = useAuth();
  if (restoring) {
    return <EmptyState title="Checking session" message="Verifying your Gymmy member session…" />;
  }
  if (restoreError) {
    return (
      <EmptyState title="Session not confirmed" message={restoreError}>
        <Button label="Try again" onPress={() => void restoreSession()} />
        {children}
      </EmptyState>
    );
  }
  return (
    <EmptyState
      title={sessionExpired ? "Session expired" : "Login required"}
      message={sessionExpired ? "Your session has ended. Please log in again to continue." : message}
    >
      {children}
    </EmptyState>
  );
}

/** Member dashboard screen frame enforcing authentication before rendering private member data. */
export function ConsoleScreen({ current, title, description, children }: ConsoleScreenProps) {
  const go = useGo();
  const { signedIn } = useAuth();
  const strip = useRef<ScrollViewInstance>(null);

  const sections = (
    <View style={styles.strip}>
      <ScrollView
        ref={strip}
        horizontal
        accessibilityLabel="Member dashboard sections"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.stripContent}
      >
        {MEMBER_NAV.map((item) => {
          const active = item.href === current;
          return (
            <Pressable
              key={item.href}
              accessibilityRole="link"
              accessibilityState={{ selected: active }}
              onLayout={(event) => {
                if (active) strip.current?.scrollTo({ x: Math.max(0, event.nativeEvent.layout.x - 60), animated: false });
              }}
              onPress={() => (active ? undefined : go(item.href, "replace"))}
              style={[styles.tab, active && styles.tabActive]}
            >
              <AppText variant="title" style={[styles.tabText, active && { color: colors.bone }]}>
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <Screen back nav={sections}>
      <PageIntro eyebrow="Member dashboard" title={title}>
        {description}
      </PageIntro>

      {!signedIn ? (
        <View style={styles.authGate}>
          <SessionGate
            message="Sign in with your Gymmy member account to access your dashboard, workouts, and membership."
          >
            <Button label="Login" onPress={() => go(`/login?next=${encodeURIComponent(current)}`)} />
            <Button variant="outline" label="Create account" onPress={() => go(`/register?next=${encodeURIComponent(current)}`)} />
          </SessionGate>
        </View>
      ) : (
        children
      )}
    </Screen>
  );
}

const SUBSCRIPTION_STATUS: Record<SubscriptionStatus, [label: string, color: string]> = {
  trialing: ["Trialing", colors.ember],
  active: ["Active", colors.positive],
  paused: ["Paused", colors.caution],
  cancelled: ["Cancelled", colors.smoke],
  none: ["No plan", colors.smoke],
};

export function SubscriptionStatusBadge({ status }: { status: SubscriptionStatus }) {
  const [label, color] = SUBSCRIPTION_STATUS[status];
  return <Badge color={color}>{label}</Badge>;
}

const PAYMENT_COLORS: Record<string, string> = {
  captured: colors.positive,
  authorized: colors.caution,
  created: colors.caution,
  failed: colors.danger,
  refunded: colors.smoke,
  partially_refunded: colors.smoke,
  "Trial Period": colors.ember,
  Scheduled: colors.caution,
  Refunded: colors.smoke,
  "Sample Record": colors.fog,
};

export function PaymentStatusBadge({ status }: { status: PaymentRecord["status"] | string }) {
  return <Badge color={PAYMENT_COLORS[status] ?? colors.fog}>{status}</Badge>;
}

export interface RecordItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  fields: readonly [label: string, value: string][];
}

export function RecordList({ items, empty }: { items: RecordItem[]; empty: string }) {
  if (items.length === 0) return <EmptyState title="Nothing here" message={empty} />;
  return (
    <View>
      {items.map((item, index) => (
        <View key={item.id} style={[styles.record, index > 0 && styles.divided]}>
          <View style={styles.recordTop}>
            <View style={styles.flex}>
              <AppText variant="title">{item.title}</AppText>
              {item.subtitle ? <AppText variant="caption">{item.subtitle}</AppText> : null}
            </View>
            {item.badge}
          </View>
          {item.fields.length > 0 ? (
            <View style={styles.recordFields}>
              {item.fields.map(([label, value]) => (
                <View key={label} style={styles.recordRow}>
                  <AppText variant="caption">{label}</AppText>
                  <AppText variant="caption" style={{ color: colors.bone }}>
                    {value}
                  </AppText>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  strip: { borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.ink },
  stripContent: { gap: 4, paddingHorizontal: 14, paddingVertical: 8 },
  tab: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 3 },
  tabActive: { backgroundColor: colors.graphite },
  tabText: { color: colors.fog },
  authGate: { paddingVertical: 12 },
  record: { gap: 12, padding: 16 },
  recordTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  recordFields: { gap: 6 },
  recordRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
});
