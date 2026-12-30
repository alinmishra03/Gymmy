"use client";

import { useSession } from "@/lib/use-session";

export function GreetingName() {
  const session = useSession();
  const fullName = session.user?.fullName?.trim();
  if (!fullName) return <>Member</>;
  return <>{fullName.split(/\s+/)[0]}</>;
}
