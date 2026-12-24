import type { Metadata } from "next";
import { SubscriptionsTable } from "@/components/admin/filtered-records";
import { ConsoleHeader } from "@/components/console/primitives";
import { DemoNotice } from "@/components/ui/demo-notice";
import { DEMO_ADMIN_SUBSCRIPTIONS } from "@/core/data/admin-demo";

export const metadata: Metadata = { title: "Subscriptions" };

export default function Page() {
  return (
    <div className="space-y-8">
      <ConsoleHeader title="Subscription management" description="Filter subscriptions by status to see trials, active plans, and paused accounts." />
      <SubscriptionsTable rows={DEMO_ADMIN_SUBSCRIPTIONS} />
      <DemoNotice>Sample records only. Subscription actions such as pausing or cancelling need the billing backend and are not available in this preview.</DemoNotice>
    </div>
  );
}
