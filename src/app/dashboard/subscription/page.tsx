import type { Metadata } from "next";
import { SubscriptionManager } from "@/components/dashboard/subscription-manager";

export const metadata: Metadata = { title: "Subscription" };

export default function DashboardSubscriptionPage() {
  return <SubscriptionManager />;
}
