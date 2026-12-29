import { DEMO_PAYMENT_HISTORY } from "@core/data/dashboard-demo";
import { ConsoleScreen, PaymentStatusBadge, RecordList } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { Notice } from "@/components/ui";

export default function PaymentHistoryScreen() {
  return (
    <ConsoleScreen
      area="member"
      current="/dashboard/payments"
      title="Payment history"
      description="A record of trial periods and scheduled charges on your account."
    >
      <Panel title="Records" description={`${DEMO_PAYMENT_HISTORY.length} entries`}>
        <RecordList
          empty="There are no payment records yet."
          items={DEMO_PAYMENT_HISTORY.map((row) => ({
            id: row.id,
            title: row.planName,
            subtitle: row.reference,
            badge: <PaymentStatusBadge status={row.status} />,
            fields: [
              ["Date", row.dateLabel],
              ["Amount", row.amountLabel],
              ["Method", row.methodLabel],
            ],
          }))}
        />
      </Panel>
      <Notice>
        These are sample records. No payment method has been collected and no payment gateway is connected.
      </Notice>
    </ConsoleScreen>
  );
}
