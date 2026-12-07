"use client";

import React from "react";
import { CheckCircle2, Percent, Tag, Ticket, XCircle } from "lucide-react";
import { couponOfferLabel, type PublicCoupon } from "@/lib/coupons";
import { formatInr } from "@/lib/format";
import type { AppliedCoupon } from "../types";

interface BookingCouponFieldProps {
  appliedCoupon: AppliedCoupon | null;
  couponInput: string;
  couponError: string;
  couponDiscountPaise: number;
  isValidating: boolean;
  publicCoupons: PublicCoupon[];
  onChangeInput: (value: string) => void;
  onApply: (code?: string) => void;
  onRemove: () => void;
}

export default function BookingCouponField({
  appliedCoupon,
  couponInput,
  couponError,
  couponDiscountPaise,
  isValidating,
  publicCoupons,
  onChangeInput,
  onApply,
  onRemove,
}: BookingCouponFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label htmlFor="enquiry-coupon" className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
          <Ticket className="w-3.5 h-3.5 text-[#1877F2]" />
          <span>Have a Coupon Code?</span>
        </label>
        {appliedCoupon && (
          <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Applied
          </span>
        )}
      </div>

      {appliedCoupon ? (
        <div className="p-2.5 rounded-lg bg-emerald-50/90 border border-emerald-200 flex items-center justify-between text-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Percent className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-mono font-semibold text-emerald-900 text-xs">
                  {appliedCoupon.code}
                </span>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-200/80 px-1.5 py-0.5 rounded">
                  {appliedCoupon.discountText}
                </span>
              </div>
              <span className="text-[11px] text-emerald-700 font-medium block truncate">
                {formatInr(couponDiscountPaise)} discount applied!
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onRemove}
            className="text-[11px] font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer shrink-0 ml-2"
          >
            Remove
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          <div className="relative flex items-center h-[46px] rounded-lg border border-gray-300 focus-within:border-[#1877F2] bg-white transition-colors overflow-hidden">
            <div className="pl-3 pr-2 text-gray-400 shrink-0">
              <Tag className="w-4 h-4" />
            </div>
            <input
              id="enquiry-coupon"
              type="text"
              value={couponInput}
              onChange={(e) => onChangeInput(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onApply();
                }
              }}
              placeholder="ENTER COUPON CODE"
              className="w-full text-xs sm:text-sm font-mono tracking-wider font-semibold text-gray-800 placeholder:text-gray-400 placeholder:font-normal placeholder:tracking-normal outline-none bg-transparent min-w-0"
            />
            <button
              type="button"
              onClick={() => onApply()}
              disabled={!couponInput.trim() || isValidating}
              className="px-4 py-2 mr-1.5 rounded-md bg-[#1877F2] hover:bg-[#00285C] active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
            >
              {isValidating ? "Validating..." : "Apply"}
            </button>
          </div>

          {couponError && (
            <p className="text-[11px] text-red-600 font-medium pl-1 flex items-center gap-1">
              <XCircle className="w-3 h-3 shrink-0" />
              <span>{couponError}</span>
            </p>
          )}

          {publicCoupons.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className="text-[10px] text-gray-400 font-medium">Offers:</span>
              {publicCoupons.map((coupon) => (
                <button
                  key={coupon.code}
                  type="button"
                  onClick={() => onApply(coupon.code)}
                  disabled={isValidating}
                  className="text-[10px] font-mono font-semibold text-[#1877F2] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 px-2 py-0.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-50"
                >
                  <span>{coupon.code}</span>
                  <span className="text-gray-500 font-normal">({couponOfferLabel(coupon)})</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
