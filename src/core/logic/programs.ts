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

/** Categories that only name a difficulty. The difficulty filter covers them. */
const LEVEL_BY_CATEGORY: Partial<Record<ProgramCategory, DifficultyLevel>> = {
  "Beginner Fitness": "Beginner",
  "Intermediate Fitness": "Intermediate",
  "Advanced Fitness": "Advanced",
};

/** Categories offered in the program library's category filter. */
export const WORKOUT_CATEGORIES: ProgramCategory[] = PROGRAM_CATEGORIES.filter((item) => !LEVEL_BY_CATEGORY[item]);

/** Shorter filter labels; values stay the canonical category names. */
export const CATEGORY_LABELS: Partial<Record<ProgramCategory, string>> = {
  "Strength Training": "Strength",
  "Mobility & Flexibility": "Mobility",
};

/** Reads filters from a link. A difficulty-named category becomes that difficulty. */
export function readProgramFilters(
  category?: string | null,
  level?: string | null
): { category: ProgramCategory | "All"; level: DifficultyLevel | "All" } {
  const linked = PROGRAM_CATEGORIES.find((item) => item === category);
  const linkedLevel = linked && LEVEL_BY_CATEGORY[linked];
  return {
    category: linked && !linkedLevel ? linked : "All",
    level: DIFFICULTY_LEVELS.find((item) => item === level) ?? linkedLevel ?? "All",
  };
}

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
