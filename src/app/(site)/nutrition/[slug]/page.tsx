import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Clock } from "lucide-react";
import { GuideCard } from "@/components/nutrition/guide-card";
import { Badge } from "@/components/ui/badge";
import { NUTRITION_GUIDES } from "@/core/data/nutrition";

const GENERAL_DISCLAIMER =
  "Educational guidance only — not medical advice. Speak with a registered dietitian or healthcare provider about individual dietary needs.";

export function generateStaticParams() {
  return NUTRITION_GUIDES.map((guide) => ({ slug: guide.slug }));
}

function findGuide(slug: string) {
  return NUTRITION_GUIDES.find((guide) => guide.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/nutrition/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) return { title: "Guide not found" };
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: "/nutrition/" + guide.slug },
    openGraph: { title: guide.title, description: guide.summary, images: [guide.image], type: "article" },
  };
}

export default function NutritionGuidePage({ params }: PageProps<"/nutrition/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <NutritionGuide params={params} />
    </Suspense>
  );
}

async function NutritionGuide({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = findGuide(slug);
  if (!guide) notFound();

  const others = NUTRITION_GUIDES.filter((item) => item.id !== guide.id).slice(0, 3);

  return (
    <article>
      <header className="shell pt-28 sm:pt-36">
        <Link
          href="/nutrition"
          className="group inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-fog uppercase hover:text-bone"
        >
          <ArrowLeft aria-hidden className="size-4 transition-transform duration-200 group-hover:-translate-x-1" />
          All nutrition guides
        </Link>
        <div className="mt-8 flex flex-wrap items-center gap-2">
          <Badge tone="ember">{guide.category}</Badge>
          <Badge tone="muted">
            <Clock aria-hidden className="mr-1.5 size-3" />
            {guide.readTimeMinutes} min read
          </Badge>
        </div>
        <h1 className="display mt-5 max-w-4xl text-5xl text-bone sm:text-7xl">{guide.title}</h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-fog sm:text-lg">{guide.summary}</p>
        <div className="relative mt-10 aspect-[4/3] overflow-hidden sm:aspect-[21/9]">
          <Image src={guide.image} alt={guide.imageAlt} fill preload sizes="(min-width: 1312px) 1216px, 100vw" className="object-cover" />
        </div>
      </header>

      <div className="shell grid gap-14 py-14 lg:grid-cols-[1fr_22rem] lg:gap-16 lg:py-20">
        <div className="min-w-0 space-y-14">
          {guide.guidancePoints.length > 0 ? (
            <section aria-labelledby="guidance">
              <h2 id="guidance" className="display text-4xl text-bone sm:text-5xl">Guidance</h2>
              <div className="mt-8 space-y-8">
                {guide.guidancePoints.map((point, index) => (
                  <div key={point.heading} className="grid gap-3 border-t hairline pt-6 sm:grid-cols-[4rem_1fr]">
                    <p className="font-display text-3xl leading-none font-bold text-ember">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <div>
                      <h3 className="text-lg font-semibold text-bone">{point.heading}</h3>
                      <p className="mt-2 max-w-2xl text-base leading-relaxed text-fog">{point.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {guide.exampleMeals && guide.exampleMeals.length > 0 ? (
            <section aria-labelledby="example-meals">
              <h2 id="example-meals" className="display text-4xl text-bone sm:text-5xl">Example meals</h2>
              <ul className="mt-8 grid gap-px border hairline bg-line sm:grid-cols-2">
                {guide.exampleMeals.map((meal) => (
                  <li key={meal.name} className="bg-coal p-6">
                    <p className="eyebrow text-ember">Prep · {meal.prepTime}</p>
                    <h3 className="mt-3 text-lg font-semibold text-bone">{meal.name}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-fog">{meal.components}</p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="border hairline bg-coal p-6">
            <h2 className="eyebrow text-ember">Key takeaways</h2>
            <ul className="mt-5 space-y-4">
              {guide.keyTakeaways.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-fog">
                  <span aria-hidden className="mt-2 size-1 shrink-0 bg-ember" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <p className="border-l-2 border-ember pl-4 text-xs leading-relaxed text-smoke">
            {guide.disclaimer ?? GENERAL_DISCLAIMER}
          </p>
        </aside>
      </div>

      <section aria-labelledby="more-guides" className="border-t hairline bg-coal py-14 lg:py-20">
        <div className="shell">
          <h2 id="more-guides" className="display text-4xl text-bone sm:text-5xl">More guides</h2>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {others.map((item) => (
              <li key={item.id}>
                <GuideCard guide={item} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
