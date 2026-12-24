import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { LevelMeter } from "@/components/programs/level-meter";
import { formatDurationLabel } from "@/core/logic/programs";
import { WorkoutProgram } from "@/core/models/program";

export function FeaturedPrograms({ programs }: { programs: WorkoutProgram[] }) {
  const [lead, ...rest] = programs;
  if (!lead) return null;

  return (
    <section aria-labelledby="featured-programs" className="section-y">
      <div className="shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="featured-programs"
            eyebrow="Featured workout programs"
            title="Programs built in weeks, not workouts."
            description="Every program is a complete block with a weekly theme, written sessions, and coaching cues."
          />
          <ButtonLink href="/programs" variant="outline" className="self-start md:self-auto">
            All Programs
            <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </ButtonLink>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_1fr] lg:gap-6">
          <Reveal>
            <article className="group relative isolate flex h-full min-h-[440px] flex-col justify-end overflow-hidden border hairline sm:min-h-[520px]">
              <Image
                src={lead.coverImage}
                alt={lead.imageAlt}
                fill
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="-z-20 object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
              />
              <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/60 to-transparent" />
              <div className="p-6 sm:p-9">
                <p className="inline-flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.14em] text-bone uppercase">
                  <LevelMeter level={lead.level} />
                  {lead.level} · {lead.category}
                </p>
                <h3 className="display mt-3 text-5xl text-bone sm:text-6xl">
                  <Link href={"/programs/" + lead.slug} className="after:absolute after:inset-0">
                    {lead.title}
                  </Link>
                </h3>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-bone/75 sm:text-base">{lead.shortDescription}</p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-bone/15 pt-5">
                  <p className="text-xs font-medium text-ember">
                    {formatDurationLabel(lead.durationWeeks, lead.sessionsPerWeek)} · {lead.sessionLengthMinutes} min
                  </p>
                  <span aria-hidden className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-bone uppercase">
                    View Program
                    <ArrowUpRight className="size-4 text-ember transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </article>
          </Reveal>

          <ul className="grid gap-5 lg:gap-6">
            {rest.map((program, index) => (
              <li key={program.id}>
                <Reveal delay={0.08 * (index + 1)} className="h-full">
                  <article className="group relative grid h-full grid-cols-[104px_1fr] border hairline bg-coal transition-colors duration-300 hover:border-bone/30 sm:grid-cols-[180px_1fr]">
                    <div className="relative overflow-hidden bg-graphite">
                      <Image
                        src={program.coverImage}
                        alt={program.imageAlt}
                        fill
                        sizes="180px"
                        className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.05]"
                      />
                    </div>
                    <div className="flex min-w-0 flex-col justify-center p-4 sm:p-6">
                      <p className="inline-flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.14em] text-smoke uppercase">
                        <LevelMeter level={program.level} />
                        {program.level}
                      </p>
                      <h3 className="display mt-2 text-2xl text-bone sm:text-3xl">
                        <Link href={"/programs/" + program.slug} className="after:absolute after:inset-0">
                          {program.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-fog">{program.shortDescription}</p>
                      <p className="mt-3 text-xs font-medium text-ember">
                        {formatDurationLabel(program.durationWeeks, program.sessionsPerWeek)}
                      </p>
                    </div>
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
