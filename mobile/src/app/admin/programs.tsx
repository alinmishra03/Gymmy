import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { ConsoleScreen } from "@/components/console";
import { type ContentRow, ContentManager } from "@/components/content-manager";

const ROWS: ContentRow[] = WORKOUT_PROGRAMS.map((program) => ({
  id: program.id,
  title: program.title,
  subtitle: `${program.category} · ${program.level}`,
  fields: [
    ["Length", `${program.durationWeeks} weeks · ${program.sessionsPerWeek}× week`],
    ["Access", program.accessTier === "trial-included" ? "Trial included" : "Subscription"],
  ],
  href: `/programs/${program.slug}`,
}));

export default function AdminProgramsScreen() {
  return (
    <ConsoleScreen
      area="admin"
      current="/admin/programs"
      title="Workout program management"
      description="The program library as it appears to members, read from the shared program data."
    >
      <ContentManager title="Programs" noun="programs" rows={ROWS} />
    </ConsoleScreen>
  );
}
