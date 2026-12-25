import React from "react";
import { Minus, Plus } from "lucide-react";
import type { EnquiryDurationPreference, EnquiryItineraryStyle, EnquiryTravelMode } from "@/lib/api/contracts";
import type { TravellerCounts, TravellerGroupId } from "../types";
import BookingOptionButton, { RadioDot } from "./BookingOptionButton";
import {
  DURATION_OPTIONS,
  ITINERARY_STYLE_OPTIONS,
  TRAVELLER_GROUPS,
  TRAVEL_MODE_OPTIONS,
  countTravellers,
} from "./booking-wizard-options";

const STEP_HEADING_CLASS = "text-xs sm:text-sm font-semibold text-gray-800";

interface DurationStepProps {
  selected: EnquiryDurationPreference;
  suggested: EnquiryDurationPreference | undefined;
  onSelect: (duration: EnquiryDurationPreference) => void;
}

export function BookingDurationStep({ selected, suggested, onSelect }: DurationStepProps) {
  return (
    <div className="space-y-3">
      <div>
        <h4 className={`${STEP_HEADING_CLASS} mb-2`}>How long are you planning to travel for?</h4>
        <div role="radiogroup" className="space-y-2">
          {DURATION_OPTIONS.map(({ id, label }) => {
            const isSelected = selected === id;
            return (
              <BookingOptionButton
                key={id}
                isSelected={isSelected}
                onSelect={() => onSelect(id)}
                className="w-full py-2.5 px-3 items-center justify-between"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <RadioDot isSelected={isSelected} />
                  <span className="text-xs sm:text-sm text-gray-800 font-normal">{label}</span>
                </div>
                {suggested === id && (
                  <span className="text-[9.5px] font-bold text-emerald-700 uppercase tracking-wider shrink-0 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                    Suggested
                  </span>
                )}
              </BookingOptionButton>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface TravellerCounterProps {
  label: string;
  ageRange: string;
  count: number;
  onChange: (count: number) => void;
}

function TravellerCounter({ label, ageRange, count, onChange }: TravellerCounterProps) {
  return (
    <div className="py-2 px-3 rounded-lg border border-gray-200 bg-white flex items-center justify-between">
      <div>
        <span className="text-xs sm:text-sm font-medium text-gray-800 block">{label}</span>
        <span className="text-[11px] text-gray-400 block">{ageRange}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, count - 1))}
          disabled={count <= 0}
          aria-label={`Remove one from ${label}`}
          className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center text-gray-700 cursor-pointer outline-none focus:outline-none"
        >
          <Minus className="w-3 h-3" />
        </button>
        <span className="w-5 text-center text-xs sm:text-sm font-semibold text-gray-900">{count}</span>
        <button
          type="button"
          onClick={() => onChange(count + 1)}
          aria-label={`Add one to ${label}`}
          className="w-7 h-7 rounded-full bg-blue-50 hover:bg-blue-100 text-[#1877F2] flex items-center justify-center cursor-pointer outline-none focus:outline-none"
        >
          <Plus className="w-3 h-3 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}

interface TravellersStepProps {
  travelMode: EnquiryTravelMode;
  travellers: TravellerCounts;
  onSelectTravelMode: (id: EnquiryTravelMode) => void;
  onChangeTravellers: (group: TravellerGroupId, count: number) => void;
}

export function BookingTravellersStep({
  travelMode,
  travellers,
  onSelectTravelMode,
  onChangeTravellers,
}: TravellersStepProps) {
  return (
    <div className="space-y-3">
      <div>
        <h4 className={`${STEP_HEADING_CLASS} mb-1.5`}>Which travel mode do you prefer?</h4>
        <div role="radiogroup" className="grid grid-cols-2 gap-2">
          {TRAVEL_MODE_OPTIONS.map(({ id, label, icon: Icon }) => {
            const isSelected = travelMode === id;
            return (
              <BookingOptionButton
                key={id}
                isSelected={isSelected}
                onSelect={() => onSelectTravelMode(id)}
                className="py-2 px-2.5 items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <RadioDot isSelected={isSelected} />
                  <span className="text-xs sm:text-sm font-normal text-gray-800">{label}</span>
                </div>
                <Icon className="w-4 h-4 text-gray-400" />
              </BookingOptionButton>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-1">
          <h4 className={STEP_HEADING_CLASS}>Who are you planning this vacation with?</h4>
          {countTravellers(travellers) === 0 && (
            <p className="text-[11px] text-red-500 font-medium mt-0.5">Please select at least one traveller.</p>
          )}
        </div>
        <div className="space-y-2">
          {TRAVELLER_GROUPS.map((group) => (
            <TravellerCounter
              key={group.id}
              label={group.label}
              ageRange={group.ageRange}
              count={travellers[group.id]}
              onChange={(count) => onChangeTravellers(group.id, count)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface ItineraryStepProps {
  selected: EnquiryItineraryStyle;
  onSelect: (id: EnquiryItineraryStyle) => void;
  children?: React.ReactNode;
}

export function BookingItineraryStep({ selected, onSelect, children }: ItineraryStepProps) {
  return (
    <div className="space-y-2">
      <h4 className={`${STEP_HEADING_CLASS} mb-1`}>How do you want your itinerary?</h4>
      <div role="radiogroup" className="space-y-2">
        {ITINERARY_STYLE_OPTIONS.map((option) => {
          const isSelected = selected === option.id;
          return (
            <BookingOptionButton
              key={option.id}
              isSelected={isSelected}
              onSelect={() => onSelect(option.id)}
              className="w-full py-2.5 px-3 items-start gap-2.5"
            >
              <RadioDot isSelected={isSelected} className="mt-0.5" />
              <div className="flex-1 min-w-0">
                <span className="text-xs sm:text-sm font-medium text-gray-800 block">{option.title}</span>
                <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{option.description}</p>
              </div>
            </BookingOptionButton>
          );
        })}
      </div>
      {children}
    </div>
  );
}
