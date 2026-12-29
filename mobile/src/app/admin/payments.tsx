import { useState } from "react";
import { DEMO_ADMIN_PAYMENTS } from "@core/data/admin-demo";
import { ConsoleScreen, PaymentStatusBadge, RecordList, Toolbar } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { Chips, Notice } from "@/components/ui";

const FILTERS = ["All", "Sample Record", "Trial Period", "Scheduled", "Refunded"] as const;

export default function AdminPaymentsScreen() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const rows = DEMO_ADMIN_PAYMENTS.filter((row) => filter === "All" || row.status === filter);

  return (
    <ConsoleScreen
      area="admin"
      current="/admin/payments"
      title="Payment records"
      description="A ledger view of trial periods, scheduled charges, and refunds."
    >
      <Panel title="Payments" description={`${rows.length} of ${DEMO_ADMIN_PAYMENTS.length} sample records`}>
        <Toolbar>
          <Chips label="Payment status" options={FILTERS} value={filter} onChange={setFilter} />
        </Toolbar>
        <RecordList
          empty="No sample payment records have that status."
          items={rows.map((row) => ({
            id: row.id,
            title: row.reference,
            subtitle: row.memberName,
            badge: <PaymentStatusBadge status={row.status} />,
            fields: [
              ["Plan", row.planName],
              ["Date", row.dateLabel],
              ["Amount", row.amountLabel],
            ],
          }))}
        />
      </Panel>
      <Notice>
        Sample records only. No payment gateway is connected, so no real transactions exist and amounts show current plan prices.
      </Notice>
    </ConsoleScreen>
  );
}
