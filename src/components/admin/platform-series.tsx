"use client";

import { useState } from "react";
import { BarChart } from "@/components/console/charts";
import { FilterChips, Panel } from "@/components/console/primitives";
import { AdminPlatformSeriesPoint } from "@/core/models/admin";

const METRICS = ["active users", "trial starts"] as const;

export function PlatformSeriesPanel({ series }: { series: AdminPlatformSeriesPoint[] }) {
  const [metric, setMetric] = useState<(typeof METRICS)[number]>("active users");
  const data = series.map((point) => ({
    label: point.period,
    value: metric === "active users" ? point.activeDemoUsers : point.trialStarts,
  }));

  return (
    <Panel
      title={metric === "active users" ? "Active users per week" : "Trial starts per week"}
      description="Illustrative sample series — not real platform activity"
      action={<FilterChips options={METRICS} value={metric} onChange={setMetric} label="Chart metric" />}
    >
      <BarChart data={data} unit={metric} className="pt-6" />
    </Panel>
  );
}
