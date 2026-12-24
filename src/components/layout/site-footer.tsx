import Link from "next/link";
import { FOOTER_COLUMNS, SITE_CONFIG } from "@/core/config/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="border-t hairline bg-coal">
      <div className="shell grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr] lg:gap-20 lg:py-20">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-fog">{SITE_CONFIG.description}</p>
          <p className="eyebrow mt-8 text-smoke">Contact</p>
          <a
            href={"mailto:" + SITE_CONFIG.supportEmail}
            className="mt-2 inline-block text-sm break-all text-bone underline decoration-line underline-offset-4 transition-colors hover:decoration-ember"
          >
            {SITE_CONFIG.supportEmail}
          </a>
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading}>
              <h2 className="eyebrow text-smoke">{column.heading}</h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link href={link.href} className="text-sm text-fog transition-colors hover:text-bone">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t hairline">
        <div className="shell flex flex-col gap-3 py-6 text-xs leading-relaxed text-smoke md:flex-row md:items-center md:justify-between md:gap-8">
          <p>© {SITE_CONFIG.name}. Fitness and nutrition content is general education, not medical advice.</p>
          <p className="md:text-right">{SITE_CONFIG.phaseNotice}</p>
        </div>
      </div>
    </footer>
  );
}
