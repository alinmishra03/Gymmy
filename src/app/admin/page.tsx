import type { Metadata } from "next";
import Link from "next/link";
import { Dumbbell, Timer, Users, WalletCards } from "lucide-react";
import { DataTable } from "@/components/console/data-table";
import { ConsoleHeader, Panel, StatCard } from "@/components/console/primitives";
import { SubscriptionStatusBadge, TwoLine } from "@/components/console/status";
import { PlatformSeriesPanel } from "@/components/admin/platform-series";
import { Badge } from "@/components/ui/badge";
import {
  DEMO_ADMIN_PLATFORM_SERIES,
  DEMO_ADMIN_SUBSCRIPTIONS,
  DEMO_ADMIN_TRIALS,
  DEMO_ADMIN_USERS,
} from "@/core/data/admin-demo";
import { NUTRITION_GUIDES } from "@/core/data/nutrition";
import { WORKOUT_PROGRAMS } from "@/core/data/programs";

export const metadata: Metadata = { title: "Overview" };

export default function AdminOverviewPage() {
  const openTrials = DEMO_ADMIN_TRIALS.filter((trial) => trial.state === "Active Trial" || trial.state === "Ending Soon");
  const activeSubscriptions = DEMO_ADMIN_SUBSCRIPTIONS.filter((item) => item.status === "active");

  return (
    <div className="space-y-8">
      <ConsoleHeader
        title="Admin overview"
        description="A preview of the admin console using sample records. Figures are counted from the sample dataset, not from real members."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Sample users" value={DEMO_ADMIN_USERS.length} note="Records in the sample dataset" icon={Users} />
        <StatCard label="Open trials" value={openTrials.length} note="Active or ending soon (sample)" icon={Timer} />
        <StatCard label="Active subscriptions" value={activeSubscriptions.length} note="Of the sample subscriptions" icon={WalletCards} />
        <StatCard label="Content items" value={WORKOUT_PROGRAMS.length + NUTRITION_GUIDES.length} note={WORKOUT_PROGRAMS.length + " programs · " + NUTRITION_GUIDES.length + " guides"} icon={Dumbbell} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <PlatformSeriesPanel series={DEMO_ADMIN_PLATFORM_SERIES} />
        <Panel
          title="Trials needing attention"
          description="Sample records"
          action={
            <Link href="/admin/trials" className="text-xs font-semibold tracking-[0.08em] text-fog uppercase hover:text-bone">
              All trials
            </Link>
          }
          flush
        >
          <ul>
            {openTrials.map((trial) => (
              <li key={trial.id} className="flex items-center justify-between gap-4 border-b hairline px-5 py-4 last:border-b-0 sm:px-6">
                <TwoLine title={trial.memberName} subtitle={"Ends " + trial.endsLabel + " · " + trial.selectedPlan} />
                <Badge tone={trial.state === "Ending Soon" ? "caution" : "ember"}>{trial.state}</Badge>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel
        title="Recent subscriptions"
        description="Sample records"
        action={
          <Link href="/admin/subscriptions" className="text-xs font-semibold tracking-[0.08em] text-fog uppercase hover:text-bone">
            Manage
          </Link>
        }
        flush
      >
        <DataTable
          caption="Recent subscriptions"
          rows={DEMO_ADMIN_SUBSCRIPTIONS}
          rowKey={(row) => row.id}
          columns={[
            { key: "member", header: "Member", primary: true, cell: (row) => <TwoLine title={row.memberName} subtitle={row.id.toUpperCase()} /> },
            { key: "plan", header: "Plan", cell: (row) => row.planName },
            { key: "next", header: "Next event", cell: (row) => row.nextEventLabel },
            { key: "amount", header: "Amount", cell: (row) => row.amountPlaceholder },
            { key: "status", header: "Status", align: "right", cell: (row) => <SubscriptionStatusBadge status={row.status} /> },
          ]}
        />
      </Panel>
    </div>
  );
}
