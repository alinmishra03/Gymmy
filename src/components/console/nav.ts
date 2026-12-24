import {
  BadgeDollarSign,
  BarChart3,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  Receipt,
  Salad,
  Settings,
  Timer,
  Users,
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

export const ADMIN_NAV: ConsoleNavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Workout Programs", href: "/admin/programs", icon: Dumbbell },
  { label: "Nutrition Content", href: "/admin/nutrition", icon: Salad },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: WalletCards },
  { label: "Payment Records", href: "/admin/payments", icon: CreditCard },
  { label: "Trials", href: "/admin/trials", icon: Timer },
  { label: "Pricing", href: "/admin/pricing", icon: BadgeDollarSign },
];
