import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarCheck, Clock, Dumbbell, Timer } from "lucide-react";
import { BarChart } from "@/components/console/charts";
import { Panel, ProgressBar, StatCard } from "@/components/console/primitives";
import { SubscriptionStatusBadge } from "@/components/console/status";
import { GreetingName } from "@/components/dashboard/greeting";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import {
  DEMO_ENROLLED_PROGRAMS,
  DEMO_SUBSCRIPTION,
  DEMO_WEEKLY_METRICS,
  DEMO_WORKOUT_LOGS,
} from "@/core/data/dashboard-demo";

export const metadata: Metadata = { title: "Overview" };

const LOG_TONES = { Completed: "positive", Planned: "ember", "Rest Day": "muted" } as const;

export default function DashboardOverviewPage() {
  const latest = DEMO_WEEKLY_METRICS[DEMO_WEEKLY_METRICS.length - 1];
  const totalSessions = DEMO_WEEKLY_METRICS.reduce((sum, week) => sum + week.sessionsCompleted, 0);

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
          Continue training
          <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
        </ButtonLink>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Sessions this week" value={latest.sessionsCompleted + "/" + latest.targetSessions} note="Completed against your weekly goal" icon={CalendarCheck} />
        <StatCard label="Minutes this week" value={latest.minutesTrained} note="Total training time logged" icon={Clock} />
        <StatCard label="Sessions, 6 weeks" value={totalSessions} note="Across all active programs" icon={Dumbbell} />
        <StatCard label="Trial days left" value={DEMO_SUBSCRIPTION.trialDaysRemaining ?? "—"} note={DEMO_SUBSCRIPTION.planName} icon={Timer} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel
          title="My programs"
          description="Pick up your next session"
          action={
            <Link href="/dashboard/programs" className="text-xs font-semibold tracking-[0.08em] text-fog uppercase hover:text-bone">
              View all
            </Link>
          }
          flush
        >
          <ul>
            {DEMO_ENROLLED_PROGRAMS.map((program) => {
              const percent = (program.completedSessions / program.totalSessions) * 100;
              return (
                <li key={program.programSlug} className="grid grid-cols-[72px_1fr] gap-4 border-b hairline p-5 last:border-b-0 sm:grid-cols-[112px_1fr] sm:gap-5 sm:p-6">
                  <div className="relative aspect-square overflow-hidden bg-graphite">
                    <Image src={program.coverImage} alt="" fill sizes="112px" className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="eyebrow text-smoke">
                      {program.level} · Week {program.currentWeek} of {program.totalWeeks}
                    </p>
                    <h3 className="mt-1.5 text-base font-semibold text-bone">{program.programTitle}</h3>
                    <p className="mt-1 truncate text-sm text-fog">Next: {program.nextSessionLabel}</p>
                    <div className="mt-4 flex items-center gap-3">
                      <ProgressBar value={percent} label={program.programTitle + " progress"} />
                      <span className="shrink-0 text-xs text-fog tabular-nums">
                        {program.completedSessions}/{program.totalSessions}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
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
          <BarChart
            unit="sessions completed"
            className="pt-6"
            data={DEMO_WEEKLY_METRICS.map((week) => ({
              label: week.label,
              value: week.sessionsCompleted,
              target: week.targetSessions,
            }))}
          />
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="This week" description="Recent and upcoming sessions" flush>
          <ul>
            {DEMO_WORKOUT_LOGS.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b hairline px-5 py-4 last:border-b-0 sm:px-6">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-bone">{log.sessionTitle}</p>
                  <p className="mt-0.5 truncate text-xs text-smoke">
                    {log.dateLabel} · {log.programTitle} · {log.durationMinutes} min
                  </p>
                </div>
                <Badge tone={LOG_TONES[log.completionStatus]}>{log.completionStatus}</Badge>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Subscription" action={<SubscriptionStatusBadge status={DEMO_SUBSCRIPTION.status} />}>
          <p className="display text-3xl text-bone">{DEMO_SUBSCRIPTION.planName}</p>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-fog">Trial remaining</dt>
              <dd className="text-bone">{DEMO_SUBSCRIPTION.trialDaysRemaining} days</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="shrink-0 text-fog">Renewal</dt>
              <dd className="text-right text-bone">{DEMO_SUBSCRIPTION.renewalDateLabel}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-fog">Price</dt>
              <dd className="text-right text-bone">{DEMO_SUBSCRIPTION.billingPlaceholder}</dd>
            </div>
          </dl>
          <ButtonLink href="/dashboard/subscription" variant="outline" size="sm" className="mt-6">
            Manage subscription
          </ButtonLink>
        </Panel>
      </div>
    </div>
  );
}
