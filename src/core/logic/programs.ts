import {
  DifficultyLevel,
  ProgramCategory,
  WorkoutProgram,
} from "../models/program";

export const PROGRAM_CATEGORIES: ProgramCategory[] = [
  "Beginner Fitness",
  "Intermediate Fitness",
  "Advanced Fitness",
  "Strength Training",
  "General Fitness",
  "Home Workouts",
  "Gym Workouts",
  "Mobility & Flexibility",
];

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  "Beginner",
  "Intermediate",
  "Advanced",
];

export interface ProgramFilterOptions {
  category?: ProgramCategory | "All";
  level?: DifficultyLevel | "All";
  query?: string;
}

export function filterPrograms(
  programs: WorkoutProgram[],
  options: ProgramFilterOptions
): WorkoutProgram[] {
  const category = options.category ?? "All";
  const level = options.level ?? "All";
  const normalizedQuery = (options.query ?? "").trim().toLowerCase();

  return programs.filter((program) => {
    const matchesCategory =
      category === "All" ||
      program.category === category ||
      program.tags.some((t) => t.toLowerCase() === category.toLowerCase());

    const matchesLevel = level === "All" || program.level === level;

    const matchesQuery =
      normalizedQuery.length === 0 ||
      program.title.toLowerCase().includes(normalizedQuery) ||
      program.shortDescription.toLowerCase().includes(normalizedQuery) ||
      program.category.toLowerCase().includes(normalizedQuery) ||
      program.environment.toLowerCase().includes(normalizedQuery) ||
      program.tags.some((tag) => tag.toLowerCase().includes(normalizedQuery));

    return matchesCategory && matchesLevel && matchesQuery;
  });
}

export function formatDurationLabel(weeks: number, sessionsPerWeek: number): string {
  return `${weeks} Weeks · ${sessionsPerWeek}x / week`;
}
