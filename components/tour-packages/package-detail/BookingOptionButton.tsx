import React from "react";
import { cn } from "@/lib/utils";

interface BookingOptionButtonProps {
  isSelected: boolean;
  onSelect: () => void;
  className?: string;
  children: React.ReactNode;
}

export function RadioDot({ isSelected, className }: { isSelected: boolean; className?: string }) {
  return (
    <div
      className={cn(
        "w-4.5 h-4.5 rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-all",
        isSelected ? "border-[#1877F2] bg-white shadow-2xs" : "border-gray-300 bg-white hover:border-gray-400",
        className,
      )}
    >
      {isSelected && <div className="w-2 h-2 rounded-full bg-[#1877F2]" />}
    </div>
  );
}

export default function BookingOptionButton({
  isSelected,
  onSelect,
  className,
  children,
}: BookingOptionButtonProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={onSelect}
      className={cn(
        "rounded-lg border text-left flex transition-colors cursor-pointer outline-none focus:outline-none",
        isSelected ? "border-[#1877F2] bg-blue-50/20" : "border-gray-200 hover:border-gray-300 bg-white",
        className,
      )}
    >
      {children}
    </button>
  );
}
