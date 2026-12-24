import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

export interface CategoryEntry {
  name: string;
  count: number;
  href: string;
}

export function CategoryIndex({ categories }: { categories: CategoryEntry[] }) {
  return (
    <section aria-labelledby="categories" className="section-y border-y hairline bg-coal">
      <div className="shell">
        <SectionHeading
          id="categories"
          eyebrow="Explore fitness categories"
          title="Find the kind of training you want."
        />
        <Reveal className="mt-12">
          <ul className="grid grid-cols-1 border-t border-l hairline xs:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => (
              <li key={category.name} className="border-r border-b hairline">
                <Link
                  href={category.href}
                  className="group flex h-full min-h-32 flex-col justify-between gap-6 p-5 transition-colors duration-300 hover:bg-ember sm:min-h-44 sm:p-6"
                >
                  <span className="flex items-start justify-between">
                    <span className="font-mono text-[11px] tracking-[0.14em] text-smoke transition-colors group-hover:text-ink/70">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <ArrowUpRight aria-hidden className="size-5 text-smoke transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
                  </span>
                  <span>
                    <span className="display block text-2xl text-bone transition-colors group-hover:text-ink sm:text-[28px]">
                      {category.name}
                    </span>
                    <span className="mt-2 block text-xs text-fog transition-colors group-hover:text-ink/75">
                      {category.count} {category.count === 1 ? "program" : "programs"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
