"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { BarChart, ShareBars } from "@/components/console/charts";
import { DataTable } from "@/components/console/data-table";
import { ConsoleHeader, FilterChips, Panel, StatCard } from "@/components/console/primitives";
import { TwoLine } from "@/components/console/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, inputClass } from "@/components/ui/field";
import {
  formatShortDate,
  type MemberProgressDto,
  type WorkoutLogDto,
} from "@/core/models/member-api";
import { memberApi } from "@/lib/member-api";
import { getApiErrorMessage } from "@/lib/web-api";

const METRICS = ["sessions", "minutes"] as const;
const CATEGORIES = ["Strength", "Cardio", "Mobility", "HIIT", "Sports", "Recovery", "Other"] as const;

export function WorkoutChartsClient() {
  const [progress, setProgress] = useState<MemberProgressDto | null>(null);
  const [workouts, setWorkouts] = useState<WorkoutLogDto[]>([]);
  const [metric, setMetric] = useState<(typeof METRICS)[number]>("sessions");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Strength");
  const [durationMinutes, setDurationMinutes] = useState(40);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [formMsg, setFormMsg] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [pr, wk] = await Promise.all([
        memberApi.getProgress(6),
        memberApi.listWorkouts(30),
      ]);
      setProgress(pr);
      setWorkouts(wk.workouts);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load workout progress."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([memberApi.getProgress(6), memberApi.listWorkouts(30)])
      .then(([pr, wk]) => {
        if (!active) return;
        setProgress(pr);
        setWorkouts(wk.workouts);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load workout progress."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const submitWorkout = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormMsg(null);
    setError(null);
    if (title.trim().length < 2) {
      setFormMsg("Please enter a workout title.");
      return;
    }
    setSaving(true);
    try {
      await memberApi.createWorkout({
        title: title.trim(),
        category,
        performedAt: new Date().toISOString(),
        durationMinutes: Math.max(1, Math.min(1440, durationMinutes)),
        notes: notes.trim() || null,
      });
      setTitle("");
      setNotes("");
      setFormMsg("Workout logged to your history.");
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to log workout."));
    } finally {
      setSaving(false);
    }
  };

  const removeWorkout = async (id: string) => {
    setError(null);
    try {
      await memberApi.deleteWorkout(id);
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to remove workout."));
    }
  };

  const trend = progress?.weeklyTrend ?? [];
  const totalSessions = (progress?.manual.totalWorkouts ?? 0) + (progress?.programSessions.totalCompleted ?? 0);
  const totalMinutes = (progress?.manual.totalDurationMinutes ?? 0) + (progress?.programSessions.totalDurationMinutes ?? 0);
  const avgMinutes = totalSessions > 0 ? Math.round(totalMinutes / totalSessions) : 0;
  const weeklyGoal = progress?.consistency.weeklyGoalSessions ?? 3;

  const categoryCounts = new Map<string, number>();
  for (const w of workouts) {
    categoryCounts.set(w.category, (categoryCounts.get(w.category) ?? 0) + 1);
  }
  const categoryBars = Array.from(categoryCounts.entries()).map(([label, value]) => ({
    label,
    value,
    percentage: workouts.length > 0 ? Math.round((value / workouts.length) * 100) : 0,
  }));

  return (
    <div className="space-y-8">
      <ConsoleHeader
        title="Workout charts"
        description="Your recorded manual workouts, program sessions, and weekly goal adherence."
      />

      {error ? (
        <p role="alert" className="border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total sessions" value={totalSessions} note="Manual + program sessions" />
        <StatCard label="Total minutes" value={totalMinutes} note="Combined duration" />
        <StatCard label="Average session" value={`${avgMinutes} min`} note="Minutes per session" />
        <StatCard
          label="Goal adherence"
          value={`${progress?.consistency.goalAdherencePercent ?? 0}%`}
          note={`${progress?.consistency.activeWeeksInWindow ?? 0}/${progress?.windowWeeks ?? 6} weeks active`}
        />
      </div>

      <Panel title="Log a workout" description="Record a completed training session">
        <form onSubmit={submitWorkout} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field id="wk-title" label="Workout title">
            <Input
              id="wk-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Upper body strength"
              maxLength={140}
            />
          </Field>
          <Field id="wk-category" label="Category">
            <select
              id="wk-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as (typeof CATEGORIES)[number])}
              className={inputClass}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
          <Field id="wk-duration" label="Duration (minutes)">
            <Input
              id="wk-duration"
              type="number"
              min={1}
              max={1440}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) || 30)}
            />
          </Field>
          <Field id="wk-notes" label="Notes (optional)">
            <Input
              id="wk-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Felt strong on main sets"
              maxLength={300}
            />
          </Field>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4">
            <Button type="submit" disabled={saving}>
              <Plus aria-hidden className="size-4" />
              {saving ? "Logging…" : "Save workout"}
            </Button>
            {formMsg ? <span className="text-sm text-fog">{formMsg}</span> : null}
          </div>
        </form>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title={metric === "sessions" ? "Workouts per week" : "Minutes trained per week"}
          description={metric === "sessions" ? "Dashed line marks your weekly goal" : "Total logged training duration"}
          action={<FilterChips options={METRICS} value={metric} onChange={setMetric} label="Chart metric" />}
        >
          {loading && trend.length === 0 ? (
            <div className="h-56 animate-pulse bg-graphite" />
          ) : trend.length === 0 ? (
            <p className="py-12 text-center text-sm text-fog">Log workouts above to populate weekly trends.</p>
          ) : (
            <BarChart
              className="pt-6"
              unit={metric === "sessions" ? "workouts" : "minutes trained"}
              data={trend.map((week) => ({
                label: new Date(week.weekStart).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
                value: metric === "sessions" ? week.totalWorkouts : week.durationMinutes,
                ...(metric === "sessions" ? { target: weeklyGoal } : {}),
              }))}
            />
          )}
        </Panel>

        <Panel title="Training mix" description="Breakdown across logged categories">
          {categoryBars.length === 0 ? (
            <p className="py-12 text-center text-sm text-fog">No workout categories recorded yet.</p>
          ) : (
            <ShareBars data={categoryBars} />
          )}
        </Panel>
      </div>

      <Panel title="Workout history" description={`${workouts.length} recorded sessions`} flush>
        <DataTable
          caption="Workout log"
          empty="No workouts recorded yet."
          rows={workouts}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "title",
              header: "Session",
              primary: true,
              cell: (row) => (
                <TwoLine
                  title={row.title}
                  subtitle={row.program ? row.program.programTitle : row.category}
                />
              ),
            },
            { key: "date", header: "Date", cell: (row) => formatShortDate(row.performedAt) },
            { key: "duration", header: "Duration", cell: (row) => `${row.durationMinutes} min` },
            {
              key: "source",
              header: "Source",
              cell: (row) => (
                <Badge tone={row.source === "program_session" ? "positive" : "ember"}>
                  {row.source === "program_session" ? "Program" : "Manual"}
                </Badge>
              ),
            },
            {
              key: "actions",
              header: "Action",
              align: "right",
              cell: (row) =>
                row.editable ? (
                  <Button size="sm" variant="ghost" onClick={() => void removeWorkout(row.id)}>
                    <Trash2 aria-hidden className="size-3.5" />
                    Delete
                  </Button>
                ) : (
                  <span className="text-xs text-smoke">Verified</span>
                ),
            },
          ]}
        />
      </Panel>
    </div>
  );
}
