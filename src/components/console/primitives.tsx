import { cn } from "@/lib/cn";

export function ConsoleHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 border-b hairline pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="display text-4xl text-bone sm:text-5xl">{title}</h1>
        {description ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-fog">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Panel({
  title,
  description,
  action,
  children,
  className,
  flush = false,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Remove body padding (for tables and lists that run edge to edge). */
  flush?: boolean;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col border hairline bg-coal", className)}>
      {title ? (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-bone">{title}</h2>
            {description ? <p className="mt-0.5 text-xs text-smoke">{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      <div className={cn("flex-1", flush ? "" : "p-5 sm:p-6")}>{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  note?: string;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex min-w-0 flex-col border hairline bg-coal p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow text-smoke">{label}</p>
        {Icon ? <Icon aria-hidden className="size-4 shrink-0 text-ember" /> : null}
      </div>
      <p className="mt-4 font-display text-[2rem] leading-none font-bold text-bone uppercase sm:text-5xl">{value}</p>
      {note ? <p className="mt-3 text-xs leading-relaxed text-fog">{note}</p> : null}
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className="h-1.5 w-full bg-steel"
    >
      <div className="h-full bg-ember transition-[width] duration-500 ease-out-expo" style={{ width: clamped + "%" }} />
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200",
        checked ? "border-ember bg-ember" : "border-line bg-steel"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "inline-block size-4 rounded-full transition-transform duration-200",
          checked ? "translate-x-[22px] bg-ink" : "translate-x-1 bg-fog"
        )}
      />
    </button>
  );
}

export function FilterChips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={cn(
            "inline-flex h-8 items-center rounded-[3px] border px-3 text-xs font-medium whitespace-nowrap capitalize transition-colors",
            option === value ? "border-ember bg-ember text-ink" : "border-line text-fog hover:border-bone/40 hover:text-bone"
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
