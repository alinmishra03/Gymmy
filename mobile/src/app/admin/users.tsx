import { useState } from "react";
import { DEMO_ADMIN_USERS } from "@core/data/admin-demo";
import { ConsoleScreen, RecordList, SubscriptionStatusBadge, Toolbar } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { SearchField } from "@/components/forms";
import { Chips } from "@/components/ui";
import { capitalize } from "@/lib/format";

const ROLES = ["All", "Member", "Coach", "Admin"] as const;

export default function AdminUsersScreen() {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("All");
  const search = query.trim().toLowerCase();
  const rows = DEMO_ADMIN_USERS.filter(
    (user) =>
      (role === "All" || user.role === role) &&
      (user.name.toLowerCase().includes(search) || user.email.toLowerCase().includes(search))
  );

  return (
    <ConsoleScreen
      area="admin"
      current="/admin/users"
      title="User management"
      description="Search and filter member, coach, and admin accounts. All rows are sample records."
    >
      <Panel title="Users" description={`Showing ${rows.length} of ${DEMO_ADMIN_USERS.length} sample users`}>
        <Toolbar>
          <SearchField label="Search users" placeholder="Search name or email" value={query} onChange={setQuery} />
          <Chips label="Role" options={ROLES} value={role} onChange={setRole} />
        </Toolbar>
        <RecordList
          empty="No sample users match that search."
          items={rows.map((row) => ({
            id: row.id,
            title: row.name,
            subtitle: row.email,
            badge: <SubscriptionStatusBadge status={row.status} />,
            fields: [
              ["Role", row.role],
              ["Plan", row.plan === "none" ? "—" : capitalize(row.plan)],
              ["Joined", row.joinedLabel],
            ],
          }))}
        />
      </Panel>
    </ConsoleScreen>
  );
}
