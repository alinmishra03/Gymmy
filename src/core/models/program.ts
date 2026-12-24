export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export type ProgramCategory =
  | "Beginner Fitness"
  | "Intermediate Fitness"
  | "Advanced Fitness"
  | "Strength Training"
  | "General Fitness"
  | "Home Workouts"
  | "Gym Workouts"
  | "Mobility & Flexibility";

export type TrainingEnvironment = "Gym" | "Home" | "Gym or Home";

export interface ExerciseItem {
  name: string;
  sets: string;
  reps: string;
  rest: string;
  coachingCue: string;
}

export interface ProgramSession {
  dayLabel: string;
  title: string;
  focus: string;
  durationMinutes: number;
  exercises: ExerciseItem[];
}

export interface ProgramWeekOverview {
  weekNumber: number;
  theme: string;
  description: string;
}

export interface WorkoutProgram {
  id: string;
  slug: string;
  title: string;
  category: ProgramCategory;
  tags: string[];
  level: DifficultyLevel;
  durationWeeks: number;
  sessionsPerWeek: number;
  sessionLengthMinutes: number;
  environment: TrainingEnvironment;
  equipment: string[];
  coverImage: string;
  imageAlt: string;
  shortDescription: string;
  overview: string;
  whoItIsFor: string[];
  highlights: string[];
  weeklyStructure: ProgramWeekOverview[];
  sampleSessions: ProgramSession[];
  safetyNote: string;
  accessTier: "trial-included" | "subscription";
}
