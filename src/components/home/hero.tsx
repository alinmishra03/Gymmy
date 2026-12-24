"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";

const EASE = [0.16, 1, 0.3, 1] as const;

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: EASE },
});

export function Hero({ facts }: { facts: { value: string; label: string }[] }) {
  return (
    <section className="relative isolate flex min-h-[640px] flex-col justify-end overflow-hidden sm:min-h-[720px] lg:h-svh lg:max-h-[980px] lg:min-h-[760px]">
      <motion.div
        aria-hidden={false}
        className="absolute inset-0 -z-20"
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.8, ease: EASE }}
      >
        <Image
          src="/images/hero-gym.jpg"
          alt="Athlete selecting dumbbells from a rack in a dark concrete gym"
          fill
          preload
          sizes="100vw"
          className="object-cover object-[72%_center] sm:object-[68%_center] lg:object-center"
        />
      </motion.div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-ink via-ink/85 to-ink/55 lg:hidden" />
      <div aria-hidden className="absolute inset-0 -z-10 hidden bg-linear-to-r from-ink via-ink/80 to-transparent lg:block" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 hidden h-48 bg-linear-to-t from-ink to-transparent lg:block" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-32 bg-linear-to-b from-ink/70 to-transparent" />

      <div className="shell pt-28 pb-10 lg:pb-14">
        <motion.p {...rise(0.1)} className="eyebrow flex items-center gap-3 text-ember">
          <span aria-hidden className="h-px w-8 bg-ember" />
          Training · Nutrition · Structure
        </motion.p>
        <motion.h1
          {...rise(0.2)}
          className="display mt-5 max-w-[11ch] text-[clamp(3.25rem,13vw,4.5rem)] text-bone sm:max-w-3xl sm:text-7xl lg:text-8xl xl:text-[7.5rem]"
        >
          Your fitness journey <span className="text-ember">starts here.</span>
        </motion.h1>
        <motion.p {...rise(0.35)} className="mt-6 max-w-xl text-base leading-relaxed text-bone/80 sm:text-lg">
          Personalised workout programs, balanced nutrition guides and structured fitness plans, all in one place.
        </motion.p>
        <motion.div {...rise(0.5)} className="mt-8 flex flex-col gap-3 xs:flex-row">
          <ButtonLink href="/programs" size="lg">
            Explore Programs
            <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1" />
          </ButtonLink>
          <ButtonLink href="/checkout" size="lg" variant="outline">
            Start Free Trial
          </ButtonLink>
        </motion.div>

        <motion.dl
          {...rise(0.65)}
          className="mt-12 grid max-w-2xl grid-cols-3 border-t border-bone/15 lg:mt-16"
        >
          {facts.map((fact) => (
            <div key={fact.label} className="border-l border-bone/15 pt-4 pr-2 pl-3 first:border-l-0 first:pl-0 sm:pl-5">
              <dd className="font-display text-3xl leading-none font-bold text-bone sm:text-4xl">{fact.value}</dd>
              <dt className="mt-2 text-[11px] leading-snug text-fog sm:text-xs">{fact.label}</dt>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
