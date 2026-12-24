"use client";

import { useState } from "react";
import { BarChart } from "@/components/console/charts";
import { FilterChips, Panel } from "@/components/console/primitives";
import { WeeklyWorkoutMetric } from "@/core/models/workout-log";

const METRICS = ["sessions", "minutes"] as const;

export function WeeklyChartPanel({ weeks }: { weeks: WeeklyWorkoutMetric[] }) {
  const [metric, setMetric] = useState<(typeof METRICS)[number]>("sessions");
  const data =
    metric === "sessions"
      ? weeks.map((week) => ({ label: week.label, value: week.sessionsCompleted, target: week.targetSessions }))
      : weeks.map((week) => ({ label: week.label, value: week.minutesTrained }));

  return (
    <Panel
      title={metric === "sessions" ? "Sessions completed per week" : "Minutes trained per week"}
      description={metric === "sessions" ? "Dashed line marks your weekly goal" : "Total logged training time"}
      action={<FilterChips options={METRICS} value={metric} onChange={setMetric} label="Chart metric" />}
    >
      <BarChart data={data} unit={metric === "sessions" ? "sessions completed" : "minutes trained"} className="pt-6" />
    </Panel>
  );
}
