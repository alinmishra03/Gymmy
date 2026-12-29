"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { ProgressBar } from "@/components/console/primitives";
import { Button, ButtonLink } from "@/components/ui/button";
import { EnrolledProgramProgress } from "@/core/models/workout-log";

export function MyPrograms({ programs }: { programs: EnrolledProgramProgress[] }) {
  const [extra, setExtra] = useState<Record<string, number>>({});

  return (
    <ul className="grid gap-6 xl:grid-cols-2">
      {programs.map((program) => {
        const added = extra[program.programSlug] ?? 0;
        const completed = Math.min(program.totalSessions, program.completedSessions + added);
        const percent = (completed / program.totalSessions) * 100;
        const finished = completed >= program.totalSessions;
        return (
          <li key={program.programSlug} className="flex flex-col border hairline bg-coal">
            <div className="relative aspect-[16/7] overflow-hidden bg-graphite">
              <Image src={program.coverImage} alt="" fill sizes="(min-width: 1280px) 40vw, 100vw" className="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-linear-to-t from-coal to-transparent" />
              <p className="eyebrow absolute bottom-4 left-5 text-bone sm:left-6">
                {program.level} · Week {program.currentWeek} of {program.totalWeeks}
              </p>
            </div>
            <div className="flex flex-1 flex-col p-5 sm:p-6">
              <h2 className="display text-3xl text-bone">{program.programTitle}</h2>
              <p className="mt-2 text-sm text-fog">Next session: {program.nextSessionLabel}</p>
              <div className="mt-5">
                <div className="mb-2 flex justify-between text-xs text-fog tabular-nums">
                  <span>
                    {completed} of {program.totalSessions} sessions
                  </span>
                  <span>{Math.round(percent)}%</span>
                </div>
                <ProgressBar value={percent} label={program.programTitle + " progress"} />
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  disabled={finished}
                  onClick={() => setExtra((current) => ({ ...current, [program.programSlug]: added + 1 }))}
                >
                  <Check aria-hidden className="size-3.5" />
                  Mark session done
                </Button>
                <ButtonLink href={"/programs/" + program.programSlug} variant="outline" size="sm">
                  Program details
                </ButtonLink>
                {added > 0 ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExtra((current) => ({ ...current, [program.programSlug]: 0 }))}
                  >
                    <RotateCcw aria-hidden className="size-3.5" />
                    Undo
                  </Button>
                ) : null}
              </div>
              <p className="mt-4 text-xs text-smoke">
                Progress changes here are a preview and reset when you leave the page.{" "}
                <Link href="/programs" className="text-fog underline underline-offset-4 hover:text-bone">
                  Browse more programs
                </Link>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
