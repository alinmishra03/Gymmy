import type { Metadata } from "next";
import { DataTable } from "@/components/console/data-table";
import { ConsoleHeader, Panel } from "@/components/console/primitives";
import { PaymentStatusBadge, TwoLine } from "@/components/console/status";
import { DemoNotice } from "@/components/ui/demo-notice";
import { DEMO_PAYMENT_HISTORY } from "@/core/data/dashboard-demo";

export const metadata: Metadata = { title: "Payment History" };

export default function DashboardPaymentsPage() {
  return (
    <div className="space-y-8">
      <ConsoleHeader title="Payment history" description="A record of trial periods and scheduled charges on your account." />
      <Panel title="Records" description={DEMO_PAYMENT_HISTORY.length + " entries"} flush>
        <DataTable
          caption="Payment history"
          rows={DEMO_PAYMENT_HISTORY}
          rowKey={(row) => row.id}
          columns={[
            { key: "plan", header: "Plan", primary: true, cell: (row) => <TwoLine title={row.planName} subtitle={row.reference} /> },
            { key: "date", header: "Date", cell: (row) => row.dateLabel },
            { key: "method", header: "Method", cell: (row) => row.methodLabel },
            { key: "amount", header: "Amount", cell: (row) => <span className="text-bone">{row.amountLabel}</span> },
            { key: "status", header: "Status", align: "right", cell: (row) => <PaymentStatusBadge status={row.status} /> },
          ]}
        />
      </Panel>
      <DemoNotice>
        These are sample records. No payment method has been collected and no payment gateway is connected.
      </DemoNotice>
    </div>
  );
}
