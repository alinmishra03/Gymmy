import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ConsoleShell } from "@/components/console/console-shell";
import { getBackendOrigin } from "@/lib/backend-config";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Dashboard | Gymmy" },
  robots: { index: false, follow: false },
};

async function DashboardServerGate({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const hasAccess = Boolean(cookieStore.get("gymmy_access")?.value);
  const hasRefresh = Boolean(cookieStore.get("gymmy_refresh")?.value);

  if (!hasAccess && !hasRefresh) {
    redirect("/login");
  }

  let redirectTo: string | null = null;
  if (hasAccess) {
    try {
      const res = await fetch(`${getBackendOrigin()}/api/v1/auth/me`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Cookie: cookieStore.toString(),
        },
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          success?: boolean;
          data?: {
            user?: {
              role?: string;
              accountStatus?: string;
              emailVerified?: boolean;
            };
          };
        };
        const user = json?.data?.user;
        if (!user || user.accountStatus === "suspended" || user.accountStatus === "deleted") {
          redirectTo = "/login";
        }
      } else if ((res.status === 401 || res.status === 403) && !hasRefresh) {
        redirectTo = "/login";
      }
    } catch {
      // Upstream check failed transiently; ConsoleShell performs client-side session verification.
    }
  }

  if (redirectTo) {
    redirect(redirectTo);
  }

  return <ConsoleShell variant="member">{children}</ConsoleShell>;
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex-1 bg-ink" />}>
      <DashboardServerGate>{children}</DashboardServerGate>
    </Suspense>
  );
}
