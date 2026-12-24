import type { Metadata } from "next";
import { ConsoleHeader } from "@/components/console/primitives";
import { SubscriptionManager } from "@/components/dashboard/subscription-manager";
import { DEFAULT_PRICING_CONFIG } from "@/core/config/pricing";
import { DEMO_SUBSCRIPTION } from "@/core/data/dashboard-demo";

export const metadata: Metadata = { title: "Subscription" };

export default function DashboardSubscriptionPage() {
  return (
    <div className="space-y-8">
      <ConsoleHeader title="Subscription status" description="Your current plan, trial, and renewal settings." />
      <SubscriptionManager subscription={DEMO_SUBSCRIPTION} plans={DEFAULT_PRICING_CONFIG} />
    </div>
  );
}
