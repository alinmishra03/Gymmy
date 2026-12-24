import type { Metadata } from "next";
import Image from "next/image";
import { FinalCta } from "@/components/home/final-cta";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { BRAND_PRINCIPLES } from "@/core/data/marketing";
import { NUTRITION_GUIDES } from "@/core/data/nutrition";
import { WORKOUT_PROGRAMS } from "@/core/data/programs";
import { PROGRAM_CATEGORIES } from "@/core/logic/programs";

export const metadata: Metadata = {
  title: "About",
  description:
    "Gymmy is a fitness and wellness platform built around structured training programs and balanced nutrition education.",
  alternates: { canonical: "/about" },
};

const ROADMAP = [
  {
    stage: "Now",
    title: "The website",
    body: "The full program library, nutrition guides, pricing, and previews of the member dashboard.",
  },
  {
    stage: "Next",
    title: "Accounts and subscriptions",
    body: "Live sign-in, free trials, and billing, with your progress saved to your account.",
  },
  {
    stage: "Later",
    title: "The mobile app",
    body: "The same programs and guides in your pocket, built on the same foundations as the website.",
  },
];

export default function AboutPage() {
  const library = [
    { value: WORKOUT_PROGRAMS.length, label: "Workout programs" },
    { value: PROGRAM_CATEGORIES.length, label: "Training categories" },
    { value: NUTRITION_GUIDES.length, label: "Nutrition guides" },
  ];

  return (
    <>
      <PageHero
        eyebrow="About Gymmy"
        title="Fitness, organised."
        description="Gymmy is a fitness and wellness platform that brings structured training programs and balanced nutrition education into one clear, well-designed place."
      />

      <section aria-labelledby="mission" className="section-y">
        <div className="shell grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative aspect-[4/3] overflow-hidden lg:aspect-auto lg:min-h-[520px]">
            <Image
              src="/images/prog-general.jpg"
              alt="Athlete reaching for dumbbells on a rack beside a gym mirror"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </Reveal>
          <div className="flex flex-col justify-center">
            <SectionHeading
              id="mission"
              eyebrow="Why we are building it"
              title="Most people do not need more workouts. They need a plan."
            />
            <div className="mt-6 space-y-4 text-base leading-relaxed text-fog">
              <p>
                There is no shortage of exercise content. What is harder to find is a sensible sequence: what to do this
                week, how it builds on last week, and how food and rest fit around it.
              </p>
              <p>
                Gymmy is built to answer that. Programs run as complete blocks with written sessions and coaching cues,
                and the nutrition guides teach balanced eating without rules or extremes.
              </p>
            </div>
            <dl className="mt-10 grid grid-cols-3 border-t hairline">
              {library.map((item) => (
                <div key={item.label} className="border-l hairline pt-5 pl-4 first:border-l-0 first:pl-0">
                  <dd className="font-display text-5xl leading-none font-bold text-bone">{item.value}</dd>
                  <dt className="mt-2 text-xs leading-snug text-fog">{item.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="principles" className="section-y border-y hairline bg-coal">
        <div className="shell">
          <SectionHeading id="principles" eyebrow="What we believe" title="Three principles." />
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {BRAND_PRINCIPLES.map((principle, index) => (
              <li key={principle.title}>
                <Reveal delay={0.08 * index}>
                  <p className="font-display text-6xl leading-none font-bold text-ember">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-5 text-xl font-semibold text-bone">{principle.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog">{principle.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="roadmap" className="section-y">
        <div className="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <SectionHeading
            id="roadmap"
            eyebrow="Where we are"
            title="Website first. App to follow."
            description="We are building Gymmy in stages and being upfront about what is live today."
          />
          <ol className="border-t hairline">
            {ROADMAP.map((item) => (
              <li key={item.stage} className="grid grid-cols-[5rem_1fr] gap-4 border-b hairline py-6 sm:grid-cols-[8rem_1fr]">
                <p className="eyebrow pt-1 text-ember">{item.stage}</p>
                <div>
                  <h3 className="text-lg font-semibold text-bone">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-fog">{item.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
