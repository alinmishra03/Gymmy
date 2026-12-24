import type { Metadata } from "next";
import { PricingEditor } from "@/components/admin/pricing-editor";
import { ConsoleHeader } from "@/components/console/primitives";
import { DEFAULT_PRICING_CONFIG } from "@/core/config/pricing";

export const metadata: Metadata = { title: "Pricing" };

export default function AdminPricingPage() {
  return (
    <div className="space-y-8">
      <ConsoleHeader
        title="Pricing management"
        description="Try out prices for each plan and see how the subscription cards will look. Final prices have not been set."
      />
      <PricingEditor plans={DEFAULT_PRICING_CONFIG} />
    </div>
  );
}
