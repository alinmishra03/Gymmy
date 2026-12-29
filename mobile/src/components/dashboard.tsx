import type { LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/components/typography";
import { colors, fonts } from "@/theme";

interface PanelProps {
  title: string;
  description?: string;
  /** Text link in the panel header. */
  action?: { label: string; onPress: () => void };
  /** Badge or other small element in the panel header. */
  aside?: ReactNode;
  children: ReactNode;
}

export function Panel({ title, description, action, aside, children }: PanelProps) {
  return (
    <View style={styles.panel}>
      <View style={styles.panelHeader}>
        <View style={styles.panelTitle}>
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
          {description ? <AppText variant="caption">{description}</AppText> : null}
        </View>
        {aside}
        {action ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`${action.label}, ${title}`}
            hitSlop={14}
            onPress={action.onPress}
            style={({ pressed }) => pressed && { opacity: 0.6 }}
          >
            <AppText variant="title" style={styles.panelAction}>
              {action.label}
            </AppText>
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function StatCard({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: LucideIcon }) {
  return (
    <View accessible style={styles.stat}>
      <View style={styles.statTop}>
        <AppText variant="eyebrow" style={styles.statLabel}>
          {label}
        </AppText>
        <Icon size={16} color={colors.ember} />
      </View>
      <AppText style={styles.statValue}>{value}</AppText>
      <AppText variant="caption">{note}</AppText>
    </View>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const percent = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${percent}%` }]} />
    </View>
  );
}

export interface WeekBar {
  label: string;
  value: number;
  /** Optional goal, drawn as a dashed line. */
  target?: number;
}

const CHART_HEIGHT = 130;

/** Weekly column chart; the dashed line marks each week's goal, as on the website. */
export function WeeklyChart({ data, unit }: { data: WeekBar[]; unit: string }) {
  const max = Math.max(1, ...data.map((week) => Math.max(week.value, week.target ?? 0)));
  return (
    <View style={styles.chart}>
      {data.map((week) => (
        <View
          key={week.label}
          accessible
          accessibilityLabel={
            `${week.label}: ${week.value} ${unit}` + (week.target === undefined ? "" : `, goal ${week.target}`)
          }
          style={styles.column}
        >
          <View style={styles.plot}>
            <AppText variant="caption" style={styles.barValue}>
              {week.value}
            </AppText>
            <View
              style={{
                height: (week.value / max) * CHART_HEIGHT,
                backgroundColor: colors.ember,
                opacity: week.target === undefined || week.value >= week.target ? 1 : 0.45,
              }}
            />
            {week.target === undefined ? null : (
              <View style={[styles.goal, { bottom: (week.target / max) * CHART_HEIGHT }]} />
            )}
          </View>
          <AppText variant="eyebrow" numberOfLines={1} style={styles.barLabel}>
            {week.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  panelTitle: { flex: 1, gap: 2 },
  panelAction: { fontSize: 13, color: colors.ember },
  stat: {
    flexGrow: 1,
    flexBasis: "45%",
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.coal,
    padding: 14,
    gap: 10,
  },
  statTop: { flexDirection: "row", justifyContent: "space-between", gap: 8, minHeight: 32 },
  statLabel: { flex: 1, fontSize: 10, letterSpacing: 1.2 },
  statValue: { fontFamily: fonts.display, fontSize: 36, lineHeight: 38, color: colors.bone },
  track: { height: 6, flex: 1, backgroundColor: colors.steel },
  fill: { height: "100%", backgroundColor: colors.ember },
  chart: { flexDirection: "row", gap: 10, padding: 16 },
  column: { flex: 1 },
  plot: { height: CHART_HEIGHT + 22, justifyContent: "flex-end", borderBottomWidth: 1, borderBottomColor: colors.line },
  goal: { position: "absolute", left: 0, right: 0, borderTopWidth: 1, borderStyle: "dashed", borderColor: colors.smoke },
  barValue: { textAlign: "center", color: colors.bone, fontFamily: fonts.sansSemiBold, marginBottom: 4 },
  barLabel: { marginTop: 8, textAlign: "center", fontSize: 10, letterSpacing: 0.5 },
});
