import type { Metadata } from "next";
import { DashboardOverviewClient } from "@/components/dashboard/overview-client";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardOverviewPage() {
  return <DashboardOverviewClient />;
}
