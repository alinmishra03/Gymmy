import { FaqAccordion } from "@/components/faq/faq-accordion";
import { ButtonLink } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { FAQS } from "@/core/data/faqs";

export function FaqSection({ id = "faq" }: { id?: string }) {
  return (
    <section id={id} aria-labelledby={id + "-title"} className="section-y scroll-mt-16 border-t hairline bg-coal">
      <div className="shell grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <SectionHeading
            id={id + "-title"}
            eyebrow="Frequently asked questions"
            title="Good to know."
            description="Straight answers about the trial, pricing, and what is live today."
          />
          <ButtonLink href="/contact" variant="outline" className="mt-8">
            Ask a question
          </ButtonLink>
        </div>
        <FaqAccordion items={FAQS} />
      </div>
    </section>
  );
}
