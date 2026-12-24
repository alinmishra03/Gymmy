import { Info } from "lucide-react";
import { cn } from "@/lib/cn";

/** Clearly marks frontend-only functionality so nothing reads as a live integration. */
export function DemoNotice({
  children,
  title = "Frontend demo",
  className,
}: {
  children: React.ReactNode;
  title?: string;
  className?: string;
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex gap-3 rounded-[3px] border border-ember/30 bg-ember/[0.06] p-4 text-sm leading-relaxed text-fog",
        className
      )}
    >
      <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-ember" />
      <p>
        <strong className="font-semibold text-bone">{title}. </strong>
        {children}
      </p>
    </div>
  );
}
