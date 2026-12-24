import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { TRIAL_DURATION_DAYS } from "@/core/config/pricing";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta" className="relative isolate overflow-hidden border-t hairline">
      <Image
        src="/images/prog-advanced.jpg"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-ink/65" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/70 to-transparent" />
      <Reveal className="shell py-24 sm:py-32 lg:py-40">
        <p className="eyebrow flex items-center gap-3 text-ember">
          <span aria-hidden className="h-px w-8 bg-ember" />
          {TRIAL_DURATION_DAYS}-day free trial
        </p>
        <h2 id="final-cta" className="display mt-5 max-w-3xl text-6xl text-bone sm:text-7xl lg:text-8xl">
          Pick a program. Start this week.
        </h2>
        <p className="mt-6 max-w-lg text-base leading-relaxed text-bone/80 sm:text-lg">
          Browse the full library, choose the plan that fits your level, and build a routine you can keep.
        </p>
        <div className="mt-8 flex flex-col gap-3 xs:flex-row">
          <ButtonLink href="/checkout" size="lg">
            Start Free Trial
            <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </ButtonLink>
          <ButtonLink href="/programs" size="lg" variant="outline">
            Explore Programs
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
