"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarCheck, Clock, Dumbbell, Timer } from "lucide-react";
import { BarChart } from "@/components/console/charts";
import { Panel, ProgressBar, StatCard } from "@/components/console/primitives";
import { SubscriptionStatusBadge } from "@/components/console/status";
import { GreetingName } from "@/components/dashboard/greeting";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  formatShortDate,
  mapBackendSubscriptionStatus,
  programCoverBySlug,
  type MemberOverviewDto,
  type MemberProgressDto,
  type WorkoutLogDto,
} from "@/core/models/member-api";
import { memberApi } from "@/lib/member-api";
import { getApiErrorMessage } from "@/lib/web-api";

function computeTrialDaysLeft(trialEndsAt: string | null): string {
  if (!trialEndsAt) return "—";
  const diff = Date.parse(trialEndsAt) - Date.now();
  if (Number.isNaN(diff) || diff <= 0) return "0";
  return String(Math.ceil(diff / (24 * 60 * 60 * 1000)));
}

export function DashboardOverviewClient() {
  const [overview, setOverview] = useState<MemberOverviewDto | null>(null);
  const [progress, setProgress] = useState<MemberProgressDto | null>(null);
  const [workouts, setWorkouts] = useState<WorkoutLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, pr, wk] = await Promise.all([
        memberApi.getOverview(),
        memberApi.getProgress(6).catch(() => null),
        memberApi.listWorkouts(5).catch(() => ({ workouts: [] })),
      ]);
      setOverview(ov);
      setProgress(pr);
      setWorkouts(wk.workouts);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load your dashboard overview."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      memberApi.getOverview(),
      memberApi.getProgress(6).catch(() => null),
      memberApi.listWorkouts(5).catch(() => ({ workouts: [] })),
    ])
      .then(([ov, pr, wk]) => {
        if (!active) return;
        setOverview(ov);
        setProgress(pr);
        setWorkouts(wk.workouts);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load your dashboard overview."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const trend = progress?.weeklyTrend ?? [];
  const latestWeek = trend[trend.length - 1];
  const weeklyGoal = progress?.consistency.weeklyGoalSessions ?? overview?.profile.weeklyGoalSessions ?? 3;
  const totalMinutesWindow = trend.reduce((sum, item) => sum + item.durationMinutes, 0);
  const enrollments = overview?.programsSummary.activeEnrollments ?? [];
  const subStatus = mapBackendSubscriptionStatus(overview?.membershipSummary.subscriptionStatus);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-5 border-b hairline pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-ember">Dashboard overview</p>
          <h1 className="display mt-3 text-4xl text-bone sm:text-6xl">
            Welcome back, <GreetingName />.
          </h1>
        </div>
        <ButtonLink href="/dashboard/programs">
          My programs
          <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
        </ButtonLink>
      </div>

      {error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-4 border border-red-400/40 bg-red-950/30 px-5 py-4 text-sm text-red-200">
          <span>{error}</span>
          <Button size="sm" variant="outline" onClick={() => void load()}>
            Retry
          </Button>
        </div>
      ) : null}

      {loading && !overview ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[0, 1, 2, 3].map((slot) => (
            <div key={slot} className="h-32 animate-pulse border hairline bg-coal" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <StatCard
            label="Workouts this week"
            value={`${latestWeek?.totalWorkouts ?? 0}/${weeklyGoal}`}
            note="Against your weekly goal"
            icon={CalendarCheck}
          />
          <StatCard
            label="Minutes, 6 weeks"
            value={totalMinutesWindow}
            note="Total training time logged"
            icon={Clock}
          />
          <StatCard
            label="Active programs"
            value={overview?.programsSummary.activeCount ?? 0}
            note={`Up to ${overview?.programsSummary.maxActiveAllowed ?? 3} concurrent`}
            icon={Dumbbell}
          />
          <StatCard
            label="Membership"
            value={
              overview?.membershipSummary.state === "trialing"
                ? `${computeTrialDaysLeft(overview.membershipSummary.trialEndsAt)}d trial`
                : overview?.membershipSummary.state === "active_paid"
                  ? "Active"
                  : overview?.verification.verificationRequired
                    ? "Unverified"
                    : "Free"
            }
            note={
              overview?.membershipSummary.trialEndsAt
                ? `Trial ends ${formatShortDate(overview.membershipSummary.trialEndsAt)}`
                : "Current account access"
            }
            icon={Timer}
          />
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel
          title="My programs"
          description="Your active training enrollments"
          action={
            <Link href="/dashboard/programs" className="text-xs font-semibold tracking-[0.08em] text-fog uppercase hover:text-bone">
              Manage
            </Link>
          }
          flush
        >
          {enrollments.length === 0 ? (
            <div className="px-5 py-10 text-sm text-fog sm:px-6">
              You have not enrolled in a training program yet.{" "}
              <Link href="/dashboard/programs" className="text-bone underline decoration-ember underline-offset-4">
                Explore available programs
              </Link>
              .
            </div>
          ) : (
            <ul>
              {enrollments.map((program) => (
                <li
                  key={program.id}
                  className="grid grid-cols-[72px_1fr] gap-4 border-b hairline p-5 last:border-b-0 sm:grid-cols-[112px_1fr] sm:gap-5 sm:p-6"
                >
                  <div className="relative aspect-square overflow-hidden bg-graphite">
                    <Image
                      src={programCoverBySlug(program.programSlug, program.programEnvironment)}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="eyebrow text-smoke">
                      {program.programLevel} · Week {program.currentWeek}
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-bone">{program.programTitle}</h3>
                    <p className="mt-1 truncate text-sm text-fog">
                      {program.completedCount} of {program.totalSessions} sessions completed
                    </p>
                    <div className="mt-4 flex items-center gap-3">
                      <ProgressBar value={program.completionPercent} label={program.programTitle + " progress"} />
                      <span className="shrink-0 text-xs text-fog tabular-nums">{program.completionPercent}%</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Weekly sessions"
          description="Dashed line marks your weekly goal"
          action={
            <Link href="/dashboard/charts" className="text-xs font-semibold tracking-[0.08em] text-fog uppercase hover:text-bone">
              Charts
            </Link>
          }
        >
          {trend.length === 0 ? (
            <p className="py-10 text-center text-sm text-fog">No workout activity logged yet.</p>
          ) : (
            <BarChart
              unit="workouts logged"
              className="pt-6"
              data={trend.map((week) => ({
                label: new Date(week.weekStart).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
                value: week.totalWorkouts,
                target: weeklyGoal,
              }))}
            />
          )}
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Recent workouts"
          description="Manual entries and completed program sessions"
          action={
            <Link href="/dashboard/charts" className="text-xs font-semibold tracking-[0.08em] text-fog uppercase hover:text-bone">
              Log workout
            </Link>
          }
          flush
        >
          {workouts.length === 0 ? (
            <p className="px-5 py-10 text-sm text-fog sm:px-6">
              No workouts logged yet. Add your first session in{" "}
              <Link href="/dashboard/charts" className="text-bone underline decoration-ember underline-offset-4">
                Workout Charts
              </Link>
              .
            </p>
          ) : (
            <ul>
              {workouts.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-4 border-b hairline px-5 py-4 last:border-b-0 sm:px-6">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-bone">{entry.title}</p>
                    <p className="mt-0.5 text-xs text-smoke">
                      {entry.category} · {formatShortDate(entry.performedAt)} · {entry.durationMinutes} min
                    </p>
                  </div>
                  <Badge tone={entry.source === "program_session" ? "positive" : "ember"}>
                    {entry.source === "program_session" ? "Program" : "Manual"}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Subscription status"
          action={<SubscriptionStatusBadge status={subStatus} />}
        >
          <p className="display text-4xl text-bone uppercase">
            {overview?.membershipSummary.state.replace(/_/g, " ") ?? "Free"}
          </p>
          <dl className="mt-5 space-y-2.5 border-t hairline pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-fog">Protected nutrition</dt>
              <dd className="text-bone">
                {overview?.nutritionSummary.canAccessProtectedContent ? "Unlocked" : "Locked"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fog">Trial available</dt>
              <dd className="text-bone">{overview?.membershipSummary.trialUsed ? "Used" : "Eligible (7 days)"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fog">Billing gateway</dt>
              <dd className="text-bone">
                {overview?.membershipSummary.billingAvailable ? "Configured" : "Not configured"}
              </dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href="/dashboard/subscription" variant="outline" size="sm">
              Manage subscription
            </ButtonLink>
            <ButtonLink href="/dashboard/payments" variant="ghost" size="sm">
              Payment history
            </ButtonLink>
          </div>
        </Panel>
      </div>
    </div>
  );
}
