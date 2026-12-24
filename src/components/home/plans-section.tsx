import { PlanCards } from "@/components/pricing/plan-cards";
import { SectionHeading } from "@/components/ui/section-heading";
import { TRIAL_DURATION_DAYS } from "@/core/config/pricing";

export function PlansSection() {
  return (
    <section aria-labelledby="plans" className="section-y">
      <div className="shell">
        <SectionHeading
          id="plans"
          align="center"
          eyebrow="Subscription plans"
          title="One membership. Three ways to pay."
          description={
            "Every plan includes a " +
            TRIAL_DURATION_DAYS +
            "-day free trial. Final prices are still being confirmed and will appear here once set."
          }
        />
        <div className="mt-14 lg:mt-20">
          <PlanCards />
        </div>
      </div>
    </section>
  );
}
