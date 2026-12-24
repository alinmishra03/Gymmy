export interface WeeklyWorkoutMetric {
  label: string;
  sessionsCompleted: number;
  minutesTrained: number;
  targetSessions: number;
}

export interface CategoryBreakdownItem {
  category: string;
  sessions: number;
  percentage: number;
}

export interface EnrolledProgramProgress {
  programSlug: string;
  programTitle: string;
  level: string;
  coverImage: string;
  currentWeek: number;
  totalWeeks: number;
  completedSessions: number;
  totalSessions: number;
  nextSessionLabel: string;
}

export interface WorkoutLogEntry {
  id: string;
  dateLabel: string;
  sessionTitle: string;
  programTitle: string;
  durationMinutes: number;
  completionStatus: "Completed" | "Planned" | "Rest Day";
}
