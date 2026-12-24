import { cn } from "@/lib/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as: Tag = "h2",
  className,
  id,
}: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="eyebrow flex items-center gap-3 text-ember">
        <span aria-hidden className={cn("h-px w-8 bg-ember", align === "center" && "hidden")} />
        {eyebrow}
      </p>
      <Tag
        id={id}
        className={cn(
          "display mt-4 text-bone",
          Tag === "h1" ? "text-5xl sm:text-6xl lg:text-7xl" : "text-4xl sm:text-5xl lg:text-6xl"
        )}
      >
        {title}
      </Tag>
      {description ? (
        <p className="mt-5 text-base leading-relaxed text-fog sm:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
