import { useState } from "react";
import { DEMO_ADMIN_TRIALS } from "@core/data/admin-demo";
import { ConsoleScreen, RecordList, Toolbar, TrialStateBadge } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { Chips, Notice } from "@/components/ui";
import { capitalize } from "@/lib/format";

const FILTERS = ["All", "Active Trial", "Ending Soon", "Converted (Sample)", "Expired"] as const;

export default function AdminTrialsScreen() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const rows = DEMO_ADMIN_TRIALS.filter((row) => filter === "All" || row.state === filter);

  return (
    <ConsoleScreen
      area="admin"
      current="/admin/trials"
      title="Trial management"
      description="Track free trials from start to conversion or expiry."
    >
      <Panel title="Trials" description={`${rows.length} of ${DEMO_ADMIN_TRIALS.length} sample records`}>
        <Toolbar>
          <Chips label="Trial state" options={FILTERS} value={filter} onChange={setFilter} />
        </Toolbar>
        <RecordList
          empty="No sample trials are in that state."
          items={rows.map((row) => ({
            id: row.id,
            title: row.memberName,
            subtitle: row.email,
            badge: <TrialStateBadge state={row.state} />,
            fields: [
              ["Selected plan", capitalize(row.selectedPlan)],
              ["Started", row.startedLabel],
              ["Ends", row.endsLabel],
            ],
          }))}
        />
      </Panel>
      <Notice>
        Sample records only. Extending or ending a trial needs the subscription backend and is not available in this preview.
      </Notice>
    </ConsoleScreen>
  );
}
