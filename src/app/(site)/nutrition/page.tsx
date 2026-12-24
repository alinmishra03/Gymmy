import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Ban } from "lucide-react";
import { GuideCard } from "@/components/nutrition/guide-card";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { NUTRITION_GUIDES } from "@/core/data/nutrition";
import { NutritionCategory } from "@/core/models/nutrition";

export const metadata: Metadata = {
  title: "Nutrition Guides",
  description:
    "Balanced meal ideas, vegetarian and non-vegetarian guides, healthy eating habits, hydration guidance, and general nutrition education.",
  alternates: { canonical: "/nutrition" },
};

const MEAL_CATEGORIES: NutritionCategory[] = ["Balanced Meal Guides", "Vegetarian Ideas", "Non-Vegetarian Ideas"];
const EDUCATION_CATEGORIES: NutritionCategory[] = ["Nutrition Education", "Healthy Habits"];

const NOT_HERE = [
  "Crash diets or detoxes",
  "Calorie or weight targets",
  "Cutting out food groups",
  "Good-food and bad-food labels",
];

export default function NutritionPage() {
  const mealGuides = NUTRITION_GUIDES.filter((guide) => MEAL_CATEGORIES.includes(guide.category));
  const educationGuides = NUTRITION_GUIDES.filter((guide) => EDUCATION_CATEGORIES.includes(guide.category));
  const hydration = NUTRITION_GUIDES.find((guide) => guide.category === "Hydration Guidance");

  return (
    <>
      <PageHero
        eyebrow="Nutrition guides"
        title="Balanced food for active days."
        description="Practical meal ideas and plain-language education to support your training. Flexible by design — no strict rules, no extremes."
        image={{
          src: "/images/nutrition-veg.jpg",
          alt: "Bowl of lentils, chickpeas, roasted sweet potato, and spinach on a slate surface",
        }}
      />

      <section aria-labelledby="meal-ideas" className="section-y">
        <div className="shell">
          <SectionHeading
            id="meal-ideas"
            eyebrow="Balanced meal ideas"
            title="Meals worth repeating."
            description="Start with the balanced plate, then pick the ideas that suit how you eat."
          />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {mealGuides.map((guide, index) => (
              <li key={guide.id}>
                <Reveal delay={0.08 * index} className="h-full">
                  <GuideCard guide={guide} />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {hydration ? (
        <section aria-labelledby="hydration" className="border-y hairline bg-coal">
          <div className="grid lg:grid-cols-2">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[560px]">
              <Image
                src={hydration.image}
                alt={hydration.imageAlt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div className="flex flex-col justify-center px-5 py-14 sm:px-8 lg:px-16 lg:py-20">
              <SectionHeading id="hydration" eyebrow="Hydration guidance" title="Drink steadily, not perfectly." description={hydration.summary} />
              <ul className="mt-8 space-y-3 border-t hairline pt-8">
                {hydration.keyTakeaways.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-relaxed text-fog">
                    <span aria-hidden className="mt-2 size-1 shrink-0 bg-ember" />
                    {item}
                  </li>
                ))}
              </ul>
              <ButtonLink href={"/nutrition/" + hydration.slug} variant="outline" className="mt-8 self-start">
                Read the hydration guide
                <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
              </ButtonLink>
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="education" className="section-y">
        <div className="shell">
          <SectionHeading
            id="education"
            eyebrow="Nutrition education and healthy habits"
            title="Understand it. Then keep it simple."
          />
          <ul className="mt-12 border-t hairline">
            {educationGuides.map((guide) => (
              <li key={guide.id} className="border-b hairline">
                <Reveal>
                  <article className="group relative grid gap-6 py-8 lg:grid-cols-[1fr_1.2fr_auto] lg:items-start lg:gap-12 lg:py-10">
                    <div>
                      <p className="eyebrow text-ember">{guide.category}</p>
                      <h3 className="display mt-3 text-3xl text-bone sm:text-4xl">
                        <Link href={"/nutrition/" + guide.slug} className="after:absolute after:inset-0">
                          {guide.title}
                        </Link>
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-fog">{guide.summary}</p>
                    </div>
                    <ul className="space-y-2.5">
                      {guide.keyTakeaways.map((item) => (
                        <li key={item} className="flex gap-3 text-sm leading-relaxed text-fog">
                          <span aria-hidden className="mt-2 size-1 shrink-0 bg-ember" />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <ArrowUpRight aria-hidden className="hidden size-6 text-smoke transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ember lg:block" />
                  </article>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="approach" className="border-t hairline bg-coal py-14 lg:py-20">
        <div className="shell grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 id="approach" className="display text-4xl text-bone sm:text-5xl">What you will not find here</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-fog">
              Gymmy nutrition content is general education for healthy, active people. It is not medical advice. If you
              have a health condition or specific dietary needs, speak with a registered dietitian or your doctor.
            </p>
          </div>
          <ul className="grid gap-px self-start border hairline bg-line xs:grid-cols-2">
            {NOT_HERE.map((item) => (
              <li key={item} className="flex items-center gap-3 bg-coal p-5 text-sm text-bone">
                <Ban aria-hidden className="size-4 shrink-0 text-ember" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
