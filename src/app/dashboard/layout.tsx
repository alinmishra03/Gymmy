import type { Metadata } from "next";
import { Suspense } from "react";
import { ConsoleShell } from "@/components/console/console-shell";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard | Gymmy" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex-1 bg-ink" />}>
      <ConsoleShell variant="member">{children}</ConsoleShell>
    </Suspense>
  );
}
