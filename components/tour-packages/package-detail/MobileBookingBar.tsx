import React from "react";
import { ArrowDown, Tag } from "lucide-react";
import { formatInr } from "@/lib/format";
import type { PricingDisplay } from "@/lib/pricing-display";

interface MobileBookingBarProps {
  pricing: PricingDisplay;
  extraSavingsPaise: number;
  finalPricePaise: number;
  isHidden: boolean;
  onBookNow: () => void;
}

export default function MobileBookingBar({
  pricing,
  extraSavingsPaise,
  finalPricePaise,
  isHidden,
  onBookNow,
}: MobileBookingBarProps) {
  const hasExtraSavings = extraSavingsPaise > 0;
  const displayPricePaise = hasExtraSavings ? finalPricePaise : pricing.pricePaise;
  const showOriginal =
    pricing.originalPricePaise !== null && pricing.originalPricePaise > displayPricePaise;

  return (
    <aside
      aria-label="Mobile booking action bar"
      className={`lg:hidden print:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200/90 shadow-[0_-2px_15px_rgba(0,0,0,0.08)] px-4 py-2.5 flex items-center justify-between transition-all duration-300 ${
        isHidden ? "opacity-0 pointer-events-none translate-y-full" : "opacity-100 translate-y-0"
      }`}
    >
      <div className="flex flex-col min-w-0">
        <div className="flex items-center gap-1.5 leading-none mb-1">
          <span className="text-[10.5px] font-normal text-gray-500">Starting from</span>
          {showOriginal && (
            <span className="line-through text-gray-400 text-xs font-normal">
              {pricing.originalPriceFormatted}
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-lg font-semibold text-gray-900 leading-tight">
            {formatInr(displayPricePaise)}
          </span>
          <span className="text-[11px] text-gray-400 font-normal">
            {hasExtraSavings ? "total" : "/ person"}
          </span>
        </div>
        {hasExtraSavings ? (
          <div className="mt-1">
            <span className="badge-shine relative overflow-hidden inline-flex items-center gap-1 px-2.5 py-0.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[10px] font-medium shadow-2xs rounded-md">
              <Tag className="w-2.5 h-2.5 stroke-[2.2]" />
              <span>Save {formatInr(pricing.savePaise + extraSavingsPaise)}</span>
            </span>
          </div>
        ) : pricing.hasDiscount ? (
          <div className="mt-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-[10px] font-medium rounded-md">
              <Tag className="w-2.5 h-2.5 stroke-[2.2]" />
              <span>Save {pricing.saveFormatted}</span>
            </span>
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onBookNow}
        className="px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#00285C] active:scale-95 text-white font-medium text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ml-3 outline-none focus:outline-none"
      >
        <span>Book Now</span>
        <ArrowDown className="w-3.5 h-3.5 opacity-90" />
      </button>
    </aside>
  );
}
