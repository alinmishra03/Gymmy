import type { Metadata } from "next";
import { ContentTable } from "@/components/admin/content-table";
import { ConsoleHeader } from "@/components/console/primitives";
import { WORKOUT_PROGRAMS } from "@/core/data/programs";

export const metadata: Metadata = { title: "Workout Programs" };

export default function AdminProgramsPage() {
  const rows = WORKOUT_PROGRAMS.map((program) => ({
    id: program.id,
    title: program.title,
    subtitle: program.category + " · " + program.level,
    meta: program.durationWeeks + " weeks · " + program.sessionsPerWeek + "× week",
    detail: program.accessTier === "trial-included" ? "Trial included" : "Subscription",
    href: "/programs/" + program.slug,
  }));

  return (
    <div className="space-y-8">
      <ConsoleHeader title="Workout program management" description="The program library as it appears on the public site, read from the shared program data." />
      <ContentTable rows={rows} noun="programs" metaHeader="Length" detailHeader="Access" />
    </div>
  );
}
