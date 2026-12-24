import { cn } from "@/lib/cn";

type Tone = "neutral" | "ember" | "positive" | "caution" | "muted";

const TONES: Record<Tone, string> = {
  neutral: "border-bone/20 text-bone",
  ember: "border-ember/50 text-ember",
  positive: "border-positive/40 text-positive",
  caution: "border-caution/40 text-caution",
  muted: "border-line text-smoke",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-[2px] border px-2 font-mono text-[10px] font-medium uppercase tracking-[0.14em] whitespace-nowrap",
        TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
