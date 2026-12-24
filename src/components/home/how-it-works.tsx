import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { HOW_IT_WORKS_STEPS } from "@/core/data/marketing";

export function HowItWorks({ detailed = false, heading = true }: { detailed?: boolean; heading?: boolean }) {
  return (
    <section aria-labelledby={heading ? "how-it-works" : undefined} aria-label={heading ? undefined : "How Gymmy works"} className="section-y">
      <div className="shell">
        {heading ? (
          <SectionHeading
            id="how-it-works"
            eyebrow="How Gymmy works"
            title="Four steps. One routine."
          />
        ) : null}
        <ol className={(heading ? "mt-14 " : "") + "grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4"}>
          {HOW_IT_WORKS_STEPS.map((step, index) => (
            <li key={step.id}>
              <Reveal delay={0.08 * index}>
                <div className="flex items-center gap-4">
                  <span className="font-display text-6xl leading-none font-bold text-ember">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span aria-hidden className="h-px flex-1 bg-line" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-bone">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fog">{step.body}</p>
                {detailed ? <p className="mt-3 text-sm leading-relaxed text-smoke">{step.detail}</p> : null}
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
