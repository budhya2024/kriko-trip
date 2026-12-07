import React from "react";
import { Crown, Tag } from "lucide-react";
import { formatInr } from "@/lib/format";

interface BookingPriceBreakdownProps {
  travellersCount: number;
  estimatePaise: number;
  couponCode: string | null;
  couponDiscountPaise: number;
  loyaltyPointsUsed: number;
  loyaltyDiscountPaise: number;
  finalPricePaise: number;
}

export default function BookingPriceBreakdown({
  travellersCount,
  estimatePaise,
  couponCode,
  couponDiscountPaise,
  loyaltyPointsUsed,
  loyaltyDiscountPaise,
  finalPricePaise,
}: BookingPriceBreakdownProps) {
  const hasCoupon = couponCode !== null;
  const hasLoyalty = loyaltyDiscountPaise > 0;

  return (
    <div className="p-3 rounded-lg bg-gray-50 border border-gray-200/80 space-y-1.5 text-xs text-gray-700 animate-in fade-in duration-150">
      <div className="flex items-center justify-between">
        <span>
          Price ({travellersCount} {travellersCount === 1 ? "Traveller" : "Travellers"})
        </span>
        <span className="font-medium text-gray-500 line-through">{formatInr(estimatePaise)}</span>
      </div>

      {hasCoupon && (
        <div className="flex items-center justify-between text-emerald-700 font-semibold">
          <span className="flex items-center gap-1">
            <Tag className="w-3 h-3 text-emerald-600" />
            Coupon Savings ({couponCode})
          </span>
          <span>- {formatInr(couponDiscountPaise)}</span>
        </div>
      )}

      {hasLoyalty && (
        <div className="flex items-center justify-between text-amber-800 font-semibold">
          <span className="flex items-center gap-1">
            <Crown className="w-3.5 h-3.5 text-amber-600" />
            Loyalty Redeemed ({loyaltyPointsUsed.toLocaleString("en-IN")} pts)
          </span>
          <span>- {formatInr(loyaltyDiscountPaise)}</span>
        </div>
      )}

      {hasCoupon && hasLoyalty && (
        <div className="flex items-center justify-between text-gray-600 text-[11px] pt-0.5">
          <span>Total Savings</span>
          <span className="font-semibold text-emerald-700">
            - {formatInr(couponDiscountPaise + loyaltyDiscountPaise)}
          </span>
        </div>
      )}

      <div className="flex items-center justify-between pt-1.5 border-t border-gray-200 font-semibold text-gray-900 text-sm">
        <span>Effective Price</span>
        <span className="text-[#1877F2] font-extrabold text-base">{formatInr(finalPricePaise)}</span>
      </div>
    </div>
  );
}
