"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { BookOpen, Clock, Lock } from "lucide-react";
import { ConsoleHeader, Panel } from "@/components/console/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/ui/filter-select";
import { NUTRITION_CATEGORIES } from "@/core/logic/nutrition";
import {
  nutritionCoverByCategory,
  type MemberNutritionSummaryDto,
  type NutritionGuideDetailDto,
} from "@/core/models/member-api";
import { memberApi } from "@/lib/member-api";
import { getApiErrorMessage } from "@/lib/web-api";

export function GuideLibrary() {
  const [category, setCategory] = useState<string>("All");
  const [guides, setGuides] = useState<MemberNutritionSummaryDto[]>([]);
  const [selectedGuide, setSelectedGuide] = useState<NutritionGuideDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    memberApi
      .listNutritionGuides(category)
      .then((res) => {
        if (active) {
          setGuides(res.guides);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load nutrition guides."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category]);

  const openGuide = async (slug: string) => {
    setError(null);
    try {
      const res = await memberApi.getNutritionGuideBySlug(slug);
      setSelectedGuide(res.guide);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to open this nutrition guide."));
    }
  };

  return (
    <div className="space-y-8">
      <ConsoleHeader
        title="Nutrition guides"
        description="Balanced meal ideas and nutrition education matched to your verification and membership status. Educational guidance only — not medical advice."
      />

      {error ? (
        <p role="alert" className="border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <div className="sm:max-w-64">
        <FilterSelect
          id="guide-type"
          label="Guide type"
          allLabel="All guides"
          value={category}
          options={NUTRITION_CATEGORIES.map((item) => ({ value: item, label: item }))}
          onChange={(next) => {
            setLoading(true);
            setCategory(next);
          }}
        />
      </div>

      {selectedGuide ? (
        <Panel
          title={selectedGuide.title}
          description={`${selectedGuide.category} · ${selectedGuide.readTimeMinutes} min read`}
          action={
            <Button size="sm" variant="ghost" onClick={() => setSelectedGuide(null)}>
              Close guide
            </Button>
          }
        >
          {selectedGuide.contentLocked ? (
            <div className="flex items-start gap-3 text-sm text-fog">
              <Lock aria-hidden className="mt-0.5 size-4 shrink-0 text-ember" />
              <p>{selectedGuide.lockReason ?? "This nutrition guide requires email verification or an active trial/membership."}</p>
            </div>
          ) : (
            <div className="space-y-6 text-sm leading-relaxed text-fog">
              <p>{selectedGuide.summary}</p>
              {selectedGuide.keyTakeaways && selectedGuide.keyTakeaways.length > 0 ? (
                <div>
                  <h3 className="eyebrow text-bone">Key takeaways</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5">
                    {selectedGuide.keyTakeaways.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {selectedGuide.guidancePoints && selectedGuide.guidancePoints.length > 0 ? (
                <div>
                  <h3 className="eyebrow text-bone">Practical guidance</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5">
                    {selectedGuide.guidancePoints.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {selectedGuide.exampleMeals && selectedGuide.exampleMeals.length > 0 ? (
                <div>
                  <h3 className="eyebrow text-bone">Example meals</h3>
                  <ul className="mt-2 space-y-2">
                    {selectedGuide.exampleMeals.map((meal) => (
                      <li key={`${meal.mealTime}-${meal.title}`} className="border hairline bg-graphite p-3">
                        <p className="font-medium text-bone">
                          {meal.mealTime}: {meal.title}
                        </p>
                        <p className="mt-1 text-xs text-fog">{meal.description}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <p className="border-t hairline pt-4 text-xs text-smoke">{selectedGuide.disclaimer}</p>
            </div>
          )}
        </Panel>
      ) : null}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 animate-pulse border hairline bg-coal" />
          ))}
        </div>
      ) : guides.length === 0 ? (
        <div className="border hairline bg-coal p-6 text-sm text-fog">
          No published nutrition guides found in the backend library yet.
        </div>
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
          {guides.map((guide) => (
            <li key={guide.id} className="flex flex-col border hairline bg-coal">
              <div className="relative aspect-[16/9] overflow-hidden bg-graphite">
                <Image
                  src={nutritionCoverByCategory(guide.category)}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 30vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone="ember">{guide.category}</Badge>
                  <Badge tone={guide.hasFullAccess ? "positive" : "muted"}>
                    {guide.hasFullAccess ? "Unlocked" : "Locked"}
                  </Badge>
                </div>
                <h2 className="display mt-3 text-2xl text-bone">{guide.title}</h2>
                <p className="mt-2 flex-1 text-sm text-fog">{guide.summary}</p>
                <p className="mt-4 flex items-center gap-1.5 text-xs text-smoke">
                  <Clock aria-hidden className="size-3.5" />
                  {guide.readTimeMinutes} min read
                </p>
                {guide.lockReason ? (
                  <p className="mt-2 text-xs text-amber-200/90">{guide.lockReason}</p>
                ) : null}
                <Button
                  size="sm"
                  variant={guide.hasFullAccess ? "primary" : "outline"}
                  className="mt-4"
                  onClick={() => void openGuide(guide.slug)}
                >
                  <BookOpen aria-hidden className="size-3.5" />
                  {guide.hasFullAccess ? "Read guide" : "View preview"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
