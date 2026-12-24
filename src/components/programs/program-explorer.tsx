"use client";

import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Search, SearchX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DIFFICULTY_LEVELS,
  PROGRAM_CATEGORIES,
  filterPrograms,
} from "@/core/logic/programs";
import { DifficultyLevel, ProgramCategory, WorkoutProgram } from "@/core/models/program";
import { cn } from "@/lib/cn";
import { ProgramCard } from "./program-card";

/** Shorter labels for the filter chips; values stay the canonical category names. */
const CATEGORY_LABELS: Record<ProgramCategory, string> = {
  "Beginner Fitness": "Beginner",
  "Intermediate Fitness": "Intermediate",
  "Advanced Fitness": "Advanced",
  "Strength Training": "Strength Training",
  "General Fitness": "General Fitness",
  "Home Workouts": "Home Workouts",
  "Gym Workouts": "Gym Workouts",
  "Mobility & Flexibility": "Mobility and Flexibility",
};

function chipClass(active: boolean) {
  return cn(
    "inline-flex h-9 shrink-0 items-center rounded-[3px] border px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-200",
    active ? "border-ember bg-ember text-ink" : "border-line text-fog hover:border-bone/40 hover:text-bone"
  );
}

export function ProgramExplorer({ programs }: { programs: WorkoutProgram[] }) {
  const params = useSearchParams();

  const rawCategory = params.get("category");
  const rawLevel = params.get("level");
  const query = params.get("q") ?? "";
  const category: ProgramCategory | "All" =
    PROGRAM_CATEGORIES.find((item) => item === rawCategory) ?? "All";
  const level: DifficultyLevel | "All" = DIFFICULTY_LEVELS.find((item) => item === rawLevel) ?? "All";

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    const search = next.toString();
    window.history.replaceState(null, "", search ? "?" + search : window.location.pathname);
  };

  const reset = () => update({ category: null, level: null, q: null });

  const results = filterPrograms(programs, { category, level, query });
  const filtered = category !== "All" || level !== "All" || query.trim().length > 0;

  return (
    <div>
      <div className="grid gap-6 border-b hairline pb-8 lg:grid-cols-[minmax(0,22rem)_1fr] lg:items-end lg:gap-10">
        <div>
          <label htmlFor="program-search" className="eyebrow text-smoke">
            Search programs
          </label>
          <div className="relative mt-3">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-smoke" />
            <input
              id="program-search"
              type="search"
              value={query}
              onChange={(event) => update({ q: event.target.value || null })}
              placeholder="Strength, home, mobility…"
              autoComplete="off"
              className="h-12 w-full rounded-[3px] border border-line bg-coal pr-10 pl-10 text-sm text-bone placeholder:text-smoke focus:border-ember focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => update({ q: null })}
                className="absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 items-center justify-center text-smoke hover:text-bone"
              >
                <X aria-hidden className="size-4" />
              </button>
            ) : null}
          </div>
        </div>

        <div role="group" aria-labelledby="difficulty-label" className="min-w-0">
          <p id="difficulty-label" className="eyebrow text-smoke">Difficulty</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(["All", ...DIFFICULTY_LEVELS] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={level === item}
                onClick={() => update({ level: item === "All" ? null : item })}
                className={chipClass(level === item)}
              >
                {item === "All" ? "All levels" : item}
              </button>
            ))}
          </div>
        </div>

        <div role="group" aria-labelledby="category-label" className="min-w-0 lg:col-span-2">
          <p id="category-label" className="eyebrow text-smoke">Category</p>
          <div className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              aria-pressed={category === "All"}
              onClick={() => update({ category: null })}
              className={chipClass(category === "All")}
            >
              All categories
            </button>
            {PROGRAM_CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={category === item}
                onClick={() => update({ category: item })}
                className={chipClass(category === item)}
              >
                {CATEGORY_LABELS[item]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex min-h-14 items-center justify-between gap-4 py-4">
        <p role="status" aria-live="polite" className="text-sm text-fog">
          Showing <span className="font-semibold text-bone">{results.length}</span> of {programs.length} programs
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-bone uppercase hover:text-ember"
          >
            <X aria-hidden className="size-3.5" />
            Clear filters
          </button>
        ) : null}
      </div>

      {results.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
          {results.map((program, index) => (
            <motion.li
              key={program.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.04, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProgramCard program={program} headingLevel="h2" />
            </motion.li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center border hairline bg-coal px-6 py-16 text-center sm:py-24">
          <SearchX aria-hidden className="size-8 text-ember" />
          <h2 className="display mt-5 text-4xl text-bone">No programs match</h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-fog">
            Nothing fits that combination yet. Try a different search term or widen the filters.
          </p>
          <Button onClick={reset} variant="outline" className="mt-7">
            Reset filters
          </Button>
        </div>
      )}
    </div>
  );
}
