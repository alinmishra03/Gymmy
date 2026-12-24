import Link from "next/link";
import { cn } from "@/lib/cn";

export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="Gymmy home"
      className={cn("inline-flex items-center gap-2 text-bone", className)}
    >
      <span aria-hidden className="flex h-6 items-end gap-[3px]">
        <span className="h-3 w-[5px] bg-ember" />
        <span className="h-6 w-[5px] bg-ember" />
        <span className="h-[18px] w-[5px] bg-bone" />
      </span>
      <span className="font-display text-[26px] leading-none font-bold tracking-[0.04em] uppercase">
        Gymmy
      </span>
    </Link>
  );
}
