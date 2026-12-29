import Image from "next/image";
import { Logo } from "@/components/layout/logo";
import { DemoNotice } from "@/components/ui/demo-notice";

interface AuthShellProps {
  title: string;
  description: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  image?: { src: string; alt: string; position?: string };
}

export function AuthShell({
  title,
  description,
  children,
  footer,
  image = { src: "/images/prog-gym.jpg", alt: "Athlete lifting a dumbbell from a rack against a concrete wall" },
}: AuthShellProps) {
  return (
    <main className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
      <div className="flex min-w-0 flex-col px-5 pb-10 sm:px-10 lg:px-16">
        <div className="flex h-16 items-center lg:h-[72px]">
          <Logo />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <h1 className="display text-5xl text-bone sm:text-6xl">{title}</h1>
          <p className="mt-4 text-base leading-relaxed text-fog">{description}</p>
          <DemoNotice className="mt-6">
            Authentication is not connected yet. Forms validate in your browser and open a preview with sample data — no account is
            created and no password is sent or stored.
          </DemoNotice>
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-8 border-t hairline pt-6 text-sm text-fog">{footer}</div> : null}
        </div>
      </div>
      <div className="relative isolate hidden overflow-hidden lg:block">
        <Image src={image.src} alt={image.alt} fill preload sizes="55vw" className={"-z-10 object-cover " + (image.position ?? "object-[65%_center]")} />
        <div aria-hidden className="absolute inset-0 bg-linear-to-r from-ink via-ink/30 to-transparent" />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/90 via-transparent to-transparent" />
        <div className="absolute inset-x-12 bottom-12">
          <p className="eyebrow text-ember">Gymmy</p>
          <p className="display mt-3 max-w-md text-5xl text-bone xl:text-6xl">Structure for the days you train. And the days you do not.</p>
        </div>
      </div>
    </main>
  );
}
