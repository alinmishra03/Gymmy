"use client";

import { useEffect, useState } from "react";
import { DataTable } from "@/components/console/data-table";
import { ConsoleHeader, Panel } from "@/components/console/primitives";
import { PaymentStatusBadge, TwoLine } from "@/components/console/status";
import {
  formatInrFromPaise,
  formatShortDate,
  type PaymentDto,
} from "@/core/models/member-api";
import { memberApi } from "@/lib/member-api";
import { getApiErrorMessage } from "@/lib/web-api";

export function PaymentsHistoryClient() {
  const [payments, setPayments] = useState<PaymentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    memberApi
      .listPayments()
      .then((res) => {
        if (active) {
          setPayments(res.payments);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err, "Unable to load payment history."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-8">
      <ConsoleHeader
        title="Payment history"
        description="Server-verified charges, captures, failures, and refunds on your member account."
      />
      {error ? (
        <p role="alert" className="border border-red-400/40 bg-red-950/30 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}
      <Panel title="Transactions" description={loading ? "Loading…" : `${payments.length} entries`} flush>
        <DataTable
          caption="Payment history"
          empty={loading ? "Loading payment records…" : "No payment transactions have been recorded yet."}
          rows={payments}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "plan",
              header: "Plan",
              primary: true,
              cell: (row) => (
                <TwoLine
                  title={row.planName ?? row.planCode ?? "Membership"}
                  subtitle={row.providerPaymentId ?? row.providerOrderId ?? row.id}
                />
              ),
            },
            { key: "date", header: "Date", cell: (row) => formatShortDate(row.capturedAt ?? row.createdAt) },
            { key: "method", header: "Method", cell: (row) => row.method ?? row.provider },
            {
              key: "amount",
              header: "Amount",
              cell: (row) => <span className="text-bone">{formatInrFromPaise(row.amountPaise)}</span>,
            },
            {
              key: "status",
              header: "Status",
              align: "right",
              cell: (row) => <PaymentStatusBadge status={row.status} />,
            },
          ]}
        />
      </Panel>
    </div>
  );
}
