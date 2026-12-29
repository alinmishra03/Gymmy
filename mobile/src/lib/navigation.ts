import { type Href, useRouter } from "expo-router";
import { FOOTER_COLUMNS, type NavItem } from "@core/config/site";
import type { DifficultyLevel, ProgramCategory } from "@core/models/program";

/** Screens in the tab bar. Everything else opens above it. */
const TAB_ROOTS = ["/", "/programs", "/nutrition", "/progress", "/profile"];

/** Same order as the website's member sidebar. Charts and guides already have their own tabs. */
export const MEMBER_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard" },
  { label: "My Programs", href: "/dashboard/programs" },
  { label: "Workout Charts", href: "/progress" },
  { label: "Nutrition Guides", href: "/nutrition" },
  { label: "Subscription", href: "/dashboard/subscription" },
  { label: "Payment History", href: "/dashboard/payments" },
  { label: "Profile Settings", href: "/dashboard/settings" },
];

export const ADMIN_NAV: NavItem[] = [
  { label: "Overview", href: "/admin" },
  { label: "Users", href: "/admin/users" },
  { label: "Workout Programs", href: "/admin/programs" },
  { label: "Nutrition Content", href: "/admin/nutrition" },
  { label: "Subscriptions", href: "/admin/subscriptions" },
  { label: "Payment Records", href: "/admin/payments" },
  { label: "Trials", href: "/admin/trials" },
  { label: "Pricing", href: "/admin/pricing" },
];

export const HELP_NAV = FOOTER_COLUMNS.find((column) => column.heading === "Company")?.links ?? [];

/** Opens the program library with these filters, replacing any filters already set there. */
export function programsHref(filters: { category?: ProgramCategory; level?: DifficultyLevel } = {}): string {
  const params = [
    ["category", filters.category ?? "All"],
    ["level", filters.level ?? "All"],
    ["at", String(Date.now())],
  ];
  return "/programs?" + params.map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join("&");
}

/** Only allow in-app paths, using the same rule as the website. */
export function safeNextPath(value: string | undefined, fallback: string): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  return value;
}

/** Opens any website path in the app. Tab screens go back to the tab bar; others open on top. */
export function useGo() {
  const router = useRouter();
  return (path: string, mode: "push" | "replace" = "push") => {
    const href = path.replace("#faq", "?section=faq") as Href;
    if (TAB_ROOTS.includes(path.split(/[?#]/)[0])) router.dismissTo(href);
    else if (mode === "replace") router.replace(href);
    else router.navigate(href);
  };
}
