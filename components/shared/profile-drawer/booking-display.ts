import type { CustomerBooking } from "@/lib/api/contracts";
import { formatCompactDuration, formatInr, toPaise } from "@/lib/format";

export const BOOKING_FALLBACK_IMAGE = "/assets/images/banner-img1-7-2.webp";

export const TO_BE_CONFIRMED = "To be confirmed";

const PAYMENT_STATUS_LABELS: Record<CustomerBooking["paymentStatus"], string> = {
  paid: "Paid in Full",
  partially_paid: "Partly Paid",
  unpaid: "Payment Pending",
  refunded: "Refunded",
};

const PAYMENT_METHOD_LABELS: Record<CustomerBooking["paymentMethods"][number], string> = {
  cash: "Cash",
  upi: "UPI",
  bank_transfer: "Bank Transfer",
  card: "Card",
  cheque: "Cheque",
  other: "Other",
};

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_IN_MS = 86_400_000;

const dayMonthFormatter = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const dayMonthYearFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const VOUCHER_READY_STATUSES: ReadonlySet<CustomerBooking["rawStatus"]> = new Set(["confirmed", "completed"]);

export const formatRupees = (rupees: number): string => formatInr(toPaise(rupees));

const parseTravelDate = (value: string | null): Date | null =>
  value && ISO_DATE_PATTERN.test(value) ? new Date(`${value}T00:00:00Z`) : null;

export const formatTravelDates = (booking: CustomerBooking): string => {
  const start = parseTravelDate(booking.travelDate);
  if (!start) return booking.dates;
  const tripDays = booking.packageDays ?? 0;
  if (tripDays < 2) return dayMonthYearFormatter.format(start);
  const end = new Date(start.getTime() + (tripDays - 1) * DAY_IN_MS);
  const startFormatter =
    start.getUTCFullYear() === end.getUTCFullYear() ? dayMonthFormatter : dayMonthYearFormatter;
  return `${startFormatter.format(start)} - ${dayMonthYearFormatter.format(end)}`;
};

export const formatTripDuration = (booking: CustomerBooking): string =>
  booking.packageDays ? formatCompactDuration(booking.packageDays, booking.packageNights ?? 0) : booking.duration;

const countOf = (count: number, singular: string, plural: string): string =>
  `${count} ${count === 1 ? singular : plural}`;

export const formatTravellers = (booking: CustomerBooking): string => {
  const groups = [
    booking.adults ? countOf(booking.adults, "Adult", "Adults") : null,
    booking.children ? countOf(booking.children, "Child", "Children") : null,
    booking.infants ? countOf(booking.infants, "Infant", "Infants") : null,
    booking.seniors ? countOf(booking.seniors, "Senior", "Seniors") : null,
  ].filter((group): group is string => group !== null);
  return groups.length > 0 ? groups.join(", ") : countOf(booking.travellerCount, "Traveller", "Travellers");
};

export const paymentStatusLabel = (booking: CustomerBooking): string => {
  const status = PAYMENT_STATUS_LABELS[booking.paymentStatus];
  if (booking.paymentMethods.length === 0) return status;
  const methods = booking.paymentMethods.map((method) => PAYMENT_METHOD_LABELS[method]).join(" / ");
  return `${methods} (${status})`;
};

export const isVoucherReady = (booking: CustomerBooking): boolean => VOUCHER_READY_STATUSES.has(booking.rawStatus);

export const isConfirmed = (booking: CustomerBooking): boolean => booking.status === "Confirmed";

export const baseFareRupees = (booking: CustomerBooking): number =>
  booking.amount + (booking.loyaltyRedeemed?.discountAmount ?? 0);
