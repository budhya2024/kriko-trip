import { Receipt, RotateCcw, Wallet } from "lucide-react";
import type {
  CustomerBookingPayments,
  CustomerPaymentPlanItem,
  CustomerPaymentReceipt,
} from "@/lib/api/contracts";
import { formatDate, formatInr } from "@/lib/format";

type PaymentStatus = CustomerBookingPayments["paymentStatus"];
type PlanItemStatus = CustomerPaymentPlanItem["status"];
type PaymentMethod = CustomerPaymentReceipt["method"];

const PAYMENT_STATUS_BADGES: Record<PaymentStatus, { label: string; className: string }> = {
  unpaid: { label: "Unpaid", className: "bg-amber-50 text-amber-700 border border-amber-200" },
  partially_paid: { label: "Partly paid", className: "bg-sky-50 text-sky-700 border border-sky-200" },
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700 border border-emerald-200" },
  refunded: { label: "Refunded", className: "bg-rose-50 text-rose-700 border border-rose-200" },
};

const PLAN_STATUS_BADGES: Record<PlanItemStatus, { label: string; className: string }> = {
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700" },
  partly_paid: { label: "Partly paid", className: "bg-sky-50 text-sky-700" },
  overdue: { label: "Overdue", className: "bg-rose-50 text-rose-700" },
  due: { label: "Due", className: "bg-amber-50 text-amber-700" },
  upcoming: { label: "Upcoming", className: "bg-gray-100 text-gray-600" },
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  upi: "UPI",
  bank_transfer: "Bank transfer",
  card: "Card",
  cheque: "Cheque",
  other: "Other",
};

function getPlanDueText(item: CustomerPaymentPlanItem): string {
  switch (item.dueOn) {
    case "trip_start":
      return "Due at trip start";
    case "trip_end":
      return "Due at trip end";
    case "date":
      return item.dueDate ? `Due ${formatDate(item.dueDate)}` : "Due date to be confirmed";
  }
}

function PaymentPlanRow({ item }: { item: CustomerPaymentPlanItem }) {
  const badge = PLAN_STATUS_BADGES[item.status];
  return (
    <li className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <span className="font-semibold text-gray-800 block truncate">{item.label}</span>
        <span className="text-[10px] text-gray-500">{getPlanDueText(item)}</span>
      </div>
      <div className="flex flex-col items-end gap-0.5 shrink-0">
        <span className="font-semibold text-gray-900">{formatInr(item.amountPaise)}</span>
        <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-semibold ${badge.className}`}>
          {badge.label}
        </span>
      </div>
    </li>
  );
}

function PaymentReceiptRow({ receipt }: { receipt: CustomerPaymentReceipt }) {
  const isRefund = receipt.kind === "refund";
  const Icon = isRefund ? RotateCcw : Receipt;
  return (
    <li className="flex items-start justify-between gap-2">
      <div className="flex items-start gap-2 min-w-0">
        <Icon className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isRefund ? "text-rose-600" : "text-emerald-600"}`} />
        <div className="min-w-0">
          <span className="font-mono font-semibold text-gray-800 block truncate">
            {receipt.receiptNumber}
          </span>
          <span className="text-[10px] text-gray-500 block">
            {formatDate(receipt.receivedAt)} · {isRefund ? "Refund" : "Payment"} ·{" "}
            {PAYMENT_METHOD_LABELS[receipt.method]}
          </span>
          <span className="text-[10px] text-gray-500 block truncate">
            {isRefund ? "Refunded by" : "Received by"} {receipt.receivedBy}
          </span>
        </div>
      </div>
      <span className={`font-semibold shrink-0 ${isRefund ? "text-rose-700" : "text-emerald-700"}`}>
        {isRefund ? "- " : ""}
        {formatInr(receipt.amountPaise)}
      </span>
    </li>
  );
}

export default function BookingPaymentsCard({ payments }: { payments: CustomerBookingPayments }) {
  const statusBadge = PAYMENT_STATUS_BADGES[payments.paymentStatus];

  return (
    <div className="p-3 rounded-lg bg-white border border-gray-200/80 shadow-2xs space-y-2 text-xs">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-gray-900">
          <Wallet className="w-3.5 h-3.5 text-[#1877F2]" />
          <span>Payments</span>
        </span>
        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${statusBadge.className}`}>
          {statusBadge.label}
        </span>
      </div>

      <div className="flex items-center justify-between text-gray-600">
        <span>Price</span>
        {payments.finalPricePaise === null ? (
          <span className="font-medium text-amber-700">Price being finalised</span>
        ) : (
          <span className="font-semibold text-gray-900">{formatInr(payments.finalPricePaise)}</span>
        )}
      </div>

      <div className="flex items-center justify-between text-gray-600">
        <span>Paid</span>
        <span className="font-semibold text-emerald-700">{formatInr(payments.receivedPaise)}</span>
      </div>

      {payments.balancePaise !== null && (
        <div className="flex items-center justify-between pt-1.5 border-t border-gray-100">
          <span className="font-semibold text-gray-800">Balance Due</span>
          <span className="font-extrabold text-gray-900 text-sm">{formatInr(payments.balancePaise)}</span>
        </div>
      )}

      {payments.plan.length > 0 && (
        <div className="pt-2 border-t border-gray-100 space-y-1.5">
          <span className="text-[10px] font-semibold text-gray-400 block uppercase tracking-wider">
            Payment Plan
          </span>
          <ul className="space-y-2">
            {payments.plan.map((item, index) => (
              <PaymentPlanRow key={`${index}-${item.label}`} item={item} />
            ))}
          </ul>
        </div>
      )}

      {payments.receipts.length > 0 && (
        <div className="pt-2 border-t border-gray-100 space-y-1.5">
          <span className="text-[10px] font-semibold text-gray-400 block uppercase tracking-wider">
            Receipts
          </span>
          <ul className="space-y-2">
            {payments.receipts.map((receipt) => (
              <PaymentReceiptRow key={receipt.receiptNumber} receipt={receipt} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
