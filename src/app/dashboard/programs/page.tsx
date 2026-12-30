import type { Metadata } from "next";
import { MyPrograms } from "@/components/dashboard/my-programs";

export const metadata: Metadata = { title: "My Programs" };

export default function DashboardProgramsPage() {
  return <MyPrograms />;
}
