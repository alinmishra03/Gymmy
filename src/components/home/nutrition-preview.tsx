import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { NutritionGuide } from "@/core/models/nutrition";

export function NutritionPreview({ guides }: { guides: NutritionGuide[] }) {
  return (
    <section aria-labelledby="nutrition" className="section-y border-y hairline bg-coal">
      <div className="shell grid gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="relative aspect-[4/5] overflow-hidden sm:aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[620px]">
            <Image
              src="/images/nutrition-veg.jpg"
              alt="Bowl of lentils, chickpeas, roasted sweet potato, and spinach on a slate surface"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute right-0 bottom-0 hidden w-44 border-t-8 border-l-8 border-coal sm:block lg:w-56">
            <div className="relative aspect-square">
              <Image
                src="/images/nutrition-hydration.jpg"
                alt="Water bottle beside a carafe of lemon and cucumber water"
                fill
                sizes="224px"
                className="object-cover"
              />
            </div>
          </div>
        </Reveal>

        <div className="flex flex-col justify-center">
          <SectionHeading
            id="nutrition"
            eyebrow="Nutrition and meal guides"
            title="Eat well. No extremes."
            description="Practical meal ideas and plain-language nutrition education that sit alongside your training — balanced, flexible, and free of restrictive rules."
          />
          <ul className="mt-10 border-t hairline">
            {guides.map((guide) => (
              <li key={guide.id} className="border-b hairline">
                <Link href={"/nutrition/" + guide.slug} className="group flex items-center justify-between gap-6 py-5">
                  <span className="min-w-0">
                    <span className="eyebrow block text-smoke">{guide.category}</span>
                    <span className="mt-1.5 block text-base font-medium text-bone transition-colors group-hover:text-ember sm:text-lg">
                      {guide.title}
                    </span>
                  </span>
                  <ArrowUpRight aria-hidden className="size-5 shrink-0 text-smoke transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ember" />
                </Link>
              </li>
            ))}
          </ul>
          <ButtonLink href="/nutrition" variant="outline" className="mt-8 self-start">
            All Nutrition Guides
            <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
