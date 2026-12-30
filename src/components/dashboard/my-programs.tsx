"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Check, Pause, Play, Plus, X } from "lucide-react";
import { ConsoleHeader, Panel, ProgressBar } from "@/components/console/primitives";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  programCoverBySlug,
  type ProgramEnrollmentDto,
  type ProgramSummaryDto,
} from "@/core/models/member-api";
import { memberApi } from "@/lib/member-api";
import { useSession } from "@/lib/use-session";
import { getApiErrorMessage } from "@/lib/web-api";

export function MyPrograms() {
  const session = useSession();
  const [enrollments, setEnrollments] = useState<ProgramEnrollmentDto[]>([]);
  const [catalogue, setCatalogue] = useState<ProgramSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [enrRes, catRes] = await Promise.all([
        memberApi.listEnrollments(),
        memberApi.listPrograms({ limit: 20 }),
      ]);
      setEnrollments(enrRes.enrollments);
      setCatalogue(catRes.programs);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load your workout programs."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([memberApi.listEnrollments(), memberApi.listPrograms({ limit: 20 })])
      .then(([enrRes, catRes]) => {
        if (!active) return;
        setEnrollments(enrRes.enrollments);
        setCatalogue(catRes.programs);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load your workout programs."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateStatus = async (enrollmentId: string, status: "active" | "paused" | "cancelled") => {
    setBusyId(enrollmentId);
    setError(null);
    setFeedback(null);
    try {
      await memberApi.updateEnrollmentStatus(enrollmentId, status);
      setFeedback(`Program status updated to ${status}.`);
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to update enrollment status."));
    } finally {
      setBusyId(null);
    }
  };

  const completeNextSession = async (enrollment: ProgramEnrollmentDto) => {
    setBusyId(enrollment.id);
    setError(null);
    setFeedback(null);
    try {
      const detail = await memberApi.getProgramBySlug(enrollment.programSlug);
      const nextSession = detail.program.sessions[enrollment.completedCount] ?? detail.program.sessions[0];
      if (!nextSession) {
        setError("No sessions found on this program.");
        return;
      }
      await memberApi.completeProgramSession({
        enrollmentId: enrollment.id,
        sessionKey: nextSession.sessionKey,
        durationMinutes: nextSession.estimatedMinutes || 30,
      });
      setFeedback(`Completed session "${nextSession.title}" and logged it to your workout history.`);
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to mark session complete."));
    } finally {
      setBusyId(null);
    }
  };

  const enroll = async (program: ProgramSummaryDto) => {
    setBusyId(program.id);
    setError(null);
    setFeedback(null);
    try {
      await memberApi.enrollInProgram(program.id);
      setFeedback(`Enrolled in "${program.title}".`);
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to enroll in this program."));
    } finally {
      setBusyId(null);
    }
  };

  const enrolledSlugs = new Set(enrollments.filter((e) => e.status !== "cancelled").map((e) => e.programSlug));
  const availableToJoin = catalogue.filter((item) => !enrolledSlugs.has(item.slug));

  return (
    <div className="space-y-10">
      <ConsoleHeader
        title="My programs"
        description="Your backend-persisted workout programs, session completions, and status controls."
        actions={
          <ButtonLink href="/programs" variant="outline" size="sm">
            Public catalog
          </ButtonLink>
        }
      />

      {error ? (
        <p role="alert" className="border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      {feedback ? (
        <p role="status" className="border border-ember/40 bg-ember/[0.08] px-4 py-3 text-sm text-bone">
          {feedback}
        </p>
      ) : null}

      {loading ? (
        <div className="grid gap-6 xl:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className="h-72 animate-pulse border hairline bg-coal" />
          ))}
        </div>
      ) : enrollments.length === 0 ? (
        <Panel title="No active enrollments" description="Join a published program below once your email is verified.">
          <p className="text-sm text-fog">
            {session.restrictedSession
              ? "Verify your email address first to unlock program enrollment."
              : "You have no active program enrollments yet."}
          </p>
        </Panel>
      ) : (
        <ul className="grid gap-6 xl:grid-cols-2">
          {enrollments.map((program) => {
            const busy = busyId === program.id;
            const finished = program.status === "completed" || program.completedCount >= program.totalSessions;
            return (
              <li key={program.id} className="flex flex-col border hairline bg-coal">
                <div className="relative aspect-[16/7] overflow-hidden bg-graphite">
                  <Image
                    src={programCoverBySlug(program.programSlug, program.programEnvironment)}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 40vw, 100vw"
                    className="object-cover"
                  />
                  <div aria-hidden className="absolute inset-0 bg-linear-to-t from-coal to-transparent" />
                  <div className="absolute inset-x-5 bottom-4 flex items-center justify-between gap-3 sm:inset-x-6">
                    <p className="eyebrow text-bone">
                      {program.programLevel} · Week {program.currentWeek}
                    </p>
                    <Badge tone={program.status === "active" ? "positive" : program.status === "paused" ? "caution" : "muted"}>
                      {program.status}
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h2 className="display text-3xl text-bone">{program.programTitle}</h2>
                  <p className="mt-1 text-xs text-smoke">
                    {program.programCategory} · {program.programEnvironment}
                  </p>
                  <div className="mt-5">
                    <div className="mb-2 flex justify-between text-xs text-fog tabular-nums">
                      <span>
                        {program.completedCount} of {program.totalSessions} sessions
                      </span>
                      <span>{program.completionPercent}%</span>
                    </div>
                    <ProgressBar value={program.completionPercent} label={program.programTitle + " progress"} />
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {program.status === "active" ? (
                      <>
                        <Button size="sm" disabled={busy || finished} onClick={() => void completeNextSession(program)}>
                          <Check aria-hidden className="size-3.5" />
                          {finished ? "Completed" : "Mark next session done"}
                        </Button>
                        <Button size="sm" variant="outline" disabled={busy} onClick={() => void updateStatus(program.id, "paused")}>
                          <Pause aria-hidden className="size-3.5" />
                          Pause
                        </Button>
                      </>
                    ) : null}
                    {program.status === "paused" ? (
                      <Button size="sm" disabled={busy} onClick={() => void updateStatus(program.id, "active")}>
                        <Play aria-hidden className="size-3.5" />
                        Resume
                      </Button>
                    ) : null}
                    {program.status === "active" || program.status === "paused" ? (
                      <Button size="sm" variant="ghost" disabled={busy} onClick={() => void updateStatus(program.id, "cancelled")}>
                        <X aria-hidden className="size-3.5" />
                        Cancel
                      </Button>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <section aria-labelledby="published-catalogue" className="space-y-6">
        <div>
          <h2 id="published-catalogue" className="display text-3xl text-bone">
            Available backend catalog
          </h2>
          <p className="mt-1 text-sm text-fog">
            Published workout programs managed by Gymmy administrators.
          </p>
        </div>
        {availableToJoin.length === 0 ? (
          <div className="border hairline bg-coal p-6 text-sm text-fog">
            No additional published programs are currently available in the backend catalog.
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {availableToJoin.map((program) => (
              <li key={program.id} className="flex flex-col border hairline bg-coal p-5">
                <p className="eyebrow text-ember">
                  {program.level} · {program.environment}
                </p>
                <h3 className="display mt-2 text-2xl text-bone">{program.title}</h3>
                <p className="mt-2 flex-1 text-sm text-fog">{program.summary}</p>
                <p className="mt-4 text-xs text-smoke">
                  {program.durationWeeks} weeks · {program.sessionsPerWeek}x/week · {program.accessTier.replace(/_/g, " ")}
                </p>
                <Button
                  size="sm"
                  className="mt-4"
                  disabled={busyId === program.id || Boolean(session.restrictedSession)}
                  onClick={() => void enroll(program)}
                >
                  <Plus aria-hidden className="size-3.5" />
                  {busyId === program.id ? "Enrolling…" : session.restrictedSession ? "Verify email to enroll" : "Enroll in program"}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
