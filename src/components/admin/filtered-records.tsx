"use client";

import { useState } from "react";
import { DataTable } from "@/components/console/data-table";
import { FilterChips, Panel } from "@/components/console/primitives";
import { PaymentStatusBadge, SubscriptionStatusBadge, TwoLine } from "@/components/console/status";
import { Badge } from "@/components/ui/badge";
import { AdminPaymentRow, AdminSubscriptionRow, AdminTrialRow } from "@/core/models/admin";

function Toolbar({ children, count, total }: { children: React.ReactNode; count: number; total: number }) {
  return (
    <div className="flex flex-col gap-3 border-b hairline p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      {children}
      <p role="status" aria-live="polite" className="shrink-0 text-xs text-fog">
        {count} of {total} sample records
      </p>
    </div>
  );
}

const SUBSCRIPTION_FILTERS = ["all", "trialing", "active", "paused", "cancelled"] as const;

export function SubscriptionsTable({ rows }: { rows: AdminSubscriptionRow[] }) {
  const [status, setStatus] = useState<(typeof SUBSCRIPTION_FILTERS)[number]>("all");
  const filtered = rows.filter((row) => status === "all" || row.status === status);
  return (
    <Panel flush>
      <Toolbar count={filtered.length} total={rows.length}>
        <FilterChips options={SUBSCRIPTION_FILTERS} value={status} onChange={setStatus} label="Subscription status" />
      </Toolbar>
      <DataTable
        caption="Subscriptions"
        rows={filtered}
        rowKey={(row) => row.id}
        empty="No sample subscriptions have that status."
        columns={[
          { key: "member", header: "Member", primary: true, cell: (row) => <TwoLine title={row.memberName} subtitle={row.id.toUpperCase()} /> },
          { key: "plan", header: "Plan", cell: (row) => row.planName },
          { key: "cycle", header: "Billing cycle", cell: (row) => row.billingCycle },
          { key: "next", header: "Next event", cell: (row) => row.nextEventLabel },
          { key: "amount", header: "Amount", cell: (row) => row.amountPlaceholder },
          { key: "status", header: "Status", align: "right", cell: (row) => <SubscriptionStatusBadge status={row.status} /> },
        ]}
      />
    </Panel>
  );
}

const TRIAL_FILTERS = ["All", "Active Trial", "Ending Soon", "Converted (Sample)", "Expired"] as const;
const TRIAL_TONES = {
  "Active Trial": "ember",
  "Ending Soon": "caution",
  "Converted (Sample)": "positive",
  Expired: "muted",
} as const;

export function TrialsTable({ rows }: { rows: AdminTrialRow[] }) {
  const [state, setState] = useState<(typeof TRIAL_FILTERS)[number]>("All");
  const filtered = rows.filter((row) => state === "All" || row.state === state);
  return (
    <Panel flush>
      <Toolbar count={filtered.length} total={rows.length}>
        <FilterChips options={TRIAL_FILTERS} value={state} onChange={setState} label="Trial state" />
      </Toolbar>
      <DataTable
        caption="Trials"
        rows={filtered}
        rowKey={(row) => row.id}
        empty="No sample trials are in that state."
        columns={[
          { key: "member", header: "Member", primary: true, cell: (row) => <TwoLine title={row.memberName} subtitle={row.email} /> },
          { key: "plan", header: "Selected plan", cell: (row) => <span className="capitalize">{row.selectedPlan}</span> },
          { key: "started", header: "Started", cell: (row) => row.startedLabel },
          { key: "ends", header: "Ends", cell: (row) => row.endsLabel },
          { key: "state", header: "State", align: "right", cell: (row) => <Badge tone={TRIAL_TONES[row.state]}>{row.state}</Badge> },
        ]}
      />
    </Panel>
  );
}

const PAYMENT_FILTERS = ["All", "Sample Record", "Trial Period", "Scheduled", "Refunded"] as const;

export function PaymentsTable({ rows }: { rows: AdminPaymentRow[] }) {
  const [status, setStatus] = useState<(typeof PAYMENT_FILTERS)[number]>("All");
  const filtered = rows.filter((row) => status === "All" || row.status === status);
  return (
    <Panel flush>
      <Toolbar count={filtered.length} total={rows.length}>
        <FilterChips options={PAYMENT_FILTERS} value={status} onChange={setStatus} label="Payment status" />
      </Toolbar>
      <DataTable
        caption="Payment records"
        rows={filtered}
        rowKey={(row) => row.id}
        empty="No sample payment records have that status."
        columns={[
          { key: "reference", header: "Reference", primary: true, cell: (row) => <TwoLine title={row.reference} subtitle={row.memberName} /> },
          { key: "plan", header: "Plan", cell: (row) => row.planName },
          { key: "date", header: "Date", cell: (row) => row.dateLabel },
          { key: "amount", header: "Amount", cell: (row) => <span className="text-bone">{row.amountLabel}</span> },
          { key: "status", header: "Status", align: "right", cell: (row) => <PaymentStatusBadge status={row.status} /> },
        ]}
      />
    </Panel>
  );
}
