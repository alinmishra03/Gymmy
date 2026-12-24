import { cn } from "@/lib/cn";

export interface BarDatum {
  label: string;
  value: number;
  /** Optional goal marker drawn across the column. */
  target?: number;
  /** Text shown above the bar; defaults to the value. */
  display?: string;
}

/** Dependency-free column chart. Each column is labelled directly, so no legend lookup is needed. */
export function BarChart({ data, unit, className }: { data: BarDatum[]; unit: string; className?: string }) {
  const max = Math.max(1, ...data.map((item) => Math.max(item.value, item.target ?? 0)));
  return (
    <figure className={cn("min-w-0", className)}>
      <ul className="flex h-56 items-stretch gap-2 sm:gap-4" aria-label={"Chart: " + unit}>
        {data.map((item) => {
          const height = (item.value / max) * 100;
          const targetAt = item.target !== undefined ? (item.target / max) * 100 : null;
          const met = item.target !== undefined && item.value >= item.target;
          return (
            <li key={item.label} className="flex min-w-0 flex-1 flex-col">
              <div className="relative flex flex-1 items-end border-b hairline">
                {targetAt !== null ? (
                  <span
                    aria-hidden
                    className="absolute inset-x-0 border-t border-dashed border-bone/40"
                    style={{ bottom: targetAt + "%" }}
                  />
                ) : null}
                <div className="relative w-full" style={{ height: height + "%" }}>
                  <span className="absolute inset-x-0 -top-6 text-center text-xs font-semibold text-bone tabular-nums">
                    {item.display ?? item.value}
                  </span>
                  <div className={cn("h-full w-full", item.target === undefined || met ? "bg-ember" : "bg-ember/45")} />
                </div>
              </div>
              <span className="mt-2 truncate text-center font-mono text-[10px] tracking-[0.1em] text-smoke uppercase">
                {item.label}
              </span>
              <span className="sr-only">
                {item.value} {unit}
                {item.target !== undefined ? ", target " + item.target : ""}
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

export function ShareBars({ data }: { data: { label: string; value: number; percentage: number }[] }) {
  return (
    <ul className="space-y-5">
      {data.map((item) => (
        <li key={item.label}>
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="font-medium text-bone">{item.label}</span>
            <span className="text-fog tabular-nums">
              {item.value} sessions · {item.percentage}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full bg-steel" aria-hidden>
            <div className="h-full bg-ember" style={{ width: item.percentage + "%" }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
