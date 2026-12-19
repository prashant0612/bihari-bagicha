import { inr } from "../utils/format";

export default function SettlementBreakdown({ entry }) {
  const amounts = [
    { label: "Sale", amount: entry.gross },
    { label: "Commission (10%)", amount: -entry.commission },
    { label: "Estimated gateway fee (online only)", amount: -entry.gatewayFee },
    { label: "Refund adjustment", amount: -entry.reversal },
    { label: "Payout recorded", amount: -(entry.payout?.amount ?? 0) },
    { label: "Remaining balance", amount: entry.remaining },
  ];

  return (
    <dl className="mt-3 divide-y divide-stone-100 text-sm">
      {amounts.map(({ label, amount }) => (
        <div key={label} className="flex justify-between gap-3 py-2">
          <dt className="text-stone-600">{label}</dt>
          <dd className="font-medium">{amount < 0 ? "−" : ""}{inr(Math.abs(amount) / 100)}</dd>
        </div>
      ))}
    </dl>
  );
}
