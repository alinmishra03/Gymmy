import type { Metadata } from "next";
import { ConsoleHeader } from "@/components/console/primitives";
import { ProfileForm } from "@/components/dashboard/profile-form";

export const metadata: Metadata = { title: "Profile Settings" };

export default function DashboardSettingsPage() {
  return (
    <div className="space-y-8">
      <ConsoleHeader title="Profile settings" description="Your details and training preferences." />
      <ProfileForm />
    </div>
  );
}
