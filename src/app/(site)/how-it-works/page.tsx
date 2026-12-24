import type { Metadata } from "next";
import { FinalCta } from "@/components/home/final-cta";
import { HowItWorks } from "@/components/home/how-it-works";
import { Levels } from "@/components/home/levels";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "How Gymmy works: choose a program, follow the weekly structure, eat in a balanced way, and keep track of your routine.",
  alternates: { canonical: "/how-it-works" },
};

const PROGRAM_ANATOMY = [
  { label: "Overview", body: "What the program is for, who it suits, and what you need to begin." },
  { label: "Weekly themes", body: "A focus for every week, so effort builds gradually across the block." },
  { label: "Written sessions", body: "Exercises with sets, reps, and rest laid out in order." },
  { label: "Coaching cues", body: "A short technique note on each movement, in plain language." },
  { label: "Equipment list", body: "Exactly what is needed, with home-friendly options where they exist." },
  { label: "Safety note", body: "Sensible guidance on pacing, load, and when to stop." },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title="From first session to steady routine."
        description="Gymmy gives you a written plan to follow, the food guidance to support it, and one place to keep track."
        image={{
          src: "/images/prog-home.jpg",
          alt: "Exercise mat, dumbbells, and resistance bands laid out in a living room",
          position: "object-[75%_center] lg:object-center",
        }}
      />
      <HowItWorks detailed heading={false} />

      <section aria-labelledby="anatomy" className="section-y border-y hairline bg-coal">
        <div className="shell">
          <SectionHeading
            id="anatomy"
            eyebrow="Inside every program"
            title="Nothing left to guess."
            description="Each program page follows the same format, so you always know where to look."
          />
          <ul className="mt-12 grid gap-px border hairline bg-line sm:grid-cols-2 lg:grid-cols-3">
            {PROGRAM_ANATOMY.map((item, index) => (
              <li key={item.label} className="bg-coal">
                <Reveal delay={0.04 * index} className="p-6 sm:p-8">
                  <p className="font-mono text-xs tracking-[0.14em] text-ember">{String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-4 text-lg font-semibold text-bone">{item.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog">{item.body}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Levels />
      <FinalCta />
    </>
  );
}
