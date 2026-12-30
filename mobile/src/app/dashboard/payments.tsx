import { useEffect, useState } from "react";
import { formatInrFromPaise, formatShortDate, type PaymentDto } from "@core/models/member-api";
import { ConsoleScreen, PaymentStatusBadge, RecordList } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { AppText } from "@/components/typography";
import { Notice } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export default function PaymentHistoryScreen() {
  const { signedIn } = useAuth();
  const [payments, setPayments] = useState<PaymentDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    mobileApi
      .listPayments()
      .then((res) => {
        if (active) {
          setPayments(res.payments);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(getMobileErrorMessage(err, "Unable to load payment history."));
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

  return (
    <ConsoleScreen
      current="/dashboard/payments"
      title="Payment history"
      description="Read-only record of verified transactions on your account."
    >
      {error ? (
        <AppText accessibilityRole="alert" style={{ color: colors.danger }}>
          {error}
        </AppText>
      ) : null}
      <Panel title="Transactions" description={`${payments.length} entries`}>
        <RecordList
          empty="No payment transactions have been recorded yet."
          items={payments.map((row) => ({
            id: row.id,
            title: row.planName ?? row.planCode ?? "Membership",
            subtitle: row.providerPaymentId ?? row.providerOrderId ?? row.id,
            badge: <PaymentStatusBadge status={row.status} />,
            fields: [
              ["Date", formatShortDate(row.capturedAt ?? row.createdAt)],
              ["Amount", formatInrFromPaise(row.amountPaise)],
              ["Method", row.method ?? row.provider],
            ],
          }))}
        />
      </Panel>
      <Notice>Payment history is read-only in the mobile app.</Notice>
    </ConsoleScreen>
  );
}
