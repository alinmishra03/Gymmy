import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="shell flex h-16 items-center lg:h-[72px]">
        <Logo />
      </div>
      <div className="shell flex flex-1 flex-col justify-center py-20">
        <p className="eyebrow text-ember">Error 404</p>
        <h1 className="display mt-4 text-7xl text-bone sm:text-9xl">Off the plan.</h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-fog">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-8 flex flex-col gap-3 xs:flex-row">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/programs" variant="outline">
            Explore programs
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
