import type { Metadata } from "next";
import { CategoryIndex } from "@/components/home/category-index";
import { FaqSection } from "@/components/home/faq-section";
import { FeaturedPrograms } from "@/components/home/featured-programs";
import { FinalCta } from "@/components/home/final-cta";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { Levels } from "@/components/home/levels";
import { NutritionPreview } from "@/components/home/nutrition-preview";
import { PlansSection } from "@/components/home/plans-section";
import { WhyGymmy } from "@/components/home/why-gymmy";
import { TRIAL_DURATION_DAYS } from "@/core/config/pricing";
import { NUTRITION_GUIDES } from "@/core/data/nutrition";
import { WORKOUT_PROGRAMS } from "@/core/data/programs";
import { PROGRAM_CATEGORIES, filterPrograms } from "@/core/logic/programs";

export const metadata: Metadata = {
  title: { absolute: "Gymmy — Your Fitness Journey Starts Here" },
  description:
    "Personalised workout programs, balanced nutrition guides and structured fitness plans, all in one place.",
  alternates: { canonical: "/" },
};

const FEATURED_SLUGS = [
  "progressive-strength-builder",
  "minimalist-home-sculpt",
  "mobility-and-joint-care",
  "advanced-athletic-performance",
];

export default function HomePage() {
  const featured = FEATURED_SLUGS.map((slug) => WORKOUT_PROGRAMS.find((program) => program.slug === slug)).filter(
    (program) => program !== undefined
  );

  const categories = PROGRAM_CATEGORIES.map((name) => ({
    name,
    count: filterPrograms(WORKOUT_PROGRAMS, { category: name }).length,
    href: "/programs?category=" + encodeURIComponent(name),
  }));

  const facts = [
    { value: String(WORKOUT_PROGRAMS.length), label: "Structured workout programs" },
    { value: String(NUTRITION_GUIDES.length), label: "Balanced nutrition guides" },
    { value: TRIAL_DURATION_DAYS + " days", label: "Free trial on every plan" },
  ];

  return (
    <>
      <Hero facts={facts} />
      <FeaturedPrograms programs={featured} />
      <CategoryIndex categories={categories} />
      <Levels />
      <NutritionPreview guides={NUTRITION_GUIDES.slice(0, 4)} />
      <HowItWorks />
      <WhyGymmy />
      <PlansSection />
      <FaqSection />
      <FinalCta />
    </>
  );
}
