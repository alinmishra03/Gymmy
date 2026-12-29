import { useLocalSearchParams } from "expo-router";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { WORKOUT_PROGRAMS } from "@core/data/programs";
import { CATEGORY_LABELS, DIFFICULTY_LEVELS, filterPrograms, readProgramFilters, WORKOUT_CATEGORIES } from "@core/logic/programs";
import type { DifficultyLevel, ProgramCategory } from "@core/models/program";
import { ProgramCard } from "@/components/cards";
import { SearchField } from "@/components/forms";
import { FinalCta, PageHero } from "@/components/marketing";
import { Screen } from "@/components/screen";
import { Select } from "@/components/select";
import { AppText } from "@/components/typography";
import { Button, CardGrid, EmptyState } from "@/components/ui";
import { colors } from "@/theme";

type Category = ProgramCategory | "All";
type Level = DifficultyLevel | "All";

const CATEGORIES: Category[] = ["All", ...WORKOUT_CATEGORIES];
const LEVELS: Level[] = ["All", ...DIFFICULTY_LEVELS];

export default function ProgramsScreen() {
  const { category, level, at } = useLocalSearchParams<{ category?: string; level?: string; at?: string }>();
  const start = readProgramFilters(category, level);
  // A new link into the library starts over with that link's filters.
  return (
    <ProgramExplorer
      key={`${at}-${category}-${level}`}
      startCategory={start.category}
      startLevel={start.level}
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
      <View style={styles.filters}>
        <SearchField label="Search programs" placeholder="Strength, home, mobility…" value={query} onChange={setQuery} />
        <View style={styles.selects}>
          <View style={styles.level}>
            <Select
              label="Difficulty"
              options={LEVELS}
              labels={{ All: "All levels" }}
              value={level}
              active={level !== "All"}
              onChange={setLevel}
            />
          </View>
          <View style={styles.category}>
            <Select
              label="Category"
              options={CATEGORIES}
              labels={{ ...CATEGORY_LABELS, All: "All categories" }}
              value={category}
              active={category !== "All"}
              onChange={setCategory}
            />
          </View>
        </View>
        <View style={styles.summary}>
          <AppText accessibilityLiveRegion="polite" style={styles.count}>
            Showing {results.length} of {WORKOUT_PROGRAMS.length} programs
          </AppText>
          {filtered ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear filters"
              hitSlop={8}
              onPress={reset}
              style={({ pressed }) => [styles.clear, pressed && { opacity: 0.6 }]}
            >
              <X size={16} color={colors.ember} />
              <AppText variant="title">Clear filters</AppText>
            </Pressable>
          ) : null}
        </View>
      </View>

      {results.length > 0 ? (
        <CardGrid items={results} keyOf={(program) => program.id} render={(program) => <ProgramCard program={program} />} />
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

const styles = StyleSheet.create({
  filters: { gap: 14 },
  selects: { flexDirection: "row", gap: 12 },
  level: { flex: 5, minWidth: 0 },
  category: { flex: 6, minWidth: 0 },
  summary: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  count: { flexShrink: 1 },
  clear: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 6 },
});
