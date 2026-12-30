import { Badge } from "@/components/ui/badge";
import { SubscriptionStatus } from "@/core/models/subscription";

const SUBSCRIPTION_TONES: Record<SubscriptionStatus, "ember" | "positive" | "caution" | "muted"> = {
  trialing: "ember",
  active: "positive",
  paused: "caution",
  cancelled: "muted",
  none: "muted",
};

const SUBSCRIPTION_LABELS: Record<SubscriptionStatus, string> = {
  trialing: "Trialing",
  active: "Active",
  paused: "Paused",
  cancelled: "Cancelled",
  none: "No plan",
};

export function SubscriptionStatusBadge({ status }: { status: SubscriptionStatus }) {
  return <Badge tone={SUBSCRIPTION_TONES[status]}>{SUBSCRIPTION_LABELS[status]}</Badge>;
}

const PAYMENT_TONES: Record<string, "ember" | "positive" | "caution" | "muted" | "neutral"> = {
  captured: "positive",
  authorized: "caution",
  created: "caution",
  failed: "muted",
  refunded: "neutral",
  partially_refunded: "neutral",
  "Trial Period": "ember",
  Scheduled: "caution",
  Refunded: "muted",
  "Sample Record": "neutral",
};

export function PaymentStatusBadge({ status }: { status: string }) {
  return <Badge tone={PAYMENT_TONES[status] ?? "neutral"}>{status}</Badge>;
}

export function TwoLine({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <span className="block min-w-0">
      <span className="block font-medium text-bone">{title}</span>
      {subtitle ? <span className="block truncate text-xs text-smoke">{subtitle}</span> : null}
    </span>
  );
}
