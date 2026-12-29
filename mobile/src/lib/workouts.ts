import { DEMO_USER, DEMO_WEEKLY_METRICS, DEMO_WORKOUT_LOGS } from "@core/data/dashboard-demo";
import type { UserProfile } from "@core/models/user";
import type { WeeklyWorkoutMetric, WorkoutLogEntry } from "@core/models/workout-log";

export interface LoggedWorkout {
  id: string;
  /** Local calendar day, as YYYY-MM-DD. */
  loggedOn: string;
  sessionTitle: string;
  programTitle: string;
  durationMinutes: number;
}

export interface DemoSettings {
  fitnessLevel: UserProfile["fitnessLevel"];
  environment: UserProfile["preferredEnvironment"];
  weeklyGoal: number;
  showSampleHistory: boolean;
}

export interface HistoryEntry extends WorkoutLogEntry {
  /** True for workouts logged on this phone, false for built-in samples. */
  own: boolean;
}

export const FITNESS_LEVELS: DemoSettings["fitnessLevel"][] = ["Beginner", "Intermediate", "Advanced"];
export const ENVIRONMENTS: DemoSettings["environment"][] = ["Gym", "Home", "Hybrid"];
export const GOAL_RANGE = { min: 1, max: 7 };
export const DURATION_RANGE = { min: 5, max: 240, step: 5 };

export const DEFAULT_SETTINGS: DemoSettings = {
  fitnessLevel: DEMO_USER.fitnessLevel,
  environment: DEMO_USER.preferredEnvironment,
  weeklyGoal: DEMO_USER.weeklyGoalSessions,
  showSampleHistory: true,
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Local date key for today, or for a number of days ago. */
export function dateKey(daysAgo = 0): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDay(key: string): string {
  if (key === dateKey()) return "Today";
  if (key === dateKey(1)) return "Yesterday";
  const date = parseKey(key);
  return `${DAYS[date.getDay()]} ${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** Weeks start on Monday. Rounding absorbs daylight-saving shifts. */
function weeksAgo(key: string): number {
  const monday = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7)).getTime();
  return Math.round((monday(parseKey(dateKey())) - monday(parseKey(key))) / WEEK_MS);
}

/** Six weekly totals ending with the current week: optional samples plus workouts logged on this phone. */
export function buildWeeks(workouts: LoggedWorkout[], settings: DemoSettings): WeeklyWorkoutMetric[] {
  const last = DEMO_WEEKLY_METRICS.length - 1;
  const weeks = DEMO_WEEKLY_METRICS.map((week, index) => ({
    ...week,
    sessionsCompleted: settings.showSampleHistory ? week.sessionsCompleted : 0,
    minutesTrained: settings.showSampleHistory ? week.minutesTrained : 0,
    targetSessions: index === last || !settings.showSampleHistory ? settings.weeklyGoal : week.targetSessions,
  }));
  for (const workout of workouts) {
    const week = weeks[last - weeksAgo(workout.loggedOn)];
    if (!week) continue;
    week.sessionsCompleted += 1;
    week.minutesTrained += workout.durationMinutes;
  }
  return weeks;
}

/** Newest logged workouts first, followed by the sample entries. */
export function buildHistory(workouts: LoggedWorkout[], settings: DemoSettings): HistoryEntry[] {
  // Workouts are stored newest first and the sort is stable, so same-day entries keep that order.
  const own = [...workouts]
    .sort((a, b) => b.loggedOn.localeCompare(a.loggedOn))
    .map((workout) => ({
      id: workout.id,
      dateLabel: formatDay(workout.loggedOn),
      sessionTitle: workout.sessionTitle,
      programTitle: workout.programTitle,
      durationMinutes: workout.durationMinutes,
      completionStatus: "Completed" as const,
      own: true,
    }));
  const samples = settings.showSampleHistory ? DEMO_WORKOUT_LOGS.map((entry) => ({ ...entry, own: false })) : [];
  return [...own, ...samples];
}

export interface DemoMember {
  fullName: string;
  email: string;
}

export interface DemoState {
  workouts: LoggedWorkout[];
  settings: DemoSettings;
  /** Name and email typed into the demo. Null shows the sample member. Passwords are never kept. */
  member: DemoMember | null;
  signedIn: boolean;
}

export const INITIAL_STATE: DemoState = { workouts: [], settings: DEFAULT_SETTINGS, member: null, signedIn: false };

function parseMember(value: unknown): DemoMember | null {
  if (typeof value !== "object" || value === null) return null;
  const { fullName, email } = value as Record<string, unknown>;
  return typeof fullName === "string" && typeof email === "string" ? { fullName, email } : null;
}

function isWorkout(value: unknown): value is LoggedWorkout {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.loggedOn === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.loggedOn) &&
    typeof item.sessionTitle === "string" &&
    typeof item.programTitle === "string" &&
    typeof item.durationMinutes === "number"
  );
}

/** Reads saved state defensively, falling back to defaults for anything missing or invalid. */
export function parseState(raw: string | null): DemoState {
  let saved: { workouts?: unknown; settings?: Partial<DemoSettings>; member?: unknown; signedIn?: unknown } | null = null;
  try {
    saved = raw ? JSON.parse(raw) : null;
  } catch {
    // Unreadable data is treated as no data.
  }
  const settings = saved?.settings ?? {};
  const goal = settings.weeklyGoal;
  const member = parseMember(saved?.member);
  return {
    member,
    signedIn: member !== null && saved?.signedIn === true,
    workouts: Array.isArray(saved?.workouts) ? saved.workouts.filter(isWorkout) : [],
    settings: {
      fitnessLevel: FITNESS_LEVELS.find((level) => level === settings.fitnessLevel) ?? DEFAULT_SETTINGS.fitnessLevel,
      environment: ENVIRONMENTS.find((item) => item === settings.environment) ?? DEFAULT_SETTINGS.environment,
      weeklyGoal:
        typeof goal === "number" && goal >= GOAL_RANGE.min && goal <= GOAL_RANGE.max ? goal : DEFAULT_SETTINGS.weeklyGoal,
      showSampleHistory:
        typeof settings.showSampleHistory === "boolean" ? settings.showSampleHistory : DEFAULT_SETTINGS.showSampleHistory,
    },
  };
}
