import {
  BarChart3,
  Dumbbell,
  LayoutDashboard,
  Receipt,
  Salad,
  Settings,
  WalletCards,
  type LucideIcon,
} from "lucide-react";

export interface ConsoleNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const MEMBER_NAV: ConsoleNavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Programs", href: "/dashboard/programs", icon: Dumbbell },
  { label: "Workout Charts", href: "/dashboard/charts", icon: BarChart3 },
  { label: "Nutrition Guides", href: "/dashboard/nutrition", icon: Salad },
  { label: "Subscription", href: "/dashboard/subscription", icon: WalletCards },
  { label: "Payment History", href: "/dashboard/payments", icon: Receipt },
  { label: "Profile Settings", href: "/dashboard/settings", icon: Settings },
];
