/**
 * Marketing copy shared by the homepage and the informational pages.
 * Descriptive only — no testimonials, customer counts, or performance claims.
 */
export interface HowItWorksStep {
  id: string;
  title: string;
  body: string;
  detail: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    id: "choose",
    title: "Choose your starting point",
    body: "Pick a program by level, goal, and where you train — gym, home, or both.",
    detail:
      "Every program lists its duration, weekly sessions, session length, and the equipment it needs, so you know what you are committing to before you begin.",
  },
  {
    id: "follow",
    title: "Follow the weekly structure",
    body: "Each week has a clear theme, written sessions, and coaching cues for every movement.",
    detail:
      "Sessions spell out sets, reps, and rest. Coaching cues explain how a movement should feel, and built-in lighter weeks keep progress steady.",
  },
  {
    id: "fuel",
    title: "Eat in a balanced way",
    body: "Use practical meal ideas and plain-language nutrition education alongside your training.",
    detail:
      "Vegetarian and non-vegetarian meal ideas, hydration guidance, and everyday habits — educational content with no restrictive rules.",
  },
  {
    id: "track",
    title: "Keep track of your routine",
    body: "Your dashboard brings programs, workout charts, guides, and subscription details together.",
    detail:
      "See what is next, how consistent your weeks have been, and manage your plan from one place.",
  },
];

export interface ValuePoint {
  id: string;
  icon: "structure" | "levels" | "nutrition" | "environment" | "clarity" | "safety";
  title: string;
  body: string;
}

export const VALUE_POINTS: ValuePoint[] = [
  {
    id: "structure",
    icon: "structure",
    title: "Written, week-by-week structure",
    body: "Programs are planned across full training blocks with a theme for every week, rather than a feed of unrelated workouts.",
  },
  {
    id: "levels",
    icon: "levels",
    title: "A clear path through three levels",
    body: "Beginner, intermediate, and advanced programs are labelled plainly so you can start where you are and move up when ready.",
  },
  {
    id: "nutrition",
    icon: "nutrition",
    title: "Nutrition without extremes",
    body: "Balanced plates, meal ideas, and hydration guidance. No crash diets, no rigid targets, no food rules.",
  },
  {
    id: "environment",
    icon: "environment",
    title: "Gym, home, or both",
    body: "Programs state the equipment they need, with options built for a full gym floor or a mat and a pair of dumbbells.",
  },
  {
    id: "clarity",
    icon: "clarity",
    title: "Coaching cues on every movement",
    body: "Each exercise carries a short cue that explains what to focus on, so technique comes before load.",
  },
  {
    id: "safety",
    icon: "safety",
    title: "Educational and age-appropriate",
    body: "Every program includes a safety note, and all guidance is general education rather than medical advice.",
  },
];

export interface LevelSummary {
  level: "Beginner" | "Intermediate" | "Advanced";
  step: 1 | 2 | 3;
  headline: string;
  body: string;
  focus: string[];
}

export const LEVEL_SUMMARIES: LevelSummary[] = [
  {
    level: "Beginner",
    step: 1,
    headline: "Learn the movements",
    body: "For anyone starting out or returning after time away. Sessions are short, rest is generous, and technique comes first.",
    focus: ["Core movement patterns", "Comfortable pacing", "Minimal equipment options"],
  },
  {
    level: "Intermediate",
    step: 2,
    headline: "Build with a plan",
    body: "For people comfortable with the basics who want a written progression and a steady weekly rhythm.",
    focus: ["Structured splits", "Measured progression", "Planned lighter weeks"],
  },
  {
    level: "Advanced",
    step: 3,
    headline: "Train with intent",
    body: "For experienced lifters who want longer training blocks with strength and power work organised across phases.",
    focus: ["Phased training blocks", "Strength and power", "Higher weekly volume"],
  },
];

export const BRAND_PRINCIPLES: { title: string; body: string }[] = [
  {
    title: "Structure over noise",
    body: "A good plan you can follow beats a perfect plan you cannot. Gymmy is organised around weeks and blocks, not endless scrolling.",
  },
  {
    title: "Education over instruction",
    body: "We explain why a session is built the way it is, so you leave with understanding as well as a finished workout.",
  },
  {
    title: "Balance over extremes",
    body: "Training, food, and rest are treated as parts of one routine. Nothing on the platform asks you to cut out or push past what is sensible.",
  },
];
