import Check from "lucide-react-native/icons/check";
import ChevronDown from "lucide-react-native/icons/chevron-down";
import { useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppText } from "@/components/typography";
import { colors, fonts } from "@/theme";

interface SelectProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  /** Display text for options that should not be shown as is. */
  labels?: Partial<Record<T, string>>;
  /** Highlights the field while a filter is applied. */
  active?: boolean;
}

/** Compact dropdown. The options open in a sheet at the bottom of the screen. */
export function Select<T extends string>({ label, options, value, onChange, labels, active = false }: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const narrow = useWindowDimensions().width < 360;
  const textFor = (option: T) => labels?.[option] ?? option;
  const close = () => setOpen(false);

  return (
    <View style={styles.field}>
      <AppText variant="eyebrow">{label}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${textFor(value)}`}
        accessibilityHint="Opens the list of options"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.trigger, narrow && styles.triggerNarrow, (active || pressed) && { borderColor: colors.ember }]}
      >
        <AppText numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.value, narrow && styles.valueNarrow]}>
          {textFor(value)}
        </AppText>
        <ChevronDown size={18} color={colors.ember} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
        <View style={styles.overlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close options" onPress={close} style={styles.backdrop} />
          <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
            <AppText variant="eyebrow" style={styles.heading}>
              {label}
            </AppText>
            <ScrollView accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.options}>
              {options.map((option) => {
                const selected = option === value;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    onPress={() => {
                      onChange(option);
                      close();
                    }}
                    style={({ pressed }) => [styles.option, pressed && { backgroundColor: colors.steel }]}
                  >
                    <AppText variant="title" style={[styles.optionText, selected && { color: colors.ember }]}>
                      {textFor(option)}
                    </AppText>
                    {selected ? <Check size={18} color={colors.ember} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  trigger: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 12,
    paddingRight: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 3,
    backgroundColor: colors.coal,
  },
  triggerNarrow: { gap: 2, paddingLeft: 10, paddingRight: 6 },
  value: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.bone },
  valueNarrow: { fontSize: 13 },
  overlay: { flex: 1, justifyContent: "flex-end" },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(0, 0, 0, 0.7)" },
  sheet: {
    width: "100%",
    maxWidth: 520,
    maxHeight: "80%",
    alignSelf: "center",
    paddingTop: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.graphite,
  },
  heading: { paddingHorizontal: 20, paddingBottom: 8 },
  options: { flexGrow: 0 },
  option: { minHeight: 52, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, paddingVertical: 12 },
  optionText: { flex: 1 },
});
