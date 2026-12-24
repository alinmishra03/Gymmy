import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import { PageHero } from "@/components/ui/page-hero";
import { TRIAL_DURATION_DAYS } from "@/core/config/pricing";

export const metadata: Metadata = {
  title: "Start Free Trial",
  description: "Choose a Gymmy plan and preview the free trial checkout.",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <>
      <PageHero
        eyebrow="Checkout preview"
        title="Start your free trial."
        description={"Pick a plan to begin a " + TRIAL_DURATION_DAYS + "-day free trial. This checkout is a frontend preview — nothing is charged."}
      />
      <section aria-label="Checkout" className="shell py-12 lg:py-20">
        <Suspense fallback={<div className="h-80 animate-pulse border hairline bg-coal" aria-hidden />}>
          <CheckoutFlow />
        </Suspense>
      </section>
    </>
  );
}
