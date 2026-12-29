import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { DIFFICULTY_LEVELS, filterPrograms, PROGRAM_CATEGORIES } from "@core/logic/programs";
import type { DifficultyLevel, ProgramCategory } from "@core/models/program";
import { ProgramCard } from "@/components/cards";
import { SearchField } from "@/components/forms";
import { FinalCta, PageHero } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { AppText } from "@/components/typography";
import { Button, CardGrid, Chips, EmptyState } from "@/components/ui";

type Category = ProgramCategory | "All";
type Level = DifficultyLevel | "All";

const CATEGORIES: Category[] = ["All", ...PROGRAM_CATEGORIES];
const LEVELS: Level[] = ["All", ...DIFFICULTY_LEVELS];

/** Shorter chip labels, as on the website. */
const CATEGORY_LABELS: Partial<Record<Category, string>> = {
  All: "All categories",
  "Beginner Fitness": "Beginner",
  "Intermediate Fitness": "Intermediate",
  "Advanced Fitness": "Advanced",
  "Mobility & Flexibility": "Mobility and Flexibility",
};

export default function ProgramsScreen() {
  const { category, level, at } = useLocalSearchParams<{ category?: string; level?: string; at?: string }>();
  // A new link into the library starts over with that link's filters.
  return (
    <ProgramExplorer
      key={`${at}-${category}-${level}`}
      startCategory={CATEGORIES.find((item) => item === category) ?? "All"}
      startLevel={LEVELS.find((item) => item === level) ?? "All"}
    />
  );
}

function ProgramExplorer({ startCategory, startLevel }: { startCategory: Category; startLevel: Level }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(startCategory);
  const [level, setLevel] = useState(startLevel);
  const results = filterPrograms(WORKOUT_PROGRAMS, { query, category, level });
  const filtered = category !== "All" || level !== "All" || query.trim().length > 0;

  const reset = () => {
    setQuery("");
    setCategory("All");
    setLevel("All");
  };

  return (
    <Screen
      hero={
        <PageHero
          image="/images/prog-gym.jpg"
          focus={70}
          eyebrow="Workout programs"
          title="Find your program."
          description="Complete training blocks for every level. Search by name or goal, then filter by category and difficulty."
        />
      }
    >
      <SearchField label="Search programs" placeholder="Strength, home, mobility…" value={query} onChange={setQuery} />
      <View style={styles.filter}>
        <AppText variant="eyebrow">Difficulty</AppText>
        <Chips scroll label="Difficulty" options={LEVELS} labels={{ All: "All levels" }} value={level} onChange={setLevel} />
      </View>
      <View style={styles.filter}>
        <AppText variant="eyebrow">Category</AppText>
        <Chips scroll label="Category" options={CATEGORIES} labels={CATEGORY_LABELS} value={category} onChange={setCategory} />
      </View>

      <AppText accessibilityLiveRegion="polite">
        Showing {results.length} of {WORKOUT_PROGRAMS.length} programs
      </AppText>
      {results.length > 0 ? (
        <>
          {filtered ? <Button variant="outline" label="Clear filters" onPress={reset} /> : null}
          <CardGrid items={results} keyOf={(program) => program.id} render={(program) => <ProgramCard program={program} />} />
        </>
      ) : (
        <EmptyState
          title="No programs match"
          message="Nothing fits that combination yet. Try a different search term or widen the filters."
        >
          <Button variant="outline" label="Reset filters" onPress={reset} />
        </EmptyState>
      )}
      <FinalCta />
    </Screen>
  );
}

const styles = StyleSheet.create({ filter: { gap: 10 } });
