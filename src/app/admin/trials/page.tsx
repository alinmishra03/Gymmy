import type { Metadata } from "next";
import { TrialsTable } from "@/components/admin/filtered-records";
import { ConsoleHeader } from "@/components/console/primitives";
import { DemoNotice } from "@/components/ui/demo-notice";
import { DEMO_ADMIN_TRIALS } from "@/core/data/admin-demo";

export const metadata: Metadata = { title: "Trials" };

export default function Page() {
  return (
    <div className="space-y-8">
      <ConsoleHeader title="Trial management" description="Track free trials from start to conversion or expiry." />
      <TrialsTable rows={DEMO_ADMIN_TRIALS} />
      <DemoNotice>Sample records only. Extending or ending a trial needs the subscription backend and is not available in this preview.</DemoNotice>
    </div>
  );
}
