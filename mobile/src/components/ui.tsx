import type { LucideIcon } from "lucide-react-native";
import ArrowUpRight from "lucide-react-native/icons/arrow-up-right";
import Info from "lucide-react-native/icons/info";
import Minus from "lucide-react-native/icons/minus";
import Plus from "lucide-react-native/icons/plus";
import type { ReactNode } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Switch, useWindowDimensions, View } from "react-native";
import { AppText } from "@/components/typography";
import { contentImage } from "@/lib/images";
import { colors, fonts } from "@/theme";

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children: string }) {
  return (
    <View style={styles.intro}>
      <AppText variant="eyebrow" style={{ color: colors.ember }}>
        {eyebrow}
      </AppText>
      <AppText variant="display">{title}</AppText>
      <AppText>{children}</AppText>
    </View>
  );
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "outline";
  icon?: LucideIcon;
  disabled?: boolean;
  /** Spoken instead of the label when the label alone is unclear. */
  hint?: string;
}

export function Button({ label, onPress, variant = "primary", icon: Icon, disabled = false, hint }: ButtonProps) {
  const primary = variant === "primary";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        !primary && styles.outline,
        pressed && { opacity: 0.75 },
        disabled && { opacity: 0.4 },
      ]}
    >
      {Icon ? <Icon size={18} color={primary ? colors.ink : colors.bone} /> : null}
      <AppText variant="title" style={[styles.buttonText, primary && { color: colors.ink }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

interface ChipsProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  /** Display text for options that should not be shown as is. */
  labels?: Partial<Record<T, string>>;
  /** Keep chips on one swipeable line instead of wrapping. */
  scroll?: boolean;
}

/** Single-choice chips, matching the website's filter chips. */
export function Chips<T extends string>({ label, options, value, onChange, labels, scroll = false }: ChipsProps<T>) {
  const chips = options.map((option) => {
    const selected = option === value;
    return (
      <Pressable
        key={option}
        accessibilityRole="radio"
        accessibilityState={{ checked: selected }}
        onPress={() => onChange(option)}
        style={[styles.chip, selected && styles.chipSelected]}
      >
        <AppText variant="caption" style={[styles.chipText, selected && { color: colors.ink }]}>
          {labels?.[option] ?? option}
        </AppText>
      </Pressable>
    );
  });
  if (scroll) {
    return (
      <ScrollView
        horizontal
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        style={styles.chipScroll}
        contentContainerStyle={styles.chipScrollContent}
      >
        {chips}
      </ScrollView>
    );
  }
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.chipRow}>
      {chips}
    </View>
  );
}

interface StepperProps {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step?: number;
  onChange: (next: number) => void;
}

export function Stepper({ label, value, display, min, max, step = 1, onChange }: StepperProps) {
  const buttons = { decrease: Math.max(min, value - step), increase: Math.min(max, value + step) };
  const button = (kind: keyof typeof buttons, Icon: LucideIcon) => {
    const disabled = buttons[kind] === value;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${kind === "increase" ? "Increase" : "Decrease"} ${label}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => onChange(buttons[kind])}
        style={({ pressed }) => [styles.step, (pressed || disabled) && { opacity: 0.4 }]}
      >
        <Icon size={18} color={colors.bone} />
      </Pressable>
    );
  };
  return (
    <View style={styles.stepper}>
      {button("decrease", Minus)}
      <AppText accessibilityLiveRegion="polite" style={styles.stepValue}>
        {display}
      </AppText>
      {button("increase", Plus)}
    </View>
  );
}

export function Badge({ children, color = colors.fog }: { children: ReactNode; color?: string }) {
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <AppText variant="eyebrow" style={[styles.badgeText, { color }]}>
        {children}
      </AppText>
    </View>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item} style={styles.listItem}>
          <View style={styles.marker} />
          <AppText style={styles.flex}>{item}</AppText>
        </View>
      ))}
    </View>
  );
}

/** Marks features that are not live, matching the website's notice. */
export function Notice({ title = "Not live yet", children }: { title?: string; children: string }) {
  return (
    <View style={styles.notice}>
      <Info size={18} color={colors.ember} />
      <AppText style={styles.flex}>
        <AppText variant="title">{title}. </AppText>
        {children}
      </AppText>
    </View>
  );
}

interface LinkRowProps {
  label: string;
  caption?: string;
  onPress: () => void;
}

export function LinkRow({ label, caption, onPress }: LinkRowProps) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={({ pressed }) => [styles.linkRow, pressed && { opacity: 0.6 }]}
    >
      <View style={styles.linkText}>
        {caption ? <AppText variant="eyebrow">{caption}</AppText> : null}
        <AppText variant="title">{label}</AppText>
      </View>
      <ArrowUpRight size={18} color={colors.smoke} />
    </Pressable>
  );
}

interface ToggleProps {
  label: string;
  value: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}

export function Toggle({ label, value, onChange, disabled }: ToggleProps) {
  return (
    <Switch
      accessibilityLabel={label}
      disabled={disabled}
      value={value}
      onValueChange={onChange}
      trackColor={{ false: colors.steel, true: colors.ember }}
      thumbColor={colors.bone}
      ios_backgroundColor={colors.steel}
    />
  );
}

/** Label and value pairs, one per line. */
export function DetailRows({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <View style={styles.details}>
      {rows.map(([label, value]) => (
        <View key={label} accessible style={styles.detail}>
          <AppText>{label}</AppText>
          <AppText variant="title" style={styles.detailValue}>
            {value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

export function EmptyState({ title, message, children }: { title: string; message: string; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <AppText variant="title">{title}</AppText>
      <AppText style={styles.emptyText}>{message}</AppText>
      {children}
    </View>
  );
}

/** One column on phones, two on tablets. */
export function CardGrid<T>({ items, keyOf, render }: { items: T[]; keyOf: (item: T) => string; render: (item: T) => ReactNode }) {
  const { width } = useWindowDimensions();
  const twoColumns = width >= 700;
  return (
    <View style={styles.grid}>
      {items.map((item) => (
        <View key={keyOf(item)} style={{ width: twoColumns ? "48.5%" : "100%" }}>
          {render(item)}
        </View>
      ))}
    </View>
  );
}

/** Fills a fixed-ratio frame, so the image's own size never affects the layout. */
function CoverImage({ image, ratio, alt }: { image: string; ratio: number; alt?: string }) {
  return (
    <View style={[styles.cover, { aspectRatio: ratio }]}>
      <Image
        source={contentImage(image)}
        accessible={Boolean(alt)}
        accessibilityLabel={alt}
        resizeMode="cover"
        style={styles.coverImage}
      />
    </View>
  );
}

interface ContentCardProps {
  image: string;
  eyebrow: string;
  title: string;
  summary: string;
  meta: string;
  onPress: () => void;
}

export function ContentCard({ image, eyebrow, title, summary, meta, onPress }: ContentCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${eyebrow}. ${meta}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { borderColor: colors.ember }]}
    >
      <CoverImage image={image} ratio={1.9} />
      <View style={styles.cardBody}>
        <AppText variant="eyebrow" style={{ color: colors.ember }}>
          {eyebrow}
        </AppText>
        <AppText style={styles.cardTitle}>{title}</AppText>
        <AppText>{summary}</AppText>
        <AppText variant="caption" style={styles.cardMeta}>
          {meta}
        </AppText>
      </View>
    </Pressable>
  );
}

export function HeroImage({ image, alt }: { image: string; alt: string }) {
  return <CoverImage image={image} ratio={1.56} alt={alt} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  intro: { gap: 12, paddingTop: 8 },
  button: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.ember,
    borderRadius: 3,
    backgroundColor: colors.ember,
  },
  buttonText: { flexShrink: 1, textAlign: "center" },
  outline: { borderColor: colors.smoke, backgroundColor: "transparent" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chipScroll: { marginHorizontal: -20, flexGrow: 0 },
  chipScrollContent: { gap: 8, paddingHorizontal: 20 },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 3,
  },
  chipSelected: { borderColor: colors.ember, backgroundColor: colors.ember },
  chipText: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
  stepper: { flexDirection: "row", alignItems: "center", gap: 12 },
  step: { width: 44, height: 44, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.line, borderRadius: 3 },
  stepValue: { minWidth: 84, textAlign: "center", fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: colors.bone },
  badge: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  badgeText: { fontSize: 10, lineHeight: 14, letterSpacing: 1 },
  list: { gap: 10 },
  listItem: { flexDirection: "row", gap: 12 },
  marker: { width: 5, height: 5, marginTop: 8, backgroundColor: colors.ember },
  notice: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255, 90, 31, 0.3)",
    borderRadius: 3,
    backgroundColor: "rgba(255, 90, 31, 0.06)",
  },
  linkRow: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  linkText: { flex: 1, gap: 4 },
  details: { gap: 12 },
  detail: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  detailValue: { flexShrink: 1, textAlign: "right" },
  empty: { alignItems: "center", gap: 12, paddingHorizontal: 20, paddingVertical: 32 },
  emptyText: { textAlign: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 20 },
  card: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  cover: { width: "100%", overflow: "hidden", backgroundColor: colors.graphite },
  coverImage: { width: "100%", height: "100%" },
  cardBody: { gap: 8, padding: 16 },
  cardTitle: { fontFamily: fonts.display, fontSize: 28, lineHeight: 30, color: colors.bone, textTransform: "uppercase" },
  cardMeta: { color: colors.bone },
});
