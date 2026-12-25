"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Crown,
  Download,
  Loader2,
  MapPin,
  Phone,
  Users,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import type { CustomerBooking } from "@/lib/api/contracts";
import { downloadMyBookingVoucher } from "@/lib/api/enquiries";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "../SettingsContext";
import DrawerNotice from "./DrawerNotice";
import {
  BOOKING_FALLBACK_IMAGE,
  TO_BE_CONFIRMED,
  baseFareRupees,
  formatRupees,
  formatTravelDates,
  formatTravellers,
  formatTripDuration,
  isConfirmed,
  isVoucherReady,
  paymentStatusLabel,
} from "./booking-display";

const VOUCHER_ERROR_MESSAGE = "We couldn't download your voucher. Please try again.";

interface TripSpecCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  truncateValue?: boolean;
}

function TripSpecCard({ icon: Icon, label, value, truncateValue = false }: TripSpecCardProps) {
  return (
    <div className="p-2.5 rounded-lg bg-white border border-gray-200/80 shadow-2xs space-y-1">
      <div className="flex items-center gap-1 text-gray-400 text-[10px]">
        <Icon className="w-3 h-3 text-[#1877F2]" />
        <span>{label}</span>
      </div>
      <div className={cn("font-bold text-gray-900 leading-tight text-[11px] sm:text-xs", truncateValue && "truncate")}>
        {value}
      </div>
    </div>
  );
}

interface BookingDetailsProps {
  booking: CustomerBooking;
  onBack: () => void;
}

export default function BookingDetails({ booking, onBack }: BookingDetailsProps) {
  const settings = useSiteSettings();
  const [isDownloading, setIsDownloading] = useState(false);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const canDownloadVoucher = isVoucherReady(booking);
  const whatsappNumber = settings.whatsappNumber || settings.supportPhone;
  const supportHref = `https://wa.me/${whatsappNumber.replace(/\D/g, "")}`;

  const handleDownloadVoucher = async () => {
    setVoucherError(null);
    setIsDownloading(true);
    try {
      await downloadMyBookingVoucher(booking.reference);
    } catch {
      setVoucherError(VOUCHER_ERROR_MESSAGE);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-3.5 animate-in fade-in duration-150">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1877F2] hover:text-[#00285C] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to All Bookings</span>
      </button>

      <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden bg-slate-900 text-white shadow-2xs">
        <Image
          src={booking.image || BOOKING_FALLBACK_IMAGE}
          alt={booking.packageTitle}
          fill
          sizes="(max-width: 640px) 100vw, 420px"
          className="object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between">
          <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-black/60 backdrop-blur-xs text-white">
            #{booking.bookingId}
          </span>
          <span
            className={cn(
              "px-2 py-0.5 rounded-md text-[10px] font-bold",
              isConfirmed(booking) ? "bg-emerald-500 text-white" : "bg-blue-600 text-white",
            )}
          >
            ✓ {booking.status}
          </span>
        </div>

        <div className="absolute bottom-2.5 left-2.5 right-2.5 text-left">
          <h3 className="text-sm sm:text-base font-bold text-white leading-snug drop-shadow-sm">
            {booking.packageTitle}
          </h3>
          <div className="flex items-center gap-1 text-xs text-gray-200 mt-1">
            <MapPin className="w-3 h-3 text-[#1877F2] shrink-0" />
            <span className="truncate">{booking.destination}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <TripSpecCard icon={Calendar} label="Travel Dates" value={formatTravelDates(booking)} />
        <TripSpecCard icon={Clock} label="Duration" value={formatTripDuration(booking)} />
        <TripSpecCard icon={Users} label="Travellers" value={formatTravellers(booking)} truncateValue />
        <TripSpecCard icon={Utensils} label="Meal Plan" value={booking.mealPlan || TO_BE_CONFIRMED} truncateValue />
      </div>

      <div className="p-3 rounded-lg bg-white border border-gray-200/80 shadow-2xs space-y-2 text-xs">
        <div>
          <span className="text-[10px] font-semibold text-gray-400 block uppercase tracking-wider">
            Hotel / Stay Category
          </span>
          <span className="font-bold text-gray-900 text-xs sm:text-[13px] mt-0.5 block">
            {booking.hotelCategory || TO_BE_CONFIRMED}
          </span>
        </div>
        <div className="pt-2 border-t border-gray-100">
          <span className="text-[10px] font-semibold text-gray-400 block uppercase tracking-wider">
            Pickup &amp; Departure
          </span>
          <span className="font-medium text-gray-700 text-xs mt-0.5 block">
            {booking.pickupPoint || TO_BE_CONFIRMED}
          </span>
        </div>
      </div>

      {booking.inclusions && booking.inclusions.length > 0 && (
        <div className="p-3 rounded-lg bg-white border border-gray-200/80 shadow-2xs space-y-2">
          <span className="text-xs font-bold text-gray-900 block">Included in this Booking</span>
          <ul className="space-y-1.5 text-xs text-gray-700">
            {booking.inclusions.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="p-3 rounded-lg bg-white border border-gray-200/80 shadow-2xs space-y-2 text-xs">
        <span className="text-xs font-semibold text-gray-900 block">Payment &amp; Rewards</span>

        <div className="flex items-center justify-between text-gray-600">
          <span>Base Package Fare</span>
          <span className="font-medium text-gray-700">{formatRupees(baseFareRupees(booking))}</span>
        </div>

        {booking.loyaltyRedeemed && (
          <div className="flex items-center justify-between text-amber-800 font-semibold bg-amber-50 px-2.5 py-1.5 rounded-md border border-amber-200/80">
            <div className="flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              <span>Loyalty Redeemed ({booking.loyaltyRedeemed.points.toLocaleString("en-IN")} pts)</span>
            </div>
            <span>- {formatRupees(booking.loyaltyRedeemed.discountAmount)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-gray-600 pt-0.5">
          <span className="font-semibold text-gray-800">Final Paid Amount</span>
          <span className="font-extrabold text-gray-900 text-sm">{formatRupees(booking.amount)}</span>
        </div>

        <div className="flex items-center justify-between text-gray-600">
          <span>Payment Status</span>
          <span className="text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md text-[11px]">
            {paymentStatusLabel(booking)}
          </span>
        </div>
      </div>

      {voucherError && <DrawerNotice tone="error" message={voucherError} />}

      <div className={cn("grid gap-2 pt-1", canDownloadVoucher ? "grid-cols-2" : "grid-cols-1")}>
        {canDownloadVoucher && (
          <button
            type="button"
            disabled={isDownloading}
            onClick={handleDownloadVoucher}
            className="py-2.5 px-3 rounded-lg bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 text-gray-600 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 text-gray-600" />
            )}
            <span>Download Voucher</span>
          </button>
        )}
        <a
          href={supportHref}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2.5 px-3 rounded-lg bg-[#1877F2] hover:bg-blue-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Phone className="w-3.5 h-3.5" />
          <span>Support</span>
        </a>
      </div>
    </div>
  );
}
