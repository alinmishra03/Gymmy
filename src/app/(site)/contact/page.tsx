import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Mail } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHero } from "@/components/ui/page-hero";
import { SITE_CONFIG } from "@/core/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Gymmy team about programs, nutrition guides, or subscriptions.",
  alternates: { canonical: "/contact" },
};

const QUICK_LINKS = [
  { label: "Frequently asked questions", href: "/pricing#faq" },
  { label: "How Gymmy works", href: "/how-it-works" },
  { label: "Plans and free trial", href: "/pricing" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to us."
        description="Questions about a program, the nutrition guides, or your subscription? Start here."
      />
      <section aria-label="Contact options" className="shell grid gap-10 py-14 lg:grid-cols-[1.3fr_1fr] lg:gap-16 lg:py-20">
        <ContactForm />
        <div className="space-y-6">
          <div className="border hairline bg-coal p-6 sm:p-8">
            <Mail aria-hidden className="size-6 text-ember" />
            <h2 className="mt-5 text-lg font-semibold text-bone">Email</h2>
            <a
              href={"mailto:" + SITE_CONFIG.supportEmail}
              className="mt-2 inline-block text-sm break-all text-fog underline decoration-line underline-offset-4 hover:text-bone hover:decoration-ember"
            >
              {SITE_CONFIG.supportEmail}
            </a>
            <p className="mt-3 text-xs leading-relaxed text-smoke">
              Placeholder address for this preview. A monitored inbox will be published at launch.
            </p>
          </div>
          <div className="border hairline bg-coal p-6 sm:p-8">
            <h2 className="eyebrow text-smoke">Quick answers</h2>
            <ul className="mt-4">
              {QUICK_LINKS.map((link) => (
                <li key={link.href} className="border-b hairline last:border-b-0">
                  <Link href={link.href} className="group flex items-center justify-between gap-4 py-3.5 text-sm text-bone">
                    {link.label}
                    <ArrowUpRight aria-hidden className="size-4 shrink-0 text-smoke transition-colors group-hover:text-ember" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
