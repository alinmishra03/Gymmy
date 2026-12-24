import { cn } from "@/lib/cn";

export const inputClass =
  "h-12 w-full rounded-[3px] border border-line bg-coal px-3.5 text-sm text-bone placeholder:text-smoke transition-colors focus:border-ember focus:outline-none aria-[invalid=true]:border-red-400/70";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}

/** Label + control + inline error wrapper. Pass the control as children with the same id. */
export function Field({ id, label, error, hint, children, className, action }: FieldProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-bone">
          {label}
        </label>
        {action}
      </div>
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={id + "-error"} role="alert" className="mt-2 text-xs text-red-300">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-smoke">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };

export function Input({ invalid, className, id, ...rest }: InputProps) {
  return (
    <input
      id={id}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid && id ? id + "-error" : undefined}
      className={cn(inputClass, className)}
      {...rest}
    />
  );
}
