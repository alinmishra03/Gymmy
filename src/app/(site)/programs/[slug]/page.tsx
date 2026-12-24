import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowRight, Check, ShieldAlert } from "lucide-react";
import { LevelMeter } from "@/components/programs/level-meter";
import { ProgramCard } from "@/components/programs/program-card";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { TRIAL_DURATION_DAYS } from "@/core/config/pricing";
import { WORKOUT_PROGRAMS } from "@/core/data/programs";

export function generateStaticParams() {
  return WORKOUT_PROGRAMS.map((program) => ({ slug: program.slug }));
}

function findProgram(slug: string) {
  return WORKOUT_PROGRAMS.find((program) => program.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/programs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const program = findProgram(slug);
  if (!program) return { title: "Program not found" };
  return {
    title: program.title,
    description: program.shortDescription,
    alternates: { canonical: "/programs/" + program.slug },
    openGraph: { title: program.title, description: program.shortDescription, images: [program.coverImage] },
  };
}

export default function ProgramDetailPage({ params }: PageProps<"/programs/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <ProgramDetail params={params} />
    </Suspense>
  );
}

async function ProgramDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = findProgram(slug);
  if (!program) notFound();

  const related = WORKOUT_PROGRAMS.filter(
    (item) => item.id !== program.id && (item.level === program.level || item.category === program.category)
  ).slice(0, 3);

  const stats = [
    { label: "Duration", value: program.durationWeeks + " weeks" },
    { label: "Frequency", value: program.sessionsPerWeek + " × week" },
    { label: "Session", value: program.sessionLengthMinutes + " min" },
    { label: "Where", value: program.environment },
  ];

  return (
    <article>
      <header className="relative isolate overflow-hidden border-b hairline">
        <Image
          src={program.coverImage}
          alt={program.imageAlt}
          fill
          preload
          sizes="100vw"
          className="-z-20 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-ink/60" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/70 to-ink/30" />
        <div className="shell pt-28 pb-10 sm:pt-36 sm:pb-14">
          <Link
            href="/programs"
            className="group inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-fog uppercase hover:text-bone"
          >
            <ArrowLeft aria-hidden className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
            All programs
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <Badge tone="ember">
              <LevelMeter level={program.level} className="mr-2" />
              {program.level}
            </Badge>
            <Badge>{program.category}</Badge>
            <Badge tone={program.accessTier === "trial-included" ? "positive" : "neutral"}>
              {program.accessTier === "trial-included" ? "Included in trial" : "Subscription"}
            </Badge>
          </div>
          <h1 className="display mt-5 max-w-4xl text-5xl text-bone sm:text-7xl lg:text-8xl">{program.title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-bone/80 sm:text-lg">{program.shortDescription}</p>

          <dl className="mt-10 grid grid-cols-2 border-t border-l border-bone/15 sm:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="border-r border-b border-bone/15 p-4 sm:p-5">
                <dt className="eyebrow text-fog">{stat.label}</dt>
                <dd className="mt-2 font-display text-2xl leading-none font-bold text-bone uppercase sm:text-3xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="shell grid gap-14 py-14 lg:grid-cols-[1fr_22rem] lg:gap-16 lg:py-20">
        <div className="min-w-0 space-y-16">
          <section aria-labelledby="overview">
            <h2 id="overview" className="display text-4xl text-bone sm:text-5xl">Overview</h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-fog sm:text-lg">{program.overview}</p>
            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              <div>
                <h3 className="eyebrow text-ember">Who it is for</h3>
                <ul className="mt-4 space-y-3">
                  {program.whoItIsFor.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-fog">
                      <span aria-hidden className="mt-2 size-1 shrink-0 bg-ember" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="eyebrow text-ember">Highlights</h3>
                <ul className="mt-4 space-y-3">
                  {program.highlights.map((item) => (
                    <li key={item} className="flex gap-3 text-sm leading-relaxed text-fog">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-ember" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          <section aria-labelledby="weekly-structure">
            <h2 id="weekly-structure" className="display text-4xl text-bone sm:text-5xl">Weekly structure</h2>
            <ol className="mt-8 border-t hairline">
              {program.weeklyStructure.map((week) => (
                <li key={week.weekNumber + week.theme} className="grid grid-cols-[4.5rem_1fr] gap-4 border-b hairline py-5 sm:grid-cols-[7rem_14rem_1fr] sm:gap-6">
                  <p className="font-display text-2xl leading-none font-bold text-ember uppercase">
                    Wk {String(week.weekNumber).padStart(2, "0")}
                  </p>
                  <p className="text-base font-semibold text-bone">{week.theme}</p>
                  <p className="col-start-2 text-sm leading-relaxed text-fog sm:col-start-3">{week.description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="sample-session">
            <h2 id="sample-session" className="display text-4xl text-bone sm:text-5xl">Sample session</h2>
            <div className="mt-8 space-y-8">
              {program.sampleSessions.map((session) => (
                <div key={session.title} className="border hairline bg-coal">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b hairline p-5 sm:p-6">
                    <div>
                      <p className="eyebrow text-ember">{session.dayLabel}</p>
                      <h3 className="mt-2 text-xl font-semibold text-bone">{session.title}</h3>
                      <p className="mt-1 text-sm text-fog">{session.focus}</p>
                    </div>
                    <Badge>{session.durationMinutes} min</Badge>
                  </div>
                  <ol>
                    {session.exercises.map((exercise, index) => (
                      <li key={exercise.name} className="grid gap-3 border-b hairline p-5 last:border-b-0 sm:grid-cols-[2rem_1fr_auto] sm:gap-5 sm:p-6">
                        <span className="font-mono text-xs text-smoke">{String(index + 1).padStart(2, "0")}</span>
                        <div className="min-w-0">
                          <p className="text-base font-medium text-bone">{exercise.name}</p>
                          <p className="mt-1.5 text-sm leading-relaxed text-fog">{exercise.coachingCue}</p>
                        </div>
                        <dl className="flex gap-6 sm:justify-end">
                          {[
                            ["Sets", exercise.sets],
                            ["Reps", exercise.reps],
                            ["Rest", exercise.rest],
                          ].map(([label, value]) => (
                            <div key={label} className="sm:min-w-14 sm:text-right">
                              <dt className="font-mono text-[10px] tracking-[0.14em] text-smoke uppercase">{label}</dt>
                              <dd className="mt-1 text-sm font-semibold text-bone">{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="border border-ember bg-graphite p-6">
            <p className="eyebrow text-ember">{TRIAL_DURATION_DAYS}-day free trial</p>
            <p className="display mt-3 text-3xl text-bone">Start this program</p>
            <p className="mt-3 text-sm leading-relaxed text-fog">
              {program.accessTier === "trial-included"
                ? "This program is available during the free trial on every plan."
                : "This program is part of a Gymmy subscription. Every plan begins with a free trial."}
            </p>
            <ButtonLink href="/checkout" className="mt-6 w-full">
              Start Free Trial
              <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
            </ButtonLink>
            <ButtonLink href="/pricing" variant="ghost" size="sm" className="mt-2 w-full">
              Compare plans
            </ButtonLink>
          </div>

          <div className="border hairline bg-coal p-6">
            <h2 className="eyebrow text-smoke">Equipment</h2>
            <ul className="mt-4 space-y-2.5">
              {program.equipment.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-fog">
                  <span aria-hidden className="mt-2 size-1 shrink-0 bg-ember" />
                  {item}
                </li>
              ))}
            </ul>
            <h2 className="eyebrow mt-7 text-smoke">Focus</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {program.tags.map((tag) => (
                <li key={tag}>
                  <Badge tone="muted">{tag}</Badge>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex gap-3 border hairline bg-coal p-6">
            <ShieldAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-caution" />
            <div>
              <h2 className="text-sm font-semibold text-bone">Safety note</h2>
              <p className="mt-2 text-sm leading-relaxed text-fog">{program.safetyNote}</p>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="related" className="border-t hairline bg-coal py-14 lg:py-20">
          <div className="shell">
            <h2 id="related" className="display text-4xl text-bone sm:text-5xl">Related programs</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
              {related.map((item) => (
                <li key={item.id}>
                  <ProgramCard program={item} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  );
}
