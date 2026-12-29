import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/typography";
import { colors } from "@/theme";

/** The website's three-bar mark and wordmark. */
export function Logo() {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="Gymmy" style={styles.row}>
      <View style={styles.bars}>
        <View style={[styles.bar, { height: 12 }]} />
        <View style={[styles.bar, { height: 24 }]} />
        <View style={[styles.bar, { height: 18, backgroundColor: colors.bone }]} />
      </View>
      <AppText variant="display" style={styles.wordmark}>
        Gymmy
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  bars: { flexDirection: "row", alignItems: "flex-end", gap: 3, height: 24 },
  bar: { width: 5, backgroundColor: colors.ember },
  wordmark: { fontSize: 26, lineHeight: 30, letterSpacing: 1 },
});
