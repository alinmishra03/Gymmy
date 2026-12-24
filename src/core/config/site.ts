export interface NavItem {
  label: string;
  href: string;
}

export const SITE_CONFIG = {
  name: "Gymmy",
  tagline: "Structured Training & Balanced Nutrition",
  description:
    "Personalised workout plans, balanced nutrition guides and structured fitness programs, all in one place.",
  url: "http://localhost:3000",
  supportEmail: "support@gymmy.example",
  phaseNotice:
    "Phase 1 Frontend Preview — Authentication, live payments, and backend persistence are scheduled for Phases 2 and 3.",
} as const;

export const PRIMARY_NAV_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Workout Programs", href: "/programs" },
  { label: "Nutrition", href: "/nutrition" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const FOOTER_COLUMNS: { heading: string; links: NavItem[] }[] = [
  {
    heading: "Platform",
    links: [
      { label: "Workout Programs", href: "/programs" },
      { label: "Nutrition Guides", href: "/nutrition" },
      { label: "How It Works", href: "/how-it-works" },
      { label: "Pricing & Trial", href: "/pricing" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Login", href: "/login" },
      { label: "Create Account", href: "/register" },
      { label: "Member Dashboard", href: "/dashboard" },
      { label: "Admin Console", href: "/admin" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About Gymmy", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Frequently Asked Questions", href: "/pricing#faq" },
      { label: "Start Free Trial", href: "/checkout" },
    ],
  },
];
