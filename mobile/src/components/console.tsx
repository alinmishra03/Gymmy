import { type ReactNode, useRef } from "react";
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, View } from "react-native";
import type { AdminTrialRow } from "@core/models/admin";
import type { PaymentRecord, SubscriptionStatus } from "@core/models/subscription";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Badge, EmptyState, PageIntro } from "@/components/ui";
import { ADMIN_NAV, MEMBER_NAV, useGo } from "@/lib/navigation";
import { colors } from "@/theme";

const AREAS = {
  member: {
    eyebrow: "Member dashboard",
    nav: MEMBER_NAV,
    banner: "Sample data: this dashboard is a preview. Nothing shown here is billed.",
  },
  admin: {
    eyebrow: "Admin console",
    nav: ADMIN_NAV,
    banner: "Sample data: this console is an interface preview with no real administrative access or database.",
  },
} as const;

interface ConsoleScreenProps {
  area: keyof typeof AREAS;
  /** Path of the current section, as listed in the area's navigation. */
  current: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** Dashboard and admin page frame. The section strip replaces the website's sidebar. */
export function ConsoleScreen({ area, current, title, description, children }: ConsoleScreenProps) {
  const go = useGo();
  const strip = useRef<ScrollViewInstance>(null);
  const { eyebrow, nav, banner } = AREAS[area];
  // Sections replace each other, so Back leaves the area instead of retracing every section.
  const sections = (
    <View style={styles.strip}>
      <ScrollView ref={strip} horizontal accessibilityLabel={`${eyebrow} sections`} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stripContent}>
        {nav.map((item) => {
          const active = item.href === current;
          return (
            <Pressable
              key={item.href}
              accessibilityRole="link"
              accessibilityState={{ selected: active }}
              // Bring the current section into view when it starts off-screen.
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
      <PageIntro eyebrow={eyebrow} title={title}>
        {description}
      </PageIntro>
      {children}
      <AppText variant="caption">{banner}</AppText>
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

const PAYMENT_COLORS: Record<PaymentRecord["status"], string> = {
  "Trial Period": colors.ember,
  Scheduled: colors.caution,
  Refunded: colors.smoke,
  "Sample Record": colors.fog,
};

export function PaymentStatusBadge({ status }: { status: PaymentRecord["status"] }) {
  return <Badge color={PAYMENT_COLORS[status]}>{status}</Badge>;
}

const TRIAL_COLORS: Record<AdminTrialRow["state"], string> = {
  "Active Trial": colors.ember,
  "Ending Soon": colors.caution,
  "Converted (Sample)": colors.positive,
  Expired: colors.smoke,
};

export function TrialStateBadge({ state }: { state: AdminTrialRow["state"] }) {
  return <Badge color={TRIAL_COLORS[state]}>{state}</Badge>;
}

export interface RecordItem {
  id: string;
  title: string;
  subtitle: string;
  badge?: ReactNode;
  fields: [label: string, value: string][];
  /** Controls shown under the fields. */
  actions?: ReactNode;
}

/** Phone version of the website's data tables: one block per row, with every column labelled. */
export function RecordList({ items, empty }: { items: RecordItem[]; empty: string }) {
  if (items.length === 0) return <EmptyState title="Nothing to show" message={empty} />;
  return items.map((item, index) => (
    <View key={item.id} style={[styles.record, index > 0 && styles.divided]}>
      <View style={styles.recordTop}>
        <View style={styles.recordTitle}>
          <AppText variant="title">{item.title}</AppText>
          <AppText variant="caption">{item.subtitle}</AppText>
        </View>
        {item.badge}
      </View>
      {item.fields.length > 0 ? (
        <View style={styles.fields}>
          {item.fields.map(([label, value]) => (
            <View key={label} accessible style={styles.field}>
              <AppText variant="eyebrow" style={styles.fieldLabel}>
                {label}
              </AppText>
              <AppText variant="caption" style={{ color: colors.bone }}>
                {value}
              </AppText>
            </View>
          ))}
        </View>
      ) : null}
      {item.actions}
    </View>
  ));
}

/** Padded area above or below a record list, for filters and counts. */
export function Toolbar({ children }: { children: ReactNode }) {
  return <View style={styles.toolbar}>{children}</View>;
}

const styles = StyleSheet.create({
  strip: { borderBottomWidth: 1, borderBottomColor: colors.line, backgroundColor: colors.coal },
  stripContent: { paddingHorizontal: 12 },
  tab: { minHeight: 46, justifyContent: "center", paddingHorizontal: 10, borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabActive: { borderBottomColor: colors.ember },
  tabText: { fontSize: 13, color: colors.fog },
  record: { gap: 14, padding: 16 },
  recordTop: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  recordTitle: { flex: 1, gap: 2 },
  fields: { flexDirection: "row", flexWrap: "wrap", rowGap: 12 },
  field: { width: "50%", gap: 3, paddingRight: 10 },
  fieldLabel: { fontSize: 10, letterSpacing: 1 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  toolbar: { gap: 12, padding: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
});
