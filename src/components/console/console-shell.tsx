"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { DEMO_USER } from "@/core/data/dashboard-demo";
import { authService } from "@/core/services";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/use-session";
import { ADMIN_NAV, MEMBER_NAV } from "./nav";

type Variant = "member" | "admin";

const COPY: Record<Variant, { label: string; banner: string; root: string }> = {
  member: {
    label: "Member dashboard",
    banner: "Sample data — this dashboard is a frontend preview. Nothing shown here is saved or billed.",
    root: "/dashboard",
  },
  admin: {
    label: "Admin console",
    banner: "Sample data — this console is an interface preview with no real administrative access or database.",
    root: "/admin",
  },
};

function NavList({ variant, pathname, onNavigate }: { variant: Variant; pathname: string; onNavigate?: () => void }) {
  const items = variant === "member" ? MEMBER_NAV : ADMIN_NAV;
  const root = COPY[variant].root;
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const active = item.href === root ? pathname === root : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-11 items-center gap-3 rounded-[3px] px-3 text-sm font-medium transition-colors duration-200",
                active ? "bg-graphite text-bone" : "text-fog hover:bg-graphite/60 hover:text-bone"
              )}
            >
              <span aria-hidden className={cn("absolute inset-y-2.5 left-0 w-0.5 bg-ember transition-opacity", active ? "opacity-100" : "opacity-0")} />
              <Icon aria-hidden className={cn("size-[18px] shrink-0", active ? "text-ember" : "text-smoke")} />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function SidebarBody({ variant, pathname, onNavigate }: { variant: Variant; pathname: string; onNavigate?: () => void }) {
  const session = useSession();
  const router = useRouter();
  const user =
    variant === "admin"
      ? { fullName: "Sample Administrator", email: "admin.sample@gymmy.example", avatarInitials: "SA" }
      : session.user ?? DEMO_USER;

  const signOut = async () => {
    await authService.signOut();
    onNavigate?.();
    router.push("/");
  };

  return (
    <div className="flex h-full flex-col">
      <p className="eyebrow px-3 text-smoke">{COPY[variant].label}</p>
      <nav aria-label={COPY[variant].label} className="mt-4 flex-1 overflow-y-auto">
        <NavList variant={variant} pathname={pathname} onNavigate={onNavigate} />
      </nav>
      <div className="mt-6 border-t hairline pt-5">
        <div className="flex items-center gap-3 px-1">
          <span aria-hidden className="flex size-10 shrink-0 items-center justify-center bg-ember font-display text-lg font-bold text-ink">
            {user.avatarInitials}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-bone">{user.fullName}</span>
            <span className="block truncate text-xs text-smoke">{user.email}</span>
          </span>
        </div>
        <div className="mt-4 grid gap-1">
          <Link href="/" onClick={onNavigate} className="flex h-10 items-center gap-3 rounded-[3px] px-3 text-sm text-fog hover:bg-graphite/60 hover:text-bone">
            <ArrowLeft aria-hidden className="size-4 text-smoke" />
            Back to website
          </Link>
          {variant === "member" && session.isAuthenticated ? (
            <button type="button" onClick={signOut} className="flex h-10 items-center gap-3 rounded-[3px] px-3 text-left text-sm text-fog hover:bg-graphite/60 hover:text-bone">
              <LogOut aria-hidden className="size-4 text-smoke" />
              Sign out of preview
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ConsoleShell({ variant, children }: { variant: Variant; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  return (
    <div className="flex min-h-screen flex-1 bg-ink">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r hairline bg-coal px-4 pt-5 pb-5 lg:flex">
        <div className="flex h-10 items-center px-2">
          <Logo />
        </div>
        <div className="mt-8 min-h-0 flex-1">
          <SidebarBody variant={variant} pathname={pathname} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b hairline bg-ink/90 px-5 backdrop-blur-md lg:hidden">
          <Logo />
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={open}
            aria-controls="console-drawer"
            onClick={() => setOpen(true)}
            className="-mr-2 inline-flex size-10 items-center justify-center text-bone"
          >
            <Menu aria-hidden className="size-6" />
          </button>
        </header>

        <p role="note" className="border-b border-ember/25 bg-ember/[0.07] px-5 py-2.5 text-xs leading-relaxed text-fog sm:px-8 lg:px-10">
          <span className="mr-2 font-mono font-medium tracking-[0.14em] text-ember uppercase">Preview</span>
          {COPY[variant].banner}
        </p>

        <main id="main" className="w-full max-w-[84rem] flex-1 px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          {children}
        </main>
      </div>

      <AnimatePresence>
        {open ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.button
              type="button"
              aria-label="Close navigation"
              key="scrim"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-ink/70"
            />
            <motion.div
              id="console-drawer"
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-label={COPY[variant].label}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-y-0 left-0 flex w-[min(20rem,86vw)] flex-col border-r hairline bg-coal px-4 pt-3 pb-5"
            >
              <div className="flex h-10 items-center justify-between px-2">
                <Logo onClick={() => setOpen(false)} />
                <button type="button" aria-label="Close navigation" onClick={() => setOpen(false)} className="-mr-2 inline-flex size-10 items-center justify-center text-bone">
                  <X aria-hidden className="size-6" />
                </button>
              </div>
              <div className="mt-6 min-h-0 flex-1">
                <SidebarBody variant={variant} pathname={pathname} onNavigate={() => setOpen(false)} />
              </div>
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
