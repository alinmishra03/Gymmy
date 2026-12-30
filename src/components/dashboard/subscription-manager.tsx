"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { ConsoleHeader, Panel } from "@/components/console/primitives";
import { SubscriptionStatusBadge } from "@/components/console/status";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  formatInrFromPaise,
  formatShortDate,
  mapBackendSubscriptionStatus,
  type MembershipPlanDto,
  type MembershipStateDto,
} from "@/core/models/member-api";
import { cn } from "@/lib/cn";
import { memberApi } from "@/lib/member-api";
import { getApiErrorMessage } from "@/lib/web-api";

export function SubscriptionManager() {
  const [membership, setMembership] = useState<MembershipStateDto | null>(null);
  const [selectedCode, setSelectedCode] = useState<MembershipPlanDto["code"]>("quarterly");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await memberApi.getMembership();
      setMembership(data);
      const currentCode = data.subscription?.planCode;
      if (currentCode === "monthly" || currentCode === "quarterly" || currentCode === "annual") {
        setSelectedCode(currentCode);
      } else if (data.plans[0]?.code) {
        setSelectedCode(data.plans[0].code);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load subscription details."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    memberApi
      .getMembership()
      .then((data) => {
        if (!active) return;
        setMembership(data);
        setError(null);
        const currentCode = data.subscription?.planCode;
        if (currentCode === "monthly" || currentCode === "quarterly" || currentCode === "annual") {
          setSelectedCode(currentCode);
        } else if (data.plans[0]?.code) {
          setSelectedCode(data.plans[0].code);
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load subscription details."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStartTrial = async () => {
    setActing(true);
    setError(null);
    setFeedback(null);
    try {
      await memberApi.startTrial();
      setFeedback("Your 7-day free trial is now active.");
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to activate trial."));
    } finally {
      setActing(false);
    }
  };

  const handleCancel = async () => {
    setActing(true);
    setError(null);
    setFeedback(null);
    try {
      await memberApi.cancelSubscription("Member requested cancellation from dashboard");
      setFeedback("Subscription cancellation recorded.");
      await load();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to cancel subscription."));
    } finally {
      setActing(false);
    }
  };

  const subscription = membership?.subscription ?? null;
  const statusBadge = mapBackendSubscriptionStatus(subscription?.status);
  const plans = membership?.plans ?? [];
  const canCancel = subscription?.status === "trialing" || subscription?.status === "active";

  return (
    <div className="space-y-8">
      <ConsoleHeader
        title="Subscription status"
        description="Your authoritative server-side entitlement, trial eligibility, and membership plans."
      />

      {error ? (
        <p role="alert" className="border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}
      {feedback ? (
        <p role="status" className="border border-ember/40 bg-ember/[0.08] px-4 py-3 text-sm text-bone">
          {feedback}
        </p>
      ) : null}

      {loading && !membership ? (
        <div className="h-64 animate-pulse border hairline bg-coal" />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_1.3fr]">
          <Panel title="Current membership" action={<SubscriptionStatusBadge status={statusBadge} />}>
            <p className="display text-4xl text-bone sm:text-5xl">
              {subscription?.planName ?? (membership?.entitlement.state === "restricted" ? "Verification required" : "Free tier")}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-fog">
              Entitlement state:{" "}
              <span className="font-mono text-bone">{membership?.entitlement.state ?? "free"}</span>
            </p>
            <dl className="mt-6 space-y-3 border-y hairline py-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-fog">Billing gateway</dt>
                <dd className="text-bone">
                  {membership?.billing.available ? "Razorpay active" : "Razorpay not configured"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-fog">Trial status</dt>
                <dd className="text-bone">
                  {subscription?.trialEndsAt
                    ? `Ends ${formatShortDate(subscription.trialEndsAt)}`
                    : membership?.trial.used
                      ? "Used"
                      : membership?.trial.eligible
                        ? `Eligible (${membership.trial.trialDays} days)`
                        : membership?.trial.ineligibleReason ?? "Unavailable"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-fog">Current period end</dt>
                <dd className="text-bone">{formatShortDate(subscription?.currentPeriodEnd)}</dd>
              </div>
            </dl>
            <div className="mt-6 flex flex-wrap gap-3">
              {membership?.trial.eligible ? (
                <Button size="sm" onClick={() => void handleStartTrial()} disabled={acting}>
                  {acting ? "Activating…" : "Start 7-day free trial"}
                </Button>
              ) : null}
              {canCancel ? (
                <Button variant="outline" size="sm" onClick={() => void handleCancel()} disabled={acting}>
                  {acting ? "Updating…" : subscription?.status === "trialing" ? "Cancel trial" : "Cancel subscription"}
                </Button>
              ) : null}
              <ButtonLink href={`/checkout?plan=${selectedCode}`} variant="outline" size="sm">
                Open checkout
              </ButtonLink>
            </div>
          </Panel>

          <Panel title="Available plans" description="Published server pricing tiers">
            {plans.length === 0 ? (
              <p className="py-6 text-sm text-fog">
                No membership plans have been published by administrators yet.
              </p>
            ) : (
              <div className="space-y-3">
                {plans.map((option) => {
                  const selected = option.code === selectedCode;
                  return (
                    <label
                      key={option.id}
                      className={cn(
                        "flex cursor-pointer gap-4 border p-4 transition-colors sm:p-5",
                        selected ? "border-ember bg-graphite" : "border-line hover:border-bone/30"
                      )}
                    >
                      <input
                        type="radio"
                        name="plan"
                        checked={selected}
                        onChange={() => setSelectedCode(option.code)}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border",
                          selected ? "border-ember bg-ember text-ink" : "border-smoke"
                        )}
                      >
                        {selected ? <Check className="size-3" strokeWidth={3} /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                          <span className="text-base font-semibold text-bone">
                            {option.name}{" "}
                            <span className="font-normal text-smoke">· {option.intervalMonths} mo</span>
                          </span>
                          <span className="font-display text-xl font-bold text-bone uppercase">
                            {formatInrFromPaise(option.amountPaise)}
                          </span>
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-fog">{option.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
