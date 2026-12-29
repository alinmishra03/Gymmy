import { useState } from "react";
import { DEMO_ADMIN_SUBSCRIPTIONS } from "@core/data/admin-demo";
import { ConsoleScreen, RecordList, SubscriptionStatusBadge, Toolbar } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { Chips, Notice } from "@/components/ui";

const FILTERS = ["all", "trialing", "active", "paused", "cancelled"] as const;
const LABELS = { all: "All", trialing: "Trialing", active: "Active", paused: "Paused", cancelled: "Cancelled" };

export default function AdminSubscriptionsScreen() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");
  const rows = DEMO_ADMIN_SUBSCRIPTIONS.filter((row) => filter === "all" || row.status === filter);

  return (
    <ConsoleScreen
      area="admin"
      current="/admin/subscriptions"
      title="Subscription management"
      description="Filter subscriptions by status to see trials, active plans, and paused accounts."
    >
      <Panel title="Subscriptions" description={`${rows.length} of ${DEMO_ADMIN_SUBSCRIPTIONS.length} sample records`}>
        <Toolbar>
          <Chips label="Subscription status" options={FILTERS} labels={LABELS} value={filter} onChange={setFilter} />
        </Toolbar>
        <RecordList
          empty="No sample subscriptions have that status."
          items={rows.map((row) => ({
            id: row.id,
            title: row.memberName,
            subtitle: row.id.toUpperCase(),
            badge: <SubscriptionStatusBadge status={row.status} />,
            fields: [
              ["Plan", row.planName],
              ["Billing cycle", row.billingCycle],
              ["Next event", row.nextEventLabel],
              ["Amount", row.amountPlaceholder],
            ],
          }))}
        />
      </Panel>
      <Notice>
        Sample records only. Subscription actions such as pausing or cancelling need the billing backend and are not available in this preview.
      </Notice>
    </ConsoleScreen>
  );
}
