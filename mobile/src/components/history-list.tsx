import Trash2 from "lucide-react-native/icons/trash-2";
import { Pressable, StyleSheet, View } from "react-native";
import { AppText } from "@/components/typography";
import type { HistoryEntry } from "@/lib/workouts";
import { colors } from "@/theme";

const STATUS_COLORS = { Completed: colors.positive, Planned: colors.ember, "Rest Day": colors.fog } as const;

interface HistoryListProps {
  entries: HistoryEntry[];
  /** When set, workouts logged on this phone get a remove button. */
  onRemove?: (entry: HistoryEntry) => void;
}

export function HistoryList({ entries, onRemove }: HistoryListProps) {
  return entries.map((entry, index) => (
    <View key={entry.id} style={[styles.row, index > 0 && styles.divided]}>
      <View style={styles.main}>
        <AppText variant="title">{entry.sessionTitle}</AppText>
        <AppText variant="caption">{entry.programTitle}</AppText>
        <AppText variant="caption">
          {entry.dateLabel} · {entry.durationMinutes} min
        </AppText>
      </View>
      <View style={styles.side}>
        <AppText variant="eyebrow" style={[styles.status, { color: STATUS_COLORS[entry.completionStatus] }]}>
          {entry.completionStatus}
        </AppText>
        <AppText variant="eyebrow" style={styles.status}>
          {entry.own ? "Logged by you" : "Sample"}
        </AppText>
      </View>
      {entry.own && onRemove ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${entry.sessionTitle}`}
          hitSlop={12}
          onPress={() => onRemove(entry)}
          style={({ pressed }) => pressed && { opacity: 0.5 }}
        >
          <Trash2 size={18} color={colors.fog} />
        </Pressable>
      ) : null}
    </View>
  ));
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  main: { flex: 1, gap: 2 },
  side: { alignItems: "flex-end", gap: 4 },
  status: { fontSize: 10, lineHeight: 14, letterSpacing: 0.8 },
});
