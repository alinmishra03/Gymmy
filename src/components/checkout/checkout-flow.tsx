"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, CheckCircle2, CreditCard, Lock, MailWarning } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { DEFAULT_PRICING_CONFIG } from "@/core/config/pricing";
import { formatInrFromPaise, type MembershipStateDto } from "@/core/models/member-api";
import { formatPlanPrice, formatPlanPriceWithDuration, getPlanById } from "@/core/logic/subscription";
import { PlanId } from "@/core/models/subscription";
import { cn } from "@/lib/cn";
import { memberApi } from "@/lib/member-api";
import { useHydrated, useSession } from "@/lib/use-session";
import { getApiErrorMessage } from "@/lib/web-api";

export function CheckoutFlow() {
  const params = useSearchParams();
  const session = useSession();
  const hydrated = useHydrated();
  const fallbackPlan = DEFAULT_PRICING_CONFIG.find((plan) => plan.featured) ?? DEFAULT_PRICING_CONFIG[0];
  const initial = getPlanById(DEFAULT_PRICING_CONFIG, params.get("plan")) ?? fallbackPlan;
  const [planId, setPlanId] = useState<PlanId>(initial.id);
  const [membership, setMembership] = useState<MembershipStateDto | null>(null);
  const [loadingState, setLoadingState] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedMessage, setConfirmedMessage] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<{
    providerOrderId: string;
    planName: string;
    amountPaise: number;
  } | null>(null);

  useEffect(() => {
    if (!session.isAuthenticated || session.user?.role !== "member") return;
    let active = true;
    memberApi
      .getMembership()
      .then((data) => {
        if (active) {
          setMembership(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoadingState(false);
      });
    return () => {
      active = false;
    };
  }, [session.isAuthenticated, session.user?.role]);

  if (!hydrated || session.loading) {
    return <div className="h-80 animate-pulse border hairline bg-coal" aria-hidden />;
  }

  if (!session.isAuthenticated) {
    const next = encodeURIComponent("/checkout?plan=" + planId);
    return (
      <div className="mx-auto max-w-xl border hairline bg-coal p-6 text-center sm:p-10">
        <Lock aria-hidden className="mx-auto size-8 text-ember" />
        <h2 className="display mt-5 text-4xl text-bone sm:text-5xl">Log in to continue</h2>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-fog">
          You need a Gymmy member account before starting a free trial or choosing a subscription.
        </p>
        <div className="mt-8 grid gap-3 xs:grid-cols-2">
          <ButtonLink href={"/login?next=" + next}>Login</ButtonLink>
          <ButtonLink href={"/register?next=" + next} variant="outline">
            Create account
          </ButtonLink>
        </div>
      </div>
    );
  }

  if (confirmedMessage) {
    return (
      <div className="mx-auto max-w-xl border hairline bg-coal p-6 text-center sm:p-10" role="status">
        <CheckCircle2 aria-hidden className="mx-auto size-10 text-ember" />
        <h2 className="display mt-5 text-4xl text-bone sm:text-5xl">Membership updated</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-fog">{confirmedMessage}</p>
        <div className="mt-8 grid gap-3 xs:grid-cols-2">
          <ButtonLink href="/dashboard/subscription">View subscription</ButtonLink>
          <ButtonLink href="/programs" variant="outline">
            Browse programs
          </ButtonLink>
        </div>
      </div>
    );
  }

  const backendPlans = membership?.plans ?? [];
  const selectedBackendPlan = backendPlans.find((item) => item.code === planId);
  const staticPlan = getPlanById(DEFAULT_PRICING_CONFIG, planId) ?? fallbackPlan;
  const trialEligible = membership?.trial.eligible ?? false;
  const canCheckout = membership?.entitlement.canCheckout ?? false;
  const billingAvailable = membership?.billing.available ?? false;

  const handleStartTrial = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await memberApi.startTrial();
      setConfirmedMessage("Your 7-day free trial is now active. Enjoy full trial access across programs and nutrition guides.");
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to activate trial."));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaidCheckout = async () => {
    setError(null);
    setPendingOrder(null);
    setSubmitting(true);
    try {
      const order = await memberApi.createCheckoutOrder(planId);
      setPendingOrder({
        providerOrderId: order.providerOrderId,
        planName: order.planName,
        amountPaise: order.amountPaise,
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to start paid checkout right now."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-12">
      <div>
        {session.restrictedSession ? (
          <div className="mb-6 flex gap-4 border border-ember/40 bg-ember/[0.08] p-5 text-sm text-fog">
            <MailWarning aria-hidden className="mt-0.5 size-5 shrink-0 text-ember" />
            <p>
              <strong className="font-semibold text-bone">Email verification required: </strong>
              Verify your email address before activating a free trial or starting paid checkout.
            </p>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="mb-6 border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
            {error}
          </p>
        ) : null}

        {pendingOrder ? (
          <div role="status" className="mb-6 border border-ember/40 bg-ember/[0.08] p-5 text-sm text-fog">
            <p className="font-semibold text-bone">Payment order created — awaiting server verification</p>
            <p className="mt-1">
              Order <span className="font-mono text-bone">{pendingOrder.providerOrderId}</span> for{" "}
              <span className="text-bone">{pendingOrder.planName}</span> (
              <span className="text-bone">{formatInrFromPaise(pendingOrder.amountPaise)}</span>) is pending.
              Paid membership activates only after Razorpay Checkout verification is confirmed by the backend.
            </p>
          </div>
        ) : null}

        <fieldset>
          <legend className="display text-3xl text-bone">1. Choose your plan</legend>
          <div className="mt-5 space-y-3">
            {DEFAULT_PRICING_CONFIG.map((option) => {
              const livePlan = backendPlans.find((item) => item.code === option.id);
              const selected = option.id === planId;
              return (
                <label
                  key={option.id}
                  className={cn(
                    "flex cursor-pointer items-center gap-4 border p-4 transition-colors sm:p-5",
                    selected ? "border-ember bg-graphite" : "border-line bg-coal hover:border-bone/30"
                  )}
                >
                  <input
                    type="radio"
                    name="plan"
                    value={option.id}
                    checked={selected}
                    onChange={() => setPlanId(option.id)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember",
                      selected ? "border-ember bg-ember text-ink" : "border-smoke"
                    )}
                  >
                    {selected ? <Check className="size-3" strokeWidth={3} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-bone">{livePlan?.name ?? option.name}</span>
                    <span className="block text-xs text-fog">{option.durationLabel}</span>
                  </span>
                  <span className="text-right font-display text-xl font-bold text-bone uppercase">
                    {livePlan ? formatInrFromPaise(livePlan.amountPaise) : formatPlanPrice(option)}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-10">
          <h2 className="display text-3xl text-bone">2. Billing status</h2>
          <div className="mt-5 flex gap-4 border border-dashed border-line bg-coal p-5">
            <CreditCard aria-hidden className="mt-0.5 size-5 shrink-0 text-smoke" />
            <p className="text-sm leading-relaxed text-fog">
              {billingAvailable ? (
                <>
                  <strong className="font-semibold text-bone">Razorpay checkout enabled. </strong>
                  You can start an eligible free trial or create a payment order below.
                </>
              ) : (
                <>
                  <strong className="font-semibold text-bone">Paid gateway not configured yet. </strong>
                  Eligible verified members can activate a 7-day free trial immediately. Online card/UPI payment collection is inactive until Razorpay keys are configured on the server.
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      <aside className="self-start border hairline bg-coal p-6 sm:p-8 lg:sticky lg:top-24">
        <h2 className="eyebrow text-smoke">Order summary</h2>
        <p className="display mt-4 text-4xl text-bone">{selectedBackendPlan?.name ?? staticPlan.name}</p>
        <p className="mt-2 text-sm leading-relaxed text-fog">{selectedBackendPlan?.description ?? staticPlan.tagline}</p>
        <dl className="mt-6 space-y-3 border-y hairline py-5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Account</dt>
            <dd className="min-w-0 truncate text-bone">{session.user?.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Billing period</dt>
            <dd className="text-bone">{staticPlan.durationLabel}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Free trial</dt>
            <dd className="text-bone">{selectedBackendPlan?.trialDays ?? staticPlan.trialDays} days</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-fog">Plan price</dt>
            <dd className="text-right text-bone">
              {selectedBackendPlan
                ? `${formatInrFromPaise(selectedBackendPlan.amountPaise)} / ${staticPlan.durationLabel.toLowerCase()}`
                : formatPlanPriceWithDuration(staticPlan)}
            </dd>
          </div>
        </dl>
        <div className="mt-6 space-y-3">
          {trialEligible ? (
            <Button size="lg" className="w-full" onClick={handleStartTrial} disabled={submitting || loadingState}>
              {submitting ? "Activating trial…" : "Start 7-day free trial"}
            </Button>
          ) : (
            <Button
              size="lg"
              className="w-full"
              onClick={handlePaidCheckout}
              disabled={submitting || loadingState || !canCheckout || !billingAvailable}
            >
              {submitting ? "Preparing order…" : billingAvailable ? "Proceed to payment" : "Online payment unavailable"}
            </Button>
          )}
          {!trialEligible && membership?.trial.ineligibleReason ? (
            <p className="text-xs leading-relaxed text-fog">{membership.trial.ineligibleReason}</p>
          ) : null}
        </div>
        <p className="mt-5 text-xs text-smoke">
          Manage existing billing in{" "}
          <Link href="/dashboard/subscription" className="text-fog underline underline-offset-4 hover:text-bone">
            Subscription settings
          </Link>
          .
        </p>
      </aside>
    </div>
  );
}
