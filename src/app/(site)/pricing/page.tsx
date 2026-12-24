import type { Metadata } from "next";
import { FaqSection } from "@/components/home/faq-section";
import { PlanCards } from "@/components/pricing/plan-cards";
import { DemoNotice } from "@/components/ui/demo-notice";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { TRIAL_DURATION_DAYS } from "@/core/config/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Monthly, quarterly, and annual Gymmy plans — each with a seven-day free trial and full access to programs and nutrition guides.",
  alternates: { canonical: "/pricing" },
};

const TRIAL_STEPS = [
  {
    title: "Create your account",
    body: "Sign up and choose the plan length that suits you. You need an account before starting a trial.",
  },
  {
    title: "Train free for " + TRIAL_DURATION_DAYS + " days",
    body: "Explore trial-included programs, nutrition guides, and your dashboard during the trial period.",
  },
  {
    title: "Continue or cancel",
    body: "Stay on your chosen plan when the trial ends, or cancel beforehand from your subscription settings.",
  },
];

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Simple plans. Free to start."
        description={
          "Choose monthly, quarterly, or annual access. Every plan opens with a " +
          TRIAL_DURATION_DAYS +
          "-day free trial."
        }
      />

      <section aria-labelledby="plans" className="shell py-14 lg:py-24">
        <h2 id="plans" className="sr-only">
          Subscription plans
        </h2>
        <PlanCards />
        <DemoNotice title="Prices not yet published" className="mx-auto mt-10 max-w-3xl lg:mt-16">
          Final subscription prices are still being confirmed, so each plan shows a placeholder. Checkout on this site
          is a preview only — no payment details are collected and nothing is charged.
        </DemoNotice>
      </section>

      <section aria-labelledby="trial" className="section-y border-t hairline">
        <div className="shell">
          <SectionHeading id="trial" eyebrow="The free trial" title={"How the " + TRIAL_DURATION_DAYS + "-day trial works."} />
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {TRIAL_STEPS.map((step, index) => (
              <li key={step.title}>
                <Reveal delay={0.08 * index} className="border-t-2 border-ember pt-6">
                  <p className="font-mono text-xs tracking-[0.14em] text-smoke">STEP {String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 text-xl font-semibold text-bone">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-fog">{step.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <FaqSection />
    </>
  );
}
