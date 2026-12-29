import ArrowRight from "lucide-react-native/icons/arrow-right";
import Plus from "lucide-react-native/icons/plus";
import { type ReactNode, useId, useState } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { TRIAL_DURATION_DAYS } from "@core/config/pricing";
import { FAQS } from "@core/data/faqs";
import { LEVEL_SUMMARIES } from "@core/data/marketing";
import { AppText } from "@/components/typography";
import { BulletList, Button } from "@/components/ui";
import { contentImage } from "@/lib/images";
import { programsHref, useGo } from "@/lib/navigation";
import { colors, fonts } from "@/theme";

/**
 * Photo behind text, darkened toward the bottom so the copy stays readable.
 * `focus` is the horizontal point to keep in view, from 0 (left) to 100 (right).
 */
function Backdrop({ image, focus = 50 }: { image: string; focus?: number }) {
  const shade = useId();
  return (
    <View accessible={false} pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Image
        source={contentImage(image)}
        resizeMode="cover"
        style={[styles.backdropImage, { left: `${focus}%`, transform: [{ translateX: `-${focus}%` }] }]}
      />
      <View style={[StyleSheet.absoluteFill, styles.backdropTint]} />
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.ink} stopOpacity={0.1} />
            <Stop offset="0.55" stopColor={colors.ink} stopOpacity={0.7} />
            <Stop offset="1" stopColor={colors.ink} stopOpacity={1} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${shade})`} />
      </Svg>
    </View>
  );
}

function Eyebrow({ children }: { children: string }) {
  return (
    <AppText variant="eyebrow" style={styles.eyebrow}>
      {children}
    </AppText>
  );
}

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description: string;
  image?: string;
  /** Horizontal point of the image to keep in view, from 0 to 100. */
  focus?: number;
  /** Extra height above the text, for the home screen. */
  tall?: boolean;
  children?: ReactNode;
}

/** Edge-to-edge page header. Pass it to the `hero` prop of Screen. */
export function PageHero({ eyebrow, title, description, image, focus, tall = false, children }: PageHeroProps) {
  return (
    <View style={styles.hero}>
      {image ? <Backdrop image={image} focus={focus} /> : null}
      <View style={[styles.heroBody, image && { paddingTop: tall ? 170 : 90 }]}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <AppText variant="display" style={tall && styles.heroTitle}>
          {title}
        </AppText>
        <AppText style={[styles.lead, image && styles.onImage]}>{description}</AppText>
        {children}
      </View>
    </View>
  );
}

interface SectionProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Raised background, to separate neighbouring sections. */
  raised?: boolean;
  children: ReactNode;
}

export function Section({ eyebrow, title, description, raised = false, children }: SectionProps) {
  return (
    <View style={[styles.section, raised && styles.raised]}>
      {title ? (
        <View style={styles.sectionHeading}>
          {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
          <AppText variant="display" style={styles.sectionTitle}>
            {title}
          </AppText>
          {description ? <AppText style={styles.lead}>{description}</AppText> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export interface NumberedItem {
  title: string;
  body: string;
  detail?: string;
}

export function NumberedList({ items }: { items: NumberedItem[] }) {
  return (
    <View style={styles.numbered}>
      {items.map((item, index) => (
        <View key={item.title} style={styles.numberedItem}>
          <AppText style={styles.number}>{String(index + 1).padStart(2, "0")}</AppText>
          <View style={styles.numberedBody}>
            <AppText variant="title" style={styles.itemTitle}>
              {item.title}
            </AppText>
            <AppText>{item.body}</AppText>
            {item.detail ? <AppText style={styles.detail}>{item.detail}</AppText> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

/** Large figures with a short label below each. */
export function Facts({ items }: { items: { value: string; label: string }[] }) {
  return (
    <View style={styles.facts}>
      {items.map((item) => (
        <View key={item.label} accessible style={styles.fact}>
          <AppText style={styles.factValue}>{item.value}</AppText>
          <AppText variant="caption">{item.label}</AppText>
        </View>
      ))}
    </View>
  );
}

export function LevelsSection() {
  const go = useGo();
  return (
    <Section
      eyebrow="Fitness levels"
      title="Start where you are."
      description="Three clearly labelled levels, so the next step is always obvious."
    >
      {LEVEL_SUMMARIES.map((item) => (
        <View key={item.level} style={styles.level}>
          <View style={styles.levelTop}>
            <View accessible={false} style={styles.meter}>
              {[1, 2, 3].map((step) => (
                <View
                  key={step}
                  style={{ width: 8, height: 12 + step * 9, backgroundColor: step <= item.step ? colors.ember : colors.steel }}
                />
              ))}
            </View>
            <View style={styles.numberedBody}>
              <AppText variant="eyebrow">Level {String(item.step).padStart(2, "0")}</AppText>
              <AppText variant="display" style={styles.levelName}>
                {item.level}
              </AppText>
            </View>
          </View>
          <AppText variant="title">{item.headline}</AppText>
          <AppText>{item.body}</AppText>
          <BulletList items={item.focus} />
          <Button
            variant="outline"
            icon={ArrowRight}
            label={`${item.level} programs`}
            onPress={() => go(programsHref({ level: item.level }))}
          />
        </View>
      ))}
    </Section>
  );
}

// The website's answer about a future mobile app does not apply inside the app.
export const APP_FAQS = FAQS.filter((item) => item.id !== "faq-mobile");

export function FaqSection() {
  const go = useGo();
  const [openId, setOpenId] = useState<string | null>(APP_FAQS[0]?.id ?? null);
  return (
    <Section
      raised
      eyebrow="Frequently asked questions"
      title="Good to know."
      description="Straight answers about the trial, pricing, and what is live today."
    >
      <View style={styles.faqs}>
        {APP_FAQS.map((item) => {
          const open = item.id === openId;
          return (
            <View key={item.id} style={styles.faq}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                onPress={() => setOpenId(open ? null : item.id)}
                style={styles.question}
              >
                <AppText variant="title" style={[styles.numberedBody, styles.itemTitle]}>
                  {item.question}
                </AppText>
                <View style={open && { transform: [{ rotate: "45deg" }] }}>
                  <Plus size={20} color={open ? colors.ember : colors.smoke} />
                </View>
              </Pressable>
              {open ? <AppText style={styles.answer}>{item.answer}</AppText> : null}
            </View>
          );
        })}
      </View>
      <Button variant="outline" label="Ask a question" onPress={() => go("/contact")} />
    </Section>
  );
}

export function FinalCta() {
  const go = useGo();
  return (
    <View style={styles.cta}>
      <Backdrop image="/images/prog-advanced.jpg" />
      <Eyebrow>{`${TRIAL_DURATION_DAYS}-day free trial`}</Eyebrow>
      <AppText variant="display">Pick a program. Start this week.</AppText>
      <AppText style={[styles.lead, styles.onImage]}>
        Browse the full library, choose the plan that fits your level, and build a routine you can keep.
      </AppText>
      <Button icon={ArrowRight} label="Start Free Trial" onPress={() => go("/checkout")} />
      <Button variant="outline" label="Explore Programs" onPress={() => go(programsHref())} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Content images are 1000 × 640.
  backdropImage: { position: "absolute", top: 0, height: "100%", minWidth: "100%", aspectRatio: 1000 / 640 },
  backdropTint: { backgroundColor: colors.ink, opacity: 0.4 },
  onImage: { color: "#d2d1cf" },
  eyebrow: { color: colors.ember },
  hero: { overflow: "hidden", borderBottomWidth: 1, borderBottomColor: colors.line },
  heroBody: { width: "100%", maxWidth: 840, alignSelf: "center", gap: 16, paddingHorizontal: 20, paddingTop: 32, paddingBottom: 32 },
  heroTitle: { fontSize: 58, lineHeight: 58 },
  lead: { fontSize: 16, lineHeight: 25 },
  section: { gap: 20, paddingVertical: 24 },
  raised: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
    paddingVertical: 40,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.coal,
  },
  sectionHeading: { gap: 12 },
  sectionTitle: { fontSize: 38, lineHeight: 40 },
  numbered: { gap: 26 },
  numberedItem: { flexDirection: "row", gap: 18 },
  number: { minWidth: 48, fontFamily: fonts.display, fontSize: 44, lineHeight: 46, color: colors.ember },
  numberedBody: { flex: 1, gap: 6 },
  itemTitle: { fontSize: 17, lineHeight: 24 },
  detail: { color: colors.smoke },
  facts: { flexDirection: "row", borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 16, gap: 14 },
  fact: { flex: 1, gap: 6 },
  factValue: { fontFamily: fonts.display, fontSize: 32, lineHeight: 34, color: colors.bone },
  level: { gap: 14, padding: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  levelTop: { flexDirection: "row", alignItems: "flex-end", gap: 16 },
  meter: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  levelName: { fontSize: 36, lineHeight: 38 },
  faqs: { borderTopWidth: 1, borderTopColor: colors.line },
  faq: { borderBottomWidth: 1, borderBottomColor: colors.line },
  question: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 16 },
  answer: { paddingRight: 24, paddingBottom: 20 },
  cta: { overflow: "hidden", gap: 16, marginTop: 8, padding: 20, paddingTop: 90, borderWidth: 1, borderColor: colors.line },
});
