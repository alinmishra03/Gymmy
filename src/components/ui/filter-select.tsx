import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

interface FilterSelectProps {
  id: string;
  label: string;
  allLabel: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (next: string) => void;
}

/** Labelled dropdown for list filters. The "All" value means no filter; anything else is highlighted. */
export function FilterSelect({ id, label, allLabel, value, options, onChange }: FilterSelectProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="eyebrow block text-smoke">
        {label}
      </label>
      <div className="relative mt-2">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "h-12 w-full cursor-pointer appearance-none rounded-[3px] border bg-coal pr-8 pl-3 text-base text-ellipsis text-bone transition-colors hover:border-bone/40 focus:border-ember focus:outline-none max-[359px]:pr-6 max-[359px]:pl-2.5 max-[359px]:text-sm sm:pr-10 sm:pl-3.5 sm:text-sm",
            value === "All" ? "border-line" : "border-ember"
          )}
        >
          <option value="All" className="bg-coal text-bone">
            {allLabel}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value} className="bg-coal text-bone">
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-ember max-[359px]:right-1.5 sm:right-3.5" />
      </div>
    </div>
  );
}
