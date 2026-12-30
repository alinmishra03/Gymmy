import type { Metadata } from "next";
import { PaymentsHistoryClient } from "@/components/dashboard/payments-client";

export const metadata: Metadata = { title: "Payment History" };

export default function DashboardPaymentsPage() {
  return <PaymentsHistoryClient />;
}
