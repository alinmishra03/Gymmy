import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NutritionGuide } from "@/core/models/nutrition";

export function GuideCard({
  guide,
  headingLevel: Heading = "h3",
  hrefBase = "/nutrition/",
}: {
  guide: NutritionGuide;
  headingLevel?: "h2" | "h3";
  hrefBase?: string;
}) {
  return (
    <article className="group relative flex h-full flex-col border hairline bg-coal transition-colors duration-300 hover:border-bone/30">
      <div className="relative aspect-[3/2] overflow-hidden bg-graphite">
        <Image
          src={guide.image}
          alt={guide.imageAlt}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-ember">{guide.category}</p>
          <p className="font-mono text-[10px] tracking-[0.14em] text-smoke uppercase">
            {guide.readTimeMinutes} min read
          </p>
        </div>
        <Heading className="display mt-3 text-[28px] text-bone">
          <Link href={hrefBase + guide.slug} className="after:absolute after:inset-0">
            {guide.title}
          </Link>
        </Heading>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-fog">{guide.summary}</p>
        <span aria-hidden className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.08em] text-bone uppercase">
          Read guide
          <ArrowUpRight className="size-4 text-ember transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </article>
  );
}
