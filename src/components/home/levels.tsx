import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { LEVEL_SUMMARIES } from "@/core/data/marketing";
import { cn } from "@/lib/cn";

export function Levels() {
  return (
    <section aria-labelledby="levels" className="section-y">
      <div className="shell">
        <SectionHeading
          id="levels"
          eyebrow="Fitness levels"
          title="Start where you are."
          description="Three clearly labelled levels, so the next step is always obvious."
        />
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
          {LEVEL_SUMMARIES.map((item, index) => (
            <li key={item.level} className="md:border-l md:hairline md:px-8 md:first:border-l-0 md:first:pl-0 md:last:pr-0">
              <Reveal delay={0.1 * index} className="flex h-full flex-col">
                <div className="flex h-10 items-end gap-1.5" aria-hidden>
                  {[1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={cn("w-2", step <= item.step ? "bg-ember" : "bg-steel")}
                      style={{ height: 12 + step * 9 }}
                    />
                  ))}
                </div>
                <p className="eyebrow mt-6 text-smoke">Level {String(item.step).padStart(2, "0")}</p>
                <h3 className="display mt-2 text-5xl text-bone md:text-[2rem] lg:text-4xl xl:text-5xl">{item.level}</h3>
                <p className="mt-3 text-base font-medium text-bone">{item.headline}</p>
                <p className="mt-2 text-sm leading-relaxed text-fog">{item.body}</p>
                <ul className="mt-5 flex-1 space-y-2 border-t hairline pt-5">
                  {item.focus.map((point) => (
                    <li key={point} className="flex items-center gap-3 text-sm text-fog">
                      <span aria-hidden className="size-1 shrink-0 bg-ember" />
                      {point}
                    </li>
                  ))}
                </ul>
                <Link
                  href={"/programs?level=" + item.level}
                  className="group mt-6 inline-flex items-center gap-2 self-start text-xs font-semibold tracking-[0.08em] text-bone uppercase"
                >
                  {item.level} programs
                  <ArrowRight aria-hidden className="size-4 text-ember transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
