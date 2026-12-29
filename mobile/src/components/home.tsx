import type { LucideIcon } from "lucide-react-native";
import ArrowRight from "lucide-react-native/icons/arrow-right";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import Plus from "lucide-react-native/icons/plus";
import { type ReactNode, useEffect, useId, useState } from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  type ImageSourcePropType,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { AppText } from "@/components/typography";
import { colors, fonts } from "@/theme";

/** Building blocks used only by the home screen. */

// Same corners as the shared Button, Chips and cards in components/ui.
const RADIUS = { card: 0, control: 3 } as const;
// Page margin, card padding and spacing used by every home section.
const GUTTER = 16;
const SECTION_GAP = 32;
const CARD_PADDING = 16;
const CARD_GAP = 12;
// Widest the page content gets on tablets, set by Screen.
const CONTENT_WIDTH = 840;
// Padding that Screen puts around its content. HomeBody trims it to the home margins.
const SCREEN_PADDING = 20;
// The most that display text grows with the phone's text size, set by AppText.
const TITLE_MAX_SCALE = 1.3;

interface Photo {
  source: ImageSourcePropType;
  width: number;
  height: number;
  /** Horizontal point to keep in view, from 0 (left) to 1 (right). */
  focus: number;
}

/** Full-size copies for the large home images. Other screens use the smaller set in lib/images. */
export const HOME_PHOTOS = {
  "/images/hero-gym.jpg": { source: require("../../assets/images/home/hero-gym.jpg"), width: 1344, height: 756, focus: 0.71 },
  "/images/prog-strength.jpg": { source: require("../../assets/images/home/prog-strength.jpg"), width: 1200, height: 800, focus: 0.62 },
  "/images/prog-home.jpg": { source: require("../../assets/images/home/prog-home.jpg"), width: 1344, height: 756, focus: 0.84 },
  "/images/prog-mobility.jpg": { source: require("../../assets/images/home/prog-mobility.jpg"), width: 1248, height: 832, focus: 0.42 },
  "/images/prog-advanced.jpg": { source: require("../../assets/images/home/prog-advanced.jpg"), width: 1200, height: 748, focus: 0.5 },
} satisfies Record<string, Photo>;

export function homePhoto(path: string): Photo {
  return HOME_PHOTOS[path as keyof typeof HOME_PHOTOS] ?? HOME_PHOTOS["/images/hero-gym.jpg"];
}

type Shade = [offset: number, opacity: number][];

/** For cards with text at the bottom. */
const CARD_SHADE: Shade = [[0, 0.05], [0.35, 0.15], [0.65, 0.78], [1, 1]];

const HERO_PHOTO_HEIGHT = 400;
/**
 * Clear over the athlete's face and shoulders, then dark from the last headline line down.
 * Distances are fixed, not relative to the hero, because the headline is the same height on every phone.
 */
function heroShade(height: number, phone: boolean): Shade {
  const top = phone ? 178 : 110;
  const steps: Shade = [[0, 0], [top - 70, 0.05], [top + 10, 0.72], [top + 70, 0.88], [HERO_PHOTO_HEIGHT, 1]];
  return steps.map(([distance, opacity]) => [Math.min(1, distance / Math.max(1, height)), opacity]);
}
/** Dark on the left behind the headline, clear on the right over the athlete. */
const HERO_SIDE_SHADE: Shade = [[0, 0.85], [0.35, 0.6], [0.65, 0.1], [1, 0]];

/** SVG gradients need their stops as direct children, so this is a plain function. */
function shadeStops(shade: Shade) {
  return shade.map(([offset, opacity], index) => <Stop key={index} offset={offset} stopColor={colors.ink} stopOpacity={opacity} />);
}

interface PhotoFillProps {
  photo: Photo;
  width: number;
  height: number;
  zoom?: Animated.AnimatedInterpolation<number>;
  shading?: Shade;
  /** Extra darkening from left to right. */
  sideShading?: Shade;
  /** Where the photo's focus point sits across the frame, from 0 (left) to 1 (right). */
  anchor?: number;
  /** Enlarges the photo beyond what is needed to cover the frame. */
  enlarge?: number;
}

/** Covers a frame of a known size, keeps the photo's subject in view, and darkens it behind the text. */
function PhotoFill({ photo, width, height, zoom, shading = CARD_SHADE, sideShading, anchor = 0.5, enlarge = 1 }: PhotoFillProps) {
  const shade = useId();
  const scale = Math.max(width / photo.width, height / photo.height) * enlarge;
  const imageWidth = photo.width * scale;
  const left = Math.min(0, Math.max(width - imageWidth, width * anchor - imageWidth * photo.focus));
  return (
    <View accessible={false} pointerEvents="none" style={[StyleSheet.absoluteFill, styles.clip]}>
      <Animated.View style={[StyleSheet.absoluteFill, zoom && { transform: [{ scale: zoom }] }]}>
        <Animated.Image
          source={photo.source}
          style={{ position: "absolute", left, top: 0, width: imageWidth, height: photo.height * scale }}
        />
      </Animated.View>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
            {shadeStops(shading)}
          </LinearGradient>
          {sideShading ? (
            <LinearGradient id={`${shade}side`} x1="0" y1="0" x2="1" y2="0">
              {shadeStops(sideShading)}
            </LinearGradient>
          ) : null}
        </Defs>
        {sideShading ? <Rect width="100%" height="100%" fill={`url(#${shade}side)`} /> : null}
        <Rect width="100%" height="100%" fill={`url(#${shade})`} />
      </Svg>
    </View>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface TouchProps extends Omit<PressableProps, "style" | "children"> {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Pressable that settles in slightly while held. */
function Touch({ style, children, ...props }: TouchProps) {
  const [scale] = useState(() => new Animated.Value(1));
  const to = (toValue: number) => Animated.spring(scale, { toValue, speed: 40, bounciness: 4, useNativeDriver: true }).start();
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...props}
      onPressIn={() => to(0.97)}
      onPressOut={() => to(1)}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

// The launch animation covers the screen for about this long, so the entrance starts as it clears.
const LAUNCH_COVER_MS = 1300;

/** Runs a value from 0 to 1 once. It finishes immediately when the phone asks for reduced motion. */
function useEntrance(delay: number, duration: number) {
  const [value] = useState(() => new Animated.Value(0));
  useEffect(() => {
    let animation: Animated.CompositeAnimation | undefined;
    let cancelled = false;
    const run = (reduceMotion: boolean) => {
      if (cancelled) return;
      if (reduceMotion) return value.setValue(1);
      animation = Animated.timing(value, {
        toValue: 1,
        delay,
        duration,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      });
      animation.start();
    };
    AccessibilityInfo.isReduceMotionEnabled().then(run, () => run(false));
    return () => {
      cancelled = true;
      animation?.stop();
    };
  }, [delay, duration, value]);
  return value;
}

/** Fades and lifts its content into place when the home screen first opens. */
export function Rise({ order = 0, style, children }: { order?: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const value = useEntrance(LAUNCH_COVER_MS + order * 90, 520);
  const translateY = value.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });
  return <Animated.View style={[style, { opacity: value, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

interface HomeButtonProps {
  label: string;
  onPress: () => void;
  icon?: LucideIcon;
  /** Primary is solid orange and belongs to the main action. The others are outlined. */
  variant?: "primary" | "accent" | "secondary";
}

export function HomeButton({ label, onPress, icon: Icon, variant = "primary" }: HomeButtonProps) {
  const { fontScale } = useWindowDimensions();
  const primary = variant === "primary";
  return (
    // The basis grows with the phone's text size, so a pair stacks before its labels have to wrap.
    <Touch accessibilityLabel={label} onPress={onPress} style={[styles.button, { flexBasis: 140 * fontScale }, !primary && styles[variant]]}>
      <AppText variant="title" style={[styles.buttonText, primary && styles.onEmber]}>
        {label}
      </AppText>
      {Icon ? <Icon size={18} color={primary ? colors.ink : colors.ember} /> : null}
    </Touch>
  );
}

export function ButtonRow({ children }: { children: ReactNode }) {
  return <View style={styles.buttonRow}>{children}</View>;
}

/**
 * Headline size that keeps "Your fitness" on one line. It is already very large, so it stays the same size
 * when the phone uses larger text. The rest of the page still grows.
 */
export function useHeroTitleSize() {
  const { width, fontScale } = useWindowDimensions();
  const size = Math.min(52, (width - GUTTER * 2) / 5.2);
  return Math.floor(size / Math.min(TITLE_MAX_SCALE, Math.max(1, fontScale)));
}

export function HomeHero({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const [size, setSize] = useState({ width, height: 0 });
  const entrance = useEntrance(LAUNCH_COVER_MS - 300, 2600);
  const [zoom] = useState(() => entrance.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] }));
  return (
    <View
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
      style={styles.hero}
    >
      <PhotoFill
        photo={HOME_PHOTOS["/images/hero-gym.jpg"]}
        width={size.width}
        height={Math.min(size.height, HERO_PHOTO_HEIGHT)}
        zoom={zoom}
        shading={heroShade(size.height, width < 700)}
        sideShading={HERO_SIDE_SHADE}
        anchor={0.76}
        enlarge={1.15}
      />
      <View style={styles.heroEdge} />
      <View style={styles.heroBody}>{children}</View>
    </View>
  );
}

/** Everything below the hero, on the same margins as the hero text. */
export function HomeBody({ children }: { children: ReactNode }) {
  return <View style={styles.body}>{children}</View>;
}

interface HomeSectionProps {
  title: string;
  description?: string;
  action?: { label: string; onPress: () => void };
  children: ReactNode;
}

export function HomeSection({ title, description, action, children }: HomeSectionProps) {
  const { width, fontScale } = useWindowDimensions();
  // Breaks long titles into two even lines, without a single word left over.
  const maxWidth = width < 700 ? 320 * Math.min(TITLE_MAX_SCALE, fontScale) : undefined;
  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <AppText variant="display" style={[styles.sectionTitle, { maxWidth }]}>
          {title}
        </AppText>
        {description ? <AppText style={styles.lead}>{description}</AppText> : null}
      </View>
      {children}
      {action ? (
        <Touch accessibilityRole="link" accessibilityLabel={action.label} onPress={action.onPress} style={styles.more}>
          <AppText variant="title" style={{ color: colors.ember }}>
            {action.label}
          </AppText>
          <ArrowRight size={17} color={colors.ember} />
        </Touch>
      ) : null}
    </View>
  );
}

export function HomeCard({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

interface QuickActionProps {
  icon: LucideIcon;
  title: string;
  note: string;
  onPress: () => void;
  }

const QUICK_PADDING = 16;

export function QuickAction({ icon: Icon, title, note, onPress }: QuickActionProps) {
  const { width, fontScale } = useWindowDimensions();
  const columns = width >= 700 ? 4 : 2;
  const textWidth = (width - GUTTER * 2 - CARD_GAP * (columns - 1)) / columns - (QUICK_PADDING + 1) * 2;
  // When the longest note needs two lines, every card keeps room for two, so all four stay the same height.
  const noteLines = textWidth < 136 * fontScale ? 2 : 1;
  return (
    <Touch
      accessibilityLabel={`${title}. ${note}`}
      onPress={onPress}
      style={[styles.card, styles.quick, { flexBasis: columns === 4 ? "20%" : "45%" }]}
    >
      <View style={styles.quickIcon}>
        <Icon size={20} color={colors.ember} />
      </View>
      <View style={styles.quickText}>
        <AppText variant="title">{title}</AppText>
        <AppText variant="caption" style={{ minHeight: 17 * noteLines * Math.min(fontScale, 1.6) }}>
          {note}
        </AppText>
      </View>
    </Touch>
  );
}

interface RailProps<T> {
  items: T[];
  keyOf: (item: T) => string;
  itemWidth: number;
  render: (item: T) => ReactNode;
}

/** Swipeable row that snaps to each card. A card dips slightly while it moves in, and all of them line up at rest. */
export function Rail<T>({ items, keyOf, itemWidth, render }: RailProps<T>) {
  const [offset] = useState(() => new Animated.Value(0));
  const { width } = useWindowDimensions();
  const step = itemWidth + CARD_GAP;
  const contentWidth = GUTTER * 2 + step * items.length - CARD_GAP;
  const end = Math.max(0, contentWidth - Math.min(width, CONTENT_WIDTH));
  // The last cards stop at the end of the row instead of at the left margin.
  const stops = items.map((_, index) => Math.min(index * step, end));
  return (
    <Animated.ScrollView
      horizontal
      decelerationRate="fast"
      snapToOffsets={stops}
      showsHorizontalScrollIndicator={false}
      scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: offset } } }], { useNativeDriver: true })}
      style={styles.rail}
      contentContainerStyle={styles.railContent}
    >
      {items.map((item, index) => {
        const from = stops[Math.max(0, index - 1)];
        const to = stops[index];
        const scale =
          to > from
            ? offset.interpolate({ inputRange: [from, (from + to) / 2, to], outputRange: [1, 0.96, 1], extrapolate: "clamp" })
            : 1;
        return (
          <Animated.View key={keyOf(item)} style={{ width: itemWidth, transform: [{ scale }] }}>
            {render(item)}
          </Animated.View>
        );
      })}
    </Animated.ScrollView>
  );
}

interface PhotoCardProps {
  photo: Photo;
  width: number;
  height: number;
  tag: string;
  title: string;
  meta: string;
  onPress: () => void;
}

export function PhotoCard({ photo, width, height, tag, title, meta, onPress }: PhotoCardProps) {
  return (
    <Touch
      accessibilityLabel={`${title}. ${tag}. ${meta}`}
      onPress={onPress}
      style={[styles.card, styles.photoCard, { minHeight: height }]}
    >
      <PhotoFill photo={photo} width={width} height={height} />
      <View style={styles.pill}>
        <AppText variant="caption" style={styles.pillText}>
          {tag}
        </AppText>
      </View>
      <View style={styles.tight}>
        <AppText style={styles.photoTitle}>{title}</AppText>
        <AppText variant="caption" style={styles.onPhoto}>
          {meta}
        </AppText>
      </View>
    </Touch>
  );
}

interface RowProps {
  /** Shown before the text, such as an icon or level meter. */
  lead?: ReactNode;
  title: string;
  note?: string;
  aside?: ReactNode;
  last?: boolean;
  label?: string;
  onPress: () => void;
}

/** One tappable line inside a HomeCard. */
export function HomeRow({ lead, title, note, aside, last = false, label, onPress }: RowProps) {
  return (
    <Touch accessibilityLabel={label} onPress={onPress} style={[styles.row, !last && styles.divider]}>
      {lead}
      <View style={[styles.flex, styles.tight]}>
        <AppText variant="title" style={styles.cardTitle}>
          {title}
        </AppText>
        {note ? <AppText variant="caption">{note}</AppText> : null}
      </View>
      {aside}
      <ChevronRight size={18} color={colors.smoke} />
    </Touch>
  );
}

export function LevelMeter({ step }: { step: number }) {
  return (
    <View accessible={false} style={styles.meter}>
      {[1, 2, 3].map((bar) => (
        <View key={bar} style={[styles.bar, { height: 8 + bar * 7, backgroundColor: bar <= step ? colors.ember : colors.line }]} />
      ))}
    </View>
  );
}

export function Questions({ items }: { items: { id: string; question: string; answer: string }[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <HomeCard>
      {items.map((item, index) => {
        const open = item.id === openId;
        return (
          <View key={item.id} style={index < items.length - 1 && styles.divider}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: open }}
              onPress={() => setOpenId(open ? null : item.id)}
              style={({ pressed }) => [styles.question, pressed && { opacity: 0.6 }]}
            >
              <AppText variant="title" style={styles.flex}>
                {item.question}
              </AppText>
              <View style={open && { transform: [{ rotate: "45deg" }] }}>
                <Plus size={18} color={open ? colors.ember : colors.smoke} />
              </View>
            </Pressable>
            {open ? <AppText style={styles.answer}>{item.answer}</AppText> : null}
          </View>
        );
      })}
    </HomeCard>
  );
}

/** Closing card with a photo behind the call to action. */
export function PhotoPanel({ photo, children }: { photo: Photo; children: ReactNode }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
      style={[styles.card, styles.panel]}
    >
      <PhotoFill photo={photo} width={size.width} height={size.height} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  clip: { overflow: "hidden" },
  tight: { gap: 4 },
  onEmber: { color: colors.ink },
  onPhoto: { color: "#d2d1cf" },
  button: {
    flexGrow: 1,
    flexShrink: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.ember,
    borderRadius: RADIUS.control,
    backgroundColor: colors.ember,
  },
  accent: { borderColor: colors.ember, backgroundColor: "rgba(255, 90, 31, 0.1)" },
  secondary: { borderColor: colors.smoke, backgroundColor: "transparent" },
  buttonText: { flexShrink: 1, textAlign: "center" },
  buttonRow: { flexDirection: "row", flexWrap: "wrap", gap: CARD_GAP },
  hero: { backgroundColor: colors.ink },
  // Covers a hairline of photo that rounding can leave along the bottom.
  heroEdge: { position: "absolute", right: 0, bottom: 0, left: 0, height: 2, backgroundColor: colors.ink },
  heroBody: { width: "100%", maxWidth: CONTENT_WIDTH, alignSelf: "center", gap: 24, paddingHorizontal: GUTTER, paddingTop: 28, paddingBottom: 8 },
  body: { gap: SECTION_GAP, marginTop: 16 - SCREEN_PADDING, marginHorizontal: GUTTER - SCREEN_PADDING },
  section: { gap: 16 },
  heading: { gap: 6 },
  sectionTitle: { fontSize: 30, lineHeight: 33 },
  lead: { fontSize: 15, lineHeight: 22 },
  // Negative margins cancel the extra touch height, so the space around the text matches other sections.
  more: { minHeight: 44, marginTop: -8, marginBottom: -12, alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 8 },
  card: { overflow: "hidden", borderWidth: 1, borderColor: colors.line, borderRadius: RADIUS.card, backgroundColor: colors.graphite },
  cardTitle: { fontSize: 16, lineHeight: 22 },
  quick: { flexGrow: 1, gap: 16, padding: QUICK_PADDING },
  quickText: { gap: 4 },
  quickIcon: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.control,
    backgroundColor: "rgba(255, 90, 31, 0.14)",
  },
  rail: { marginHorizontal: -GUTTER, flexGrow: 0 },
  railContent: { gap: CARD_GAP, paddingHorizontal: GUTTER },
  photoCard: { flexGrow: 1, justifyContent: "space-between", gap: 24, padding: CARD_PADDING },
  photoTitle: { fontFamily: fonts.display, fontSize: 28, lineHeight: 30, color: colors.bone, textTransform: "uppercase" },
  pill: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.card, backgroundColor: "rgba(8, 8, 10, 0.72)" },
  pillText: { fontFamily: fonts.sansSemiBold, color: colors.bone },
  row: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: CARD_PADDING, paddingVertical: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.line },
  meter: { flexDirection: "row", alignItems: "flex-end", gap: 4 },
  bar: { width: 7, borderRadius: 2 },
  question: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: CARD_PADDING, paddingVertical: 14 },
  answer: { paddingHorizontal: CARD_PADDING, paddingBottom: CARD_PADDING },
  panel: { gap: 24, padding: CARD_PADDING, paddingTop: 170 },
});
