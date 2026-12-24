import Image from "next/image";
import { cn } from "@/lib/cn";

interface PageHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  description: React.ReactNode;
  image?: { src: string; alt: string; position?: string };
  children?: React.ReactNode;
}

/** Shared top-of-page header for interior marketing pages. */
export function PageHero({ eyebrow, title, description, image, children }: PageHeroProps) {
  return (
    <section className="relative isolate overflow-hidden border-b hairline">
      {image ? (
        <>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            preload
            sizes="100vw"
            className={cn("-z-20 object-cover", image.position ?? "object-center")}
          />
          <div aria-hidden className="absolute inset-0 -z-10 bg-ink/70" />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-linear-to-r from-ink via-ink/85 to-ink/20"
          />
          <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-ink to-transparent" />
        </>
      ) : null}
      <div className="shell pt-32 pb-14 sm:pt-40 sm:pb-20">
        <p className="eyebrow flex items-center gap-3 text-ember">
          <span aria-hidden className="h-px w-8 bg-ember" />
          {eyebrow}
        </p>
        <h1 className="display mt-5 max-w-4xl text-5xl text-bone sm:text-6xl lg:text-7xl xl:text-8xl">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-fog sm:text-lg">{description}</p>
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}
