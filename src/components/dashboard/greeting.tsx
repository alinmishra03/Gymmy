"use client";

import { DEMO_USER } from "@/core/data/dashboard-demo";
import { useSession } from "@/lib/use-session";

export function GreetingName() {
  const session = useSession();
  const name = (session.user ?? DEMO_USER).fullName.replace(/\s*\((Demo|Sample)\)/, "");
  return <>{name.split(" ")[0]}</>;
}
