import { formatDurationLabel } from "@core/logic/programs";
import type { NutritionGuide } from "@core/models/nutrition";
import type { WorkoutProgram } from "@core/models/program";
import { ContentCard } from "@/components/ui";
import { useGo } from "@/lib/navigation";

export function ProgramCard({ program }: { program: WorkoutProgram }) {
  const go = useGo();
  return (
    <ContentCard
      image={program.coverImage}
      eyebrow={program.level}
      title={program.title}
      summary={program.shortDescription}
      meta={`${formatDurationLabel(program.durationWeeks, program.sessionsPerWeek)} · ${program.environment}`}
      onPress={() => go(`/programs/${program.slug}`)}
    />
  );
}

export function GuideCard({ guide }: { guide: NutritionGuide }) {
  const go = useGo();
  return (
    <ContentCard
      image={guide.image}
      eyebrow={guide.category}
      title={guide.title}
      summary={guide.summary}
      meta={`${guide.readTimeMinutes} min read`}
      onPress={() => go(`/nutrition/${guide.slug}`)}
    />
  );
}
