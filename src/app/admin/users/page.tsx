import type { Metadata } from "next";
import { UsersTable } from "@/components/admin/users-table";
import { ConsoleHeader } from "@/components/console/primitives";
import { DEMO_ADMIN_USERS } from "@/core/data/admin-demo";

export const metadata: Metadata = { title: "Users" };

export default function AdminUsersPage() {
  return (
    <div className="space-y-8">
      <ConsoleHeader title="User management" description="Search and filter member, coach, and admin accounts. All rows are sample records." />
      <UsersTable users={DEMO_ADMIN_USERS} />
    </div>
  );
}
