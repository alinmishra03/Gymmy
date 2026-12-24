import type { Metadata } from "next";
import { ShareBars } from "@/components/console/charts";
import { DataTable } from "@/components/console/data-table";
import { ConsoleHeader, Panel, StatCard } from "@/components/console/primitives";
import { TwoLine } from "@/components/console/status";
import { WeeklyChartPanel } from "@/components/dashboard/workout-charts";
import { Badge } from "@/components/ui/badge";
import {
  DEMO_CATEGORY_BREAKDOWN,
  DEMO_WEEKLY_METRICS,
  DEMO_WORKOUT_LOGS,
} from "@/core/data/dashboard-demo";

export const metadata: Metadata = { title: "Workout Charts" };

const LOG_TONES = { Completed: "positive", Planned: "ember", "Rest Day": "muted" } as const;

export default function DashboardChartsPage() {
  const sessions = DEMO_WEEKLY_METRICS.reduce((sum, week) => sum + week.sessionsCompleted, 0);
  const minutes = DEMO_WEEKLY_METRICS.reduce((sum, week) => sum + week.minutesTrained, 0);
  const weeksOnTarget = DEMO_WEEKLY_METRICS.filter((week) => week.sessionsCompleted >= week.targetSessions).length;

  return (
    <div className="space-y-8">
      <ConsoleHeader title="Workout charts" description="Your training consistency over the last six weeks." />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total sessions" value={sessions} note="Last 6 weeks" />
        <StatCard label="Total minutes" value={minutes} note="Last 6 weeks" />
        <StatCard label="Average session" value={Math.round(minutes / sessions) + " min"} note="Minutes per session" />
        <StatCard label="Weeks on goal" value={weeksOnTarget + "/" + DEMO_WEEKLY_METRICS.length} note="Weekly goal reached" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <WeeklyChartPanel weeks={DEMO_WEEKLY_METRICS} />
        <Panel title="Training mix" description="Share of sessions by type">
          <ShareBars
            data={DEMO_CATEGORY_BREAKDOWN.map((item) => ({
              label: item.category,
              value: item.sessions,
              percentage: item.percentage,
            }))}
          />
        </Panel>
      </div>

      <Panel title="Workout log" description="This week" flush>
        <DataTable
          caption="Workout log"
          rows={DEMO_WORKOUT_LOGS}
          rowKey={(row) => row.id}
          columns={[
            { key: "session", header: "Session", primary: true, cell: (row) => <TwoLine title={row.sessionTitle} subtitle={row.programTitle} /> },
            { key: "date", header: "Date", cell: (row) => row.dateLabel },
            { key: "duration", header: "Duration", cell: (row) => row.durationMinutes + " min" },
            { key: "status", header: "Status", align: "right", cell: (row) => <Badge tone={LOG_TONES[row.completionStatus]}>{row.completionStatus}</Badge> },
          ]}
        />
      </Panel>
    </div>
  );
}
