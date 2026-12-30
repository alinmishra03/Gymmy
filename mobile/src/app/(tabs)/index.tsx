import ArrowRight from "lucide-react-native/icons/arrow-right";
import CalendarRange from "lucide-react-native/icons/calendar-range";
import ChartColumn from "lucide-react-native/icons/chart-column";
import ClipboardList from "lucide-react-native/icons/clipboard-list";
import Dumbbell from "lucide-react-native/icons/dumbbell";
import GraduationCap from "lucide-react-native/icons/graduation-cap";
import Layers from "lucide-react-native/icons/layers";
import Plus from "lucide-react-native/icons/plus";
import Salad from "lucide-react-native/icons/salad";
import ShieldCheck from "lucide-react-native/icons/shield-check";
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { DEFAULT_PRICING_CONFIG, TRIAL_DURATION_DAYS } from "@core/config/pricing";
import { HOW_IT_WORKS_STEPS, LEVEL_SUMMARIES, VALUE_POINTS } from "@core/data/marketing";
import { NUTRITION_GUIDES } from "@core/data/nutrition";
import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { formatDurationLabel, PROGRAM_CATEGORIES } from "@core/logic/programs";
import { formatPlanDuration, formatPlanPrice } from "@core/logic/subscription";
import {
  ButtonRow,
  HomeBody,
  HomeButton,
  HomeCard,
  HomeHero,
  homePhoto,
  HomeRow,
  HomeSection,
  LevelMeter,
  PhotoCard,
  PhotoPanel,
  Questions,
  QuickAction,
  Rail,
  Rise,
  useHeroTitleSize,
} from "@/components/home";
import { APP_FAQS } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { contentImage } from "@/lib/images";
import { programsHref, useGo } from "@/lib/navigation";
import { useAuth } from "@/state/auth-store";
import { colors, fonts } from "@/theme";

const FEATURED_SLUGS = [
  "progressive-strength-builder",
  "minimalist-home-sculpt",
  "mobility-and-joint-care",
  "advanced-athletic-performance",
];
const FEATURED = FEATURED_SLUGS.flatMap((slug) => WORKOUT_PROGRAMS.find((program) => program.slug === slug) ?? []);

const VALUE_ICONS = {
  structure: CalendarRange,
  levels: Layers,
  nutrition: Salad,
  environment: Dumbbell,
  clarity: GraduationCap,
  safety: ShieldCheck,
} as const;

function Welcome() {
  const go = useGo();
  const { user, signedIn, restrictedSession } = useAuth();
  const firstName = user?.fullName?.split(/\s+/)[0] || "Member";
  const initials = user?.avatarInitials || "G";
  return (
    <HomeCard style={styles.welcome}>
      <View style={styles.welcomeTop}>
        {signedIn ? (
          <View accessible={false} style={styles.avatar}>
            <AppText style={styles.initials}>{initials}</AppText>
          </View>
        ) : null}
        <View style={styles.welcomeText}>
          <AppText variant="display" style={styles.welcomeTitle}>
            {signedIn ? `Welcome back, ${firstName}` : "Welcome to Gymmy"}
          </AppText>
          <AppText>
            {signedIn
              ? restrictedSession
                ? "Signed in. Verify your email to unlock trials and program enrollments."
                : "Your active training plan and recent workouts are synced."
              : "Log in or create a member account to track workouts and save your programs."}
          </AppText>
        </View>
      </View>
      {signedIn ? (
        <ButtonRow>
          <HomeButton variant="accent" icon={ArrowRight} label="Open dashboard" onPress={() => go("/dashboard")} />
        </ButtonRow>
      ) : (
        <View style={styles.pair}>
          <HomeButton variant="secondary" label="Login" onPress={() => go("/login")} />
          <HomeButton variant="accent" label="Get Started" onPress={() => go("/register")} />
        </View>
      )}
    </HomeCard>
  );
}

export default function HomeScreen() {
  const go = useGo();
  const { width } = useWindowDimensions();
  const titleSize = useHeroTitleSize();
  const heroTitle = [styles.heroTitle, { fontSize: titleSize, lineHeight: Math.round(titleSize * 1.06) }];
  // Always leaves part of the next card showing, so it is clear the row swipes.
  const programWidth = Math.round(Math.min(300, width * 0.72));
  const smallWidth = Math.round(Math.min(250, width * 0.62));

  return (
    <Screen
      hero={
        <HomeHero>
          <View style={styles.copy}>
            <Rise>
              <AppText variant="display" style={heroTitle}>
                {width < 700 ? "Your\nfitness\njourney\n" : "Your fitness journey "}
                <AppText style={[heroTitle, styles.accent]}>{"starts\u00a0here."}</AppText>
              </AppText>
            </Rise>
            <Rise order={1}>
              <AppText style={styles.heroText}>
                Personalised workout programs, balanced nutrition guides and structured fitness plans, all in one place.
              </AppText>
            </Rise>
          </View>
          <Rise order={2}>
            <ButtonRow>
              <HomeButton label="Explore Programs" onPress={() => go(programsHref())} />
              <HomeButton variant="secondary" label="Start Free Trial" onPress={() => go("/checkout")} />
            </ButtonRow>
          </Rise>
        </HomeHero>
      }
    >
      <HomeBody>
        <View style={styles.start}>
          <Rise order={3}>
            <Welcome />
          </Rise>

          <Rise order={4} style={styles.quickGrid}>
            <QuickAction icon={Plus} title="Log a workout" note="Save today's session" onPress={() => go("/progress/log")} />
            <QuickAction icon={ClipboardList} title="My programs" note="Continue your plan" onPress={() => go("/dashboard/programs")} />
            <QuickAction icon={Salad} title="Eat well" note="Meal ideas and guides" onPress={() => go("/nutrition")} />
            <QuickAction icon={ChartColumn} title="Your progress" note="See your training weeks" onPress={() => go("/progress")} />
          </Rise>
        </View>

        <HomeSection
          title="Programs built in weeks, not workouts."
          action={{ label: "All Programs", onPress: () => go(programsHref()) }}
        >
          <Rail
            items={FEATURED}
            keyOf={(program) => program.id}
            itemWidth={programWidth}
            render={(program) => (
              <PhotoCard
                photo={homePhoto(program.coverImage)}
                width={programWidth}
                height={340}
                tag={program.level}
                title={program.title}
                meta={`${formatDurationLabel(program.durationWeeks, program.sessionsPerWeek)} · ${program.environment}`}
                onPress={() => go(`/programs/${program.slug}`)}
              />
            )}
          />
        </HomeSection>

        <HomeSection title="Find the kind of training you want.">
          <View style={styles.categories}>
            {PROGRAM_CATEGORIES.map((category) => (
              <Pressable
                key={category}
                accessibilityRole="link"
                onPress={() => go(programsHref({ category }))}
                style={({ pressed }) => [styles.category, pressed && styles.categoryPressed]}
              >
                <AppText variant="title" style={styles.categoryText}>
                  {category}
                </AppText>
              </Pressable>
            ))}
          </View>
        </HomeSection>

        <HomeSection title="Start where you are.">
          <HomeCard>
            {LEVEL_SUMMARIES.map((item, index) => (
              <HomeRow
                key={item.level}
                lead={<LevelMeter step={item.step} />}
                title={item.level}
                note={item.headline}
                label={`${item.level} programs. ${item.headline}`}
                last={index === LEVEL_SUMMARIES.length - 1}
                onPress={() => go(programsHref({ level: item.level }))}
              />
            ))}
          </HomeCard>
        </HomeSection>

        <HomeSection
          title="Eat well. No extremes."
          description="Practical meal ideas and plain-language nutrition education."
          action={{ label: "All Nutrition Guides", onPress: () => go("/nutrition") }}
        >
          <HomeCard>
            {NUTRITION_GUIDES.slice(0, 4).map((guide, index) => (
              <HomeRow
                key={guide.id}
                lead={<Image source={contentImage(guide.image)} style={styles.thumb} />}
                title={guide.title}
                note={`${guide.readTimeMinutes} min read`}
                label={`${guide.title}. ${guide.category}`}
                last={index === 3}
                onPress={() => go(`/nutrition/${guide.slug}`)}
              />
            ))}
          </HomeCard>
        </HomeSection>

        <HomeSection title="Four steps. One routine." action={{ label: "See how it works", onPress: () => go("/how-it-works") }}>
          <View style={styles.steps}>
            {HOW_IT_WORKS_STEPS.map((step, index) => (
              <View key={step.id} accessible style={styles.step}>
                <AppText style={styles.stepNumber}>{index + 1}</AppText>
                <AppText variant="title" style={styles.stepTitle}>
                  {step.title}
                </AppText>
              </View>
            ))}
          </View>
        </HomeSection>

        <HomeSection title="A plan you can actually follow.">
          <Rail
            items={VALUE_POINTS}
            keyOf={(point) => point.id}
            itemWidth={smallWidth}
            render={(point) => {
              const Icon = VALUE_ICONS[point.icon];
              return (
                <HomeCard style={styles.value}>
                  <Icon size={24} color={colors.ember} />
                  <AppText variant="title" style={styles.stepTitle}>
                    {point.title}
                  </AppText>
                  <AppText>{point.body}</AppText>
                </HomeCard>
              );
            }}
          />
        </HomeSection>

        <HomeSection
          title="One membership. Three ways to pay."
          description={`Every plan includes a ${TRIAL_DURATION_DAYS}-day free trial.`}
          action={{ label: "Compare plans", onPress: () => go("/pricing") }}
        >
          <View style={styles.plans}>
            {DEFAULT_PRICING_CONFIG.map((plan) => (
              <HomeCard key={plan.id} style={plan.featured && styles.featured}>
                <HomeRow
                  last
                  title={plan.name}
                  note={plan.badge}
                  label={`Subscribe to the ${plan.name} plan. ${formatPlanPrice(plan)} ${formatPlanDuration(plan)}`}
                  aside={
                    <View style={styles.price}>
                      <AppText style={styles.amount}>{formatPlanPrice(plan)}</AppText>
                      <AppText variant="caption">{formatPlanDuration(plan)}</AppText>
                    </View>
                  }
                  onPress={() => go(`/checkout?plan=${plan.id}`)}
                />
              </HomeCard>
            ))}
          </View>
        </HomeSection>

        <HomeSection title="Good to know." action={{ label: "Ask a question", onPress: () => go("/contact") }}>
          <Questions items={APP_FAQS} />
        </HomeSection>

        <PhotoPanel photo={homePhoto("/images/prog-advanced.jpg")}>
          <View style={styles.copy}>
            <AppText variant="display" style={styles.panelTitle}>
              {width < 700 ? "Pick a program.\nStart this week." : "Pick a program. Start this week."}
            </AppText>
            <AppText style={styles.heroText}>
              Browse the full library, choose the plan that fits your level, and build a routine you can keep.
            </AppText>
          </View>
          <ButtonRow>
            <HomeButton label="Explore Programs" onPress={() => go(programsHref())} />
            <HomeButton variant="secondary" label="Start Free Trial" onPress={() => go("/checkout")} />
          </ButtonRow>
        </PhotoPanel>
      </HomeBody>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroTitle: { fontFamily: fonts.display, color: colors.bone, textTransform: "uppercase" },
  accent: { color: colors.ember },
  heroText: { fontSize: 16, lineHeight: 25, color: "#d2d1cf" },
  copy: { gap: 12 },
  panelTitle: { fontSize: 38, lineHeight: 41 },
  // Welcome and quick actions belong together, so they sit closer than separate sections.
  start: { gap: 20 },
  welcome: { gap: 24, padding: 24 },
  welcomeTop: { flexDirection: "row", alignItems: "center", gap: 16 },
  welcomeText: { flex: 1, gap: 6 },
  welcomeTitle: { fontSize: 26, lineHeight: 29 },
  avatar: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.ember,
    borderRadius: 26,
    backgroundColor: "rgba(255, 90, 31, 0.14)",
  },
  initials: { fontFamily: fonts.display, fontSize: 22, lineHeight: 26, color: colors.ember },
  pair: { flexDirection: "row", gap: 12 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  categories: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  category: { flexGrow: 1, flexBasis: "45%", minHeight: 48, justifyContent: "center", paddingHorizontal: 12, paddingVertical: 10, borderRadius: 3, backgroundColor: colors.graphite },
  categoryPressed: { backgroundColor: colors.steel },
  categoryText: { fontSize: 14 },
  thumb: { width: 60, height: 60, borderRadius: 0, backgroundColor: colors.steel },
  steps: { gap: 12 },
  step: { flexDirection: "row", alignItems: "center", gap: 16 },
  stepNumber: { width: 32, fontFamily: fonts.display, fontSize: 36, lineHeight: 40, color: colors.ember },
  stepTitle: { flexShrink: 1, fontSize: 17, lineHeight: 23 },
  value: { flex: 1, gap: 12, padding: 16 },
  plans: { gap: 12 },
  featured: { borderColor: colors.ember },
  price: { alignItems: "flex-end" },
  amount: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32, color: colors.bone },
});
