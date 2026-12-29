import { HOW_IT_WORKS_STEPS } from "@core/data/marketing";
import { FinalCta, LevelsSection, NumberedList, PageHero, Section } from "@/components/marketing";
import { Screen } from "@/components/screen";

const PROGRAM_ANATOMY = [
  { title: "Overview", body: "What the program is for, who it suits, and what you need to begin." },
  { title: "Weekly themes", body: "A focus for every week, so effort builds gradually across the block." },
  { title: "Written sessions", body: "Exercises with sets, reps, and rest laid out in order." },
  { title: "Coaching cues", body: "A short technique note on each movement, in plain language." },
  { title: "Equipment list", body: "Exactly what is needed, with home-friendly options where they exist." },
  { title: "Safety note", body: "Sensible guidance on pacing, load, and when to stop." },
];

export default function HowItWorksScreen() {
  return (
    <Screen
      back
      hero={
        <PageHero
          image="/images/prog-home.jpg"
          focus={75}
          eyebrow="How it works"
          title="From first session to steady routine."
          description="Gymmy gives you a written plan to follow, the food guidance to support it, and one place to keep track."
        />
      }
    >
      <Section>
        <NumberedList items={HOW_IT_WORKS_STEPS} />
      </Section>
      <Section
        raised
        eyebrow="Inside every program"
        title="Nothing left to guess."
        description="Each program page follows the same format, so you always know where to look."
      >
        <NumberedList items={PROGRAM_ANATOMY} />
      </Section>
      <LevelsSection />
      <FinalCta />
    </Screen>
  );
}
