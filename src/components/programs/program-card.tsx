import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatDurationLabel } from "@/core/logic/programs";
import { WorkoutProgram } from "@/core/models/program";
import { buttonClass } from "@/components/ui/button";
import { LevelMeter } from "./level-meter";

interface ProgramCardProps {
  program: WorkoutProgram;
  sizes?: string;
  headingLevel?: "h2" | "h3";
}

export function ProgramCard({
  program,
  sizes = "(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw",
  headingLevel: Heading = "h3",
}: ProgramCardProps) {
  const href = "/programs/" + program.slug;
  return (
    <article className="group relative flex h-full flex-col border hairline bg-coal transition-colors duration-300 hover:border-bone/30">
      <div className="relative aspect-[4/3] overflow-hidden bg-graphite">
        <Image
          src={program.coverImage}
          alt={program.imageAlt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
        />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-coal via-coal/10 to-transparent" />
        <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.14em] text-bone uppercase">
            <LevelMeter level={program.level} />
            {program.level}
          </span>
          <span className="font-mono text-[10px] tracking-[0.14em] text-bone/80 uppercase">
            {program.environment}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="eyebrow text-smoke">{program.category}</p>
        <Heading className="display mt-2 text-[28px] text-bone">
          <Link href={href} className="after:absolute after:inset-0">
            {program.title}
          </Link>
        </Heading>
        <p className="mt-2 text-xs font-medium text-ember">
          {formatDurationLabel(program.durationWeeks, program.sessionsPerWeek)} · {program.sessionLengthMinutes} min
        </p>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-fog">{program.shortDescription}</p>
        <span aria-hidden className={buttonClass("outline", "sm", "mt-6 self-start group-hover:border-bone group-hover:bg-bone group-hover:text-ink")}>
          View Program
          <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
