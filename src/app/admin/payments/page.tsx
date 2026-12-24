import type { Metadata } from "next";
import { PaymentsTable } from "@/components/admin/filtered-records";
import { ConsoleHeader } from "@/components/console/primitives";
import { DemoNotice } from "@/components/ui/demo-notice";
import { DEMO_ADMIN_PAYMENTS } from "@/core/data/admin-demo";

export const metadata: Metadata = { title: "Payment Records" };

export default function Page() {
  return (
    <div className="space-y-8">
      <ConsoleHeader title="Payment records" description="A ledger view of trial periods, scheduled charges, and refunds." />
      <PaymentsTable rows={DEMO_ADMIN_PAYMENTS} />
      <DemoNotice>Sample records only. No payment gateway is connected, so no real transactions exist and amounts show the pricing placeholder.</DemoNotice>
    </div>
  );
}
