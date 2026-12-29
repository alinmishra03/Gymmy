import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";
import { AppText } from "@/components/typography";
import { colors } from "@/theme";

const BARS = [
  { height: 48, color: colors.ember },
  { height: 96, color: colors.ember },
  { height: 72, color: colors.bone },
];

/**
 * Branded launch animation shown after the native splash screen.
 * Expo Go replaces the native splash with the app icon, so this is the version visible there.
 */
export function LaunchScreen({ onDone }: { onDone: () => void }) {
  const [bars] = useState(() => BARS.map(() => new Animated.Value(0)));
  const [wordmark] = useState(() => new Animated.Value(0));
  const [screen] = useState(() => new Animated.Value(1));

  useEffect(() => {
    let cancelled = false;
    let animation: Animated.CompositeAnimation | undefined;

    const run = (reduceMotion: boolean) => {
      if (cancelled) return;
      const to = (value: Animated.Value, toValue: number, duration: number) =>
        Animated.timing(value, {
          toValue,
          duration: reduceMotion ? 0 : duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        });
      animation = Animated.sequence([
        Animated.stagger(reduceMotion ? 0 : 110, bars.map((bar) => to(bar, 1, 420))),
        to(wordmark, 1, 280),
        Animated.delay(500),
        to(screen, 0, 260),
      ]);
      animation.start(({ finished }) => {
        if (finished) onDone();
      });
    };

    AccessibilityInfo.isReduceMotionEnabled().then(run, () => run(false));
    return () => {
      cancelled = true;
      animation?.stop();
    };
  }, [bars, onDone, screen, wordmark]);

  return (
    <Animated.View accessible accessibilityLabel="Gymmy is loading" style={[styles.screen, { opacity: screen }]}>
      <View style={styles.bars}>
        {BARS.map((bar, index) => (
          <Animated.View
            key={bar.height}
            style={[
              styles.bar,
              { height: bar.height, backgroundColor: bar.color, transform: [{ scaleY: bars[index] }] },
            ]}
          />
        ))}
      </View>
      <Animated.View style={[styles.words, { opacity: wordmark }]}>
        <AppText variant="display" style={styles.wordmark}>
          Gymmy
        </AppText>
        <AppText variant="eyebrow">Train with structure</AppText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  bars: { flexDirection: "row", alignItems: "flex-end", gap: 12, height: 96 },
  bar: { width: 20, transformOrigin: "bottom" },
  words: { alignItems: "center", marginTop: 28, gap: 6 },
  wordmark: { fontSize: 56, lineHeight: 60, letterSpacing: 2 },
});
