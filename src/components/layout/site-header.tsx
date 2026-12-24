"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PRIMARY_NAV_LINKS } from "@/core/config/site";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/use-session";
import { Logo } from "./logo";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export function SiteHeader() {
  const pathname = usePathname();
  const session = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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

  const close = () => setOpen(false);
  const account = session.isAuthenticated
    ? { label: "Dashboard", href: "/dashboard" }
    : { label: "Login", href: "/login" };

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        scrolled || open ? "border-line bg-ink/90 backdrop-blur-md" : "border-transparent bg-transparent"
      )}
    >
      <div className="shell flex h-16 items-center justify-between gap-6 lg:h-[72px]">
        <Logo onClick={close} />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-6 xl:gap-8">
            {PRIMARY_NAV_LINKS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block py-2 text-[13px] font-medium whitespace-nowrap transition-colors duration-200",
                      active ? "text-bone" : "text-fog hover:text-bone"
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className={cn(
                        "absolute inset-x-0 -bottom-px h-px origin-left bg-ember transition-transform duration-300",
                        active ? "scale-x-100" : "scale-x-0"
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href={account.href}
            className="hidden h-9 items-center px-3 text-[13px] font-medium text-fog transition-colors hover:text-bone lg:inline-flex"
          >
            {account.label}
          </Link>
          <ButtonLink href="/register" size="sm">
            Get Started
          </ButtonLink>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
            className="-mr-2 inline-flex size-10 items-center justify-center text-bone lg:hidden"
          >
            {open ? <X aria-hidden className="size-6" /> : <Menu aria-hidden className="size-6" />}
          </button>
        </div>
      </div>
    </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-ink lg:hidden"
          >
            <nav aria-label="Mobile" className="shell flex min-h-full flex-col pt-4 pb-8">
              <ul>
                {PRIMARY_NAV_LINKS.map((item, index) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.03 * index, ease: [0.16, 1, 0.3, 1] }}
                      className="border-b border-line"
                    >
                      <Link
                        href={item.href}
                        onClick={close}
                        aria-current={active ? "page" : undefined}
                        className="flex items-center justify-between py-4"
                      >
                        <span
                          className={cn(
                            "font-display text-3xl font-bold uppercase",
                            active ? "text-ember" : "text-bone"
                          )}
                        >
                          {item.label}
                        </span>
                        <ArrowUpRight aria-hidden className={cn("size-5", active ? "text-ember" : "text-smoke")} />
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
              <div className="mt-8 grid grid-cols-2 gap-3">
                <ButtonLink href={account.href} variant="outline" onClick={close} className="w-full">
                  {account.label}
                </ButtonLink>
                <ButtonLink href="/register" onClick={close} className="w-full">
                  Get Started
                </ButtonLink>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

/** Static shell shown while the pathname-aware header hydrates. */
export function SiteHeaderFallback() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-transparent">
      <div className="shell flex h-16 items-center lg:h-[72px]">
        <Logo />
      </div>
    </header>
  );
}
