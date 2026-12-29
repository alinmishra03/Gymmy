"use client";

import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Search, SearchX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import {
  CATEGORY_LABELS,
  DIFFICULTY_LEVELS,
  WORKOUT_CATEGORIES,
  filterPrograms,
  readProgramFilters,
} from "@/core/logic/programs";
import { WorkoutProgram } from "@/core/models/program";
import { ProgramCard } from "./program-card";

export function ProgramExplorer({ programs }: { programs: WorkoutProgram[] }) {
  const params = useSearchParams();

  const query = params.get("q") ?? "";
  const { category, level } = readProgramFilters(params.get("category"), params.get("level"));

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    const search = next.toString();
    window.history.replaceState(null, "", search ? "?" + search : window.location.pathname);
  };

  // Both values are written together, so a link's difficulty-named category never lingers in the URL.
  const setFilters = (next: { category: string; level: string }) =>
    update({
      category: next.category === "All" ? null : next.category,
      level: next.level === "All" ? null : next.level,
    });

  const reset = () => update({ category: null, level: null, q: null });

  const results = filterPrograms(programs, { category, level, query });
  const filtered = category !== "All" || level !== "All" || query.trim().length > 0;

  return (
    <div>
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-x-3 gap-y-4 border-b hairline pb-6 md:grid-cols-[minmax(0,1fr)_11rem_13rem] md:gap-x-4">
        <div className="col-span-2 min-w-0 md:col-span-1">
          <label htmlFor="program-search" className="eyebrow block text-smoke">
            Search programs
          </label>
          <div className="relative mt-2">
            <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-smoke" />
            <input
              id="program-search"
              type="search"
              value={query}
              onChange={(event) => update({ q: event.target.value || null })}
              placeholder="Strength, home, mobility…"
              autoComplete="off"
              className="h-12 w-full rounded-[3px] border border-line bg-coal pr-10 pl-10 text-base text-bone placeholder:text-smoke focus:border-ember focus:outline-none sm:text-sm [&::-webkit-search-cancel-button]:hidden"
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

        <FilterSelect
          id="program-level"
          label="Difficulty"
          allLabel="All levels"
          value={level}
          options={DIFFICULTY_LEVELS.map((item) => ({ value: item, label: item }))}
          onChange={(next) => setFilters({ category, level: next })}
        />
        <FilterSelect
          id="program-category"
          label="Category"
          allLabel="All categories"
          value={category}
          options={WORKOUT_CATEGORIES.map((item) => ({ value: item, label: CATEGORY_LABELS[item] ?? item }))}
          onChange={(next) => setFilters({ category: next, level })}
        />
      </div>

      <div className="flex min-h-14 items-center justify-between gap-4 py-1.5">
        <p role="status" aria-live="polite" className="text-sm text-fog">
          Showing <span className="font-semibold text-bone">{results.length}</span> of {programs.length} programs
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-bone uppercase hover:text-ember"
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
