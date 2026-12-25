import Image from "next/image";
import { Calendar, ChevronRight, MapPin } from "lucide-react";
import type { CustomerBooking } from "@/lib/api/contracts";
import { cn } from "@/lib/utils";
import { BOOKING_FALLBACK_IMAGE, formatRupees, formatTravelDates, isConfirmed } from "./booking-display";

interface BookingListCardProps {
  booking: CustomerBooking;
  onSelect: () => void;
}

export default function BookingListCard({ booking, onSelect }: BookingListCardProps) {
  return (
    <div
      onClick={onSelect}
      className="p-3.5 rounded-lg bg-white border border-gray-200/80 shadow-2xs transition-all cursor-pointer space-y-2.5 group"
    >
      <div className="flex items-start gap-3">
        <div className="relative w-16 h-16 rounded-md overflow-hidden bg-gray-100 shrink-0">
          <Image
            src={booking.image || BOOKING_FALLBACK_IMAGE}
            alt={booking.packageTitle}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-mono text-gray-400">#{booking.bookingId}</span>
            <span
              className={cn(
                "px-2 py-0.5 rounded-md text-[10px] font-semibold",
                isConfirmed(booking) ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700",
              )}
            >
              {booking.status}
            </span>
          </div>

          <h4 className="text-xs sm:text-sm font-semibold text-gray-900 truncate mt-0.5 group-hover:text-[#1877F2] transition-colors">
            {booking.packageTitle}
          </h4>

          <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mt-0.5">
            <MapPin className="w-3 h-3 text-[#1877F2] shrink-0" />
            <span className="truncate">{booking.destination}</span>
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-600">
        <div className="flex items-center gap-1 text-gray-500">
          <Calendar className="w-3 h-3 text-gray-400" />
          <span>{formatTravelDates(booking)}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="font-bold text-gray-900">{formatRupees(booking.amount)}</span>
          <span className="text-[#1877F2] font-semibold text-xs flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
            Details <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}
