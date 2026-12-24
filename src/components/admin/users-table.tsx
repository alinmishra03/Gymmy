"use client";

import { useState } from "react";
import { DataTable } from "@/components/console/data-table";
import { FilterChips, Panel } from "@/components/console/primitives";
import { SubscriptionStatusBadge, TwoLine } from "@/components/console/status";
import { Badge } from "@/components/ui/badge";
import { AdminUserRow } from "@/core/models/admin";
import { SearchInput } from "./search-input";

const ROLES = ["All", "Member", "Coach", "Admin"] as const;

export function UsersTable({ users }: { users: AdminUserRow[] }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number]>("All");
  const normalized = query.trim().toLowerCase();
  const rows = users.filter(
    (user) =>
      (role === "All" || user.role === role) &&
      (normalized === "" || user.name.toLowerCase().includes(normalized) || user.email.toLowerCase().includes(normalized))
  );

  return (
    <Panel flush>
      <div className="flex flex-col gap-3 border-b hairline p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <SearchInput id="user-search" label="Search users" value={query} onChange={setQuery} placeholder="Search name or email" />
        <FilterChips options={ROLES} value={role} onChange={setRole} label="Role" />
      </div>
      <DataTable
        caption="Users"
        rows={rows}
        rowKey={(row) => row.id}
        empty="No sample users match that search."
        columns={[
          { key: "user", header: "User", primary: true, cell: (row) => <TwoLine title={row.name} subtitle={row.email} /> },
          { key: "role", header: "Role", cell: (row) => <Badge tone={row.role === "Member" ? "muted" : "neutral"}>{row.role}</Badge> },
          { key: "plan", header: "Plan", cell: (row) => <span className="capitalize">{row.plan === "none" ? "—" : row.plan}</span> },
          { key: "joined", header: "Joined", cell: (row) => row.joinedLabel },
          { key: "status", header: "Status", align: "right", cell: (row) => <SubscriptionStatusBadge status={row.status} /> },
        ]}
      />
      <p role="status" aria-live="polite" className="border-t hairline px-5 py-3 text-xs text-smoke sm:px-6">
        Showing {rows.length} of {users.length} sample users
      </p>
    </Panel>
  );
}
