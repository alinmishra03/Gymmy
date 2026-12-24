import type { Metadata } from "next";
import { Suspense } from "react";
import { FinalCta } from "@/components/home/final-cta";
import { ProgramCard } from "@/components/programs/program-card";
import { ProgramExplorer } from "@/components/programs/program-explorer";
import { PageHero } from "@/components/ui/page-hero";
import { WORKOUT_PROGRAMS } from "@/core/data/programs";

export const metadata: Metadata = {
  title: "Workout Programs",
  description:
    "Browse structured workout programs by level, category, and training environment — beginner to advanced, gym or home.",
  alternates: { canonical: "/programs" },
};

function StaticGrid() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
      {WORKOUT_PROGRAMS.map((program) => (
        <li key={program.id}>
          <ProgramCard program={program} headingLevel="h2" />
        </li>
      ))}
    </ul>
  );
}

export default function ProgramsPage() {
  return (
    <>
      <PageHero
        eyebrow="Workout programs"
        title="Find your program."
        description="Complete training blocks for every level. Search by name or goal, then filter by category and difficulty."
        image={{
          src: "/images/prog-gym.jpg",
          alt: "Athlete lifting a dumbbell from a rack against a concrete wall",
          position: "object-[70%_center] lg:object-center",
        }}
      />
      <section aria-label="Program library" className="shell py-12 sm:py-16">
        <Suspense fallback={<StaticGrid />}>
          <ProgramExplorer programs={WORKOUT_PROGRAMS} />
        </Suspense>
      </section>
      <FinalCta />
    </>
  );
}
