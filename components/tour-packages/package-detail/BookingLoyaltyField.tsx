"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Crown } from "lucide-react";
import { fromPaise } from "@/lib/format";

const formatRupees = (paise: number) => `₹${fromPaise(paise).toLocaleString("en-IN")}`;

interface BookingLoyaltyFieldProps {
  isSignedIn: boolean;
  isApplied: boolean;
  availablePoints: number;
  pointValuePaise: number;
  pointsUsed: number;
  discountPaise: number;
  onApply: () => void;
  onRemove: () => void;
}

export default function BookingLoyaltyField({
  isSignedIn,
  isApplied,
  availablePoints,
  pointValuePaise,
  pointsUsed,
  discountPaise,
  onApply,
  onRemove,
}: BookingLoyaltyFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
          <Crown className="w-3.5 h-3.5 text-amber-500" />
          <span>Kriko Loyalty Points</span>
        </span>
        {isApplied && discountPaise > 0 && (
          <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Redeemed
          </span>
        )}
      </div>

      {!isSignedIn ? (
        <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-600 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-amber-500 shrink-0" />
            <span className="text-[11px]">Sign in to use your loyalty points</span>
          </div>
          <Link
            href="/login"
            className="text-[11px] font-semibold text-[#1877F2] hover:underline shrink-0 ml-2"
          >
            Sign In
          </Link>
        </div>
      ) : isApplied ? (
        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 flex items-center justify-between text-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center shrink-0">
              <Crown className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <div className="min-w-0">
              <span className="font-semibold text-amber-950 text-xs block">
                {pointsUsed.toLocaleString("en-IN")} Points Redeemed
              </span>
              <span className="text-[11px] text-amber-800 font-medium block truncate">
                Instant loyalty cashback applied!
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
        <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/80 transition-all">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <Crown className="w-3.5 h-3.5 stroke-[2.2]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold text-gray-900">
                    {availablePoints.toLocaleString("en-IN")} Points
                  </span>
                  {availablePoints > 0 && (
                    <span className="text-[10px] font-semibold text-amber-800 bg-amber-200/80 px-1.5 py-0.5 rounded">
                      {formatRupees(availablePoints * pointValuePaise)} OFF
                    </span>
                  )}
                </div>
                <p className="text-[10.5px] text-gray-500 truncate">
                  1 pt = {formatRupees(pointValuePaise)} instant discount on this booking
                </p>
              </div>
            </div>
            {availablePoints > 0 && (
              <button
                type="button"
                onClick={onApply}
                className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-semibold transition-all cursor-pointer shrink-0 shadow-2xs"
              >
                Apply
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
