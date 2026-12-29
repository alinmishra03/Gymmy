import { DEMO_USER } from "@core/data/dashboard-demo";
import type { DemoMember } from "@/lib/workouts";

/** Turns "sam.lee@example.com" into "Sam Lee", like the website's demo login. */
export function nameFromEmail(email: string): string {
  const words = email.trim().split("@")[0].split(/[._\s-]+/).filter(Boolean);
  return words.map((word) => word[0].toUpperCase() + word.slice(1)).join(" ") || DEMO_USER.fullName;
}

export function describeMember(member: DemoMember | null) {
  const { fullName: savedName, email } = member ?? DEMO_USER;
  // Names saved by older versions of the app can still end in "(Demo)".
  const fullName = savedName.replace("(Demo)", "(Sample)");
  const words = fullName.replace(/\s*\(Sample\)/, "").trim().split(/\s+/);
  const initials = words.slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "").join("");
  return { fullName, email, firstName: words[0], initials: initials || "G" };
}
