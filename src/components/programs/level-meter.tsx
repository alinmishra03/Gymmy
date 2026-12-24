import { DifficultyLevel } from "@/core/models/program";
import { cn } from "@/lib/cn";

const STEPS: Record<DifficultyLevel, number> = { Beginner: 1, Intermediate: 2, Advanced: 3 };

export function LevelMeter({ level, className }: { level: DifficultyLevel; className?: string }) {
  const filled = STEPS[level];
  return (
    <span className={cn("inline-flex items-end gap-[3px]", className)} aria-hidden>
      {[1, 2, 3].map((step) => (
        <span
          key={step}
          className={cn("w-[3px]", step <= filled ? "bg-ember" : "bg-bone/25")}
          style={{ height: 4 + step * 3 }}
        />
      ))}
    </span>
  );
}
