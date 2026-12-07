import React from "react";
import { Clock, Tag } from "lucide-react";
import type { PricingDisplay } from "@/lib/pricing-display";

interface BookingPriceCardProps {
  pricing: PricingDisplay;
  durationLabel: string;
}

export default function BookingPriceCard({ pricing, durationLabel }: BookingPriceCardProps) {
  if (pricing.hasDiscount) {
    return (
      <div className="rounded-xl border border-[#FDE68A] bg-[#FFFDF7] p-3.5 mb-4 flex items-center justify-between">
        <div className="flex flex-col items-start">
          <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1E293B] mb-2">
            <Clock className="w-3.5 h-3.5 text-[#1E293B] stroke-[2.2]" />
            <span>{durationLabel}</span>
          </div>
          <span className="badge-shine relative overflow-hidden inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-xs font-semibold rounded-full shadow-2xs">
            <Tag className="w-3.5 h-3.5 stroke-[2.2]" />
            <span>Save {pricing.saveFormatted}</span>
          </span>
        </div>

        <div className="flex flex-col text-right items-end">
          <div className="flex items-center justify-end gap-1.5 text-[11px] font-semibold text-[#475569] uppercase tracking-wide">
            <span>STARTING FROM</span>
            <span className="line-through text-slate-400 font-semibold">
              {pricing.originalPriceFormatted}
            </span>
          </div>
          <span className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-tight my-0.5">
            {pricing.priceFormatted}
          </span>
          <span className="text-xs font-medium text-[#64748B]">per person</span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 mb-4 flex items-center justify-between">
      <div className="flex flex-col items-start">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
          STANDARD RATE
        </span>
        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1E293B]">
          <Clock className="w-3.5 h-3.5 text-[#1E293B] stroke-[2.2]" />
          <span>{durationLabel}</span>
        </div>
      </div>
      <div className="flex flex-col text-right items-end">
        <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
          STARTING FROM
        </span>
        <span className="text-xl sm:text-2xl font-extrabold text-[#0F172A] leading-tight my-0.5">
          {pricing.priceFormatted}
        </span>
        <span className="text-xs font-medium text-[#64748B]">per person</span>
      </div>
    </div>
  );
}
