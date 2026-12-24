import type { Metadata } from "next";
import { ConsoleHeader } from "@/components/console/primitives";
import { MyPrograms } from "@/components/dashboard/my-programs";
import { ProgramCard } from "@/components/programs/program-card";
import { ButtonLink } from "@/components/ui/button";
import { DEMO_ENROLLED_PROGRAMS } from "@/core/data/dashboard-demo";
import { WORKOUT_PROGRAMS } from "@/core/data/programs";

export const metadata: Metadata = { title: "My Programs" };

export default function DashboardProgramsPage() {
  const enrolled = new Set(DEMO_ENROLLED_PROGRAMS.map((program) => program.programSlug));
  const suggestions = WORKOUT_PROGRAMS.filter((program) => !enrolled.has(program.slug)).slice(0, 3);

  return (
    <div className="space-y-10">
      <ConsoleHeader
        title="My programs"
        description="The programs you are following, with your progress through each block."
        actions={
          <ButtonLink href="/programs" variant="outline" size="sm">
            Browse library
          </ButtonLink>
        }
      />
      <MyPrograms programs={DEMO_ENROLLED_PROGRAMS} />
      <section aria-labelledby="suggested">
        <h2 id="suggested" className="display text-3xl text-bone">More to explore</h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
          {suggestions.map((program) => (
            <li key={program.id}>
              <ProgramCard program={program} sizes="(min-width: 640px) 40vw, 100vw" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
