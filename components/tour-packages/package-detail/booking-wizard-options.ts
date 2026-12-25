import { Plane, Train, type LucideIcon } from "lucide-react";
import type { EnquiryDurationPreference, EnquiryItineraryStyle, EnquiryTravelMode } from "@/lib/api/contracts";
import type { TravellerCounts, TravellerGroupId, TripPreferences } from "../types";

interface DurationOption {
  id: EnquiryDurationPreference;
  label: string;
  minDays: number;
  maxDays: number;
}

interface TravelModeOption {
  id: EnquiryTravelMode;
  label: string;
  icon: LucideIcon;
}

interface ItineraryStyleOption {
  id: EnquiryItineraryStyle;
  title: string;
  description: string;
}

interface TravellerGroup {
  id: TravellerGroupId;
  label: string;
  ageRange: string;
}

export const BOOKING_STEP_TITLES = ["Contact Details", "Duration", "Travellers", "Itinerary"] as const;

export const BOOKING_STEP_COUNT = BOOKING_STEP_TITLES.length;

export const DURATION_OPTIONS: readonly DurationOption[] = [
  { id: "3_4_days", label: "3-4 Days", minDays: 3, maxDays: 4 },
  { id: "5_6_days", label: "5-6 Days", minDays: 5, maxDays: 6 },
  { id: "7_8_days", label: "7-8 Days", minDays: 7, maxDays: 8 },
  { id: "8_10_days", label: "8-10 Days", minDays: 8, maxDays: 10 },
];

export const TRAVEL_MODE_OPTIONS: readonly TravelModeOption[] = [
  { id: "flights", label: "Flights", icon: Plane },
  { id: "train", label: "Train", icon: Train },
];

export const ITINERARY_STYLE_OPTIONS: readonly ItineraryStyleOption[] = [
  { id: "relaxed", title: "Relaxed", description: "Chill Mode: Just one fun thing a day, I'm here to relax." },
  { id: "easy", title: "Easy", description: "Easy & Breezy: 1–2 activities a day, with plenty of downtime." },
  {
    id: "balanced",
    title: "Balanced",
    description: "See-It-All: Hit all the must-dos and big attractions, nice and balanced.",
  },
  {
    id: "packed",
    title: "Packed",
    description: "Non-Stop Explorer: Pack it up, I want to make the most of every day!",
  },
];

export const TRAVELLER_GROUPS: readonly TravellerGroup[] = [
  { id: "adults", label: "Adults", ageRange: "18-60 years" },
  { id: "children", label: "Children", ageRange: "5-18 years" },
  { id: "infants", label: "Infants or Toddlers", ageRange: "0-5 years" },
  { id: "seniors", label: "Senior Citizens", ageRange: "60+ years" },
];

export const DEFAULT_TRAVELLER_COUNTS: TravellerCounts = { adults: 2, children: 0, infants: 0, seniors: 0 };

export const suggestedDuration = (days: number): EnquiryDurationPreference | undefined =>
  DURATION_OPTIONS.find((option) => days >= option.minDays && days <= option.maxDays)?.id;

export const defaultPreferences = (days: number): TripPreferences => ({
  duration: suggestedDuration(days) ?? DURATION_OPTIONS[1].id,
  travelMode: TRAVEL_MODE_OPTIONS[0].id,
  itineraryStyle: "easy",
  travellers: DEFAULT_TRAVELLER_COUNTS,
});

export const countTravellers = (counts: TravellerCounts): number =>
  TRAVELLER_GROUPS.reduce((total, group) => total + counts[group.id], 0);

export const durationLabel = (id: EnquiryDurationPreference): string =>
  DURATION_OPTIONS.find((option) => option.id === id)?.label ?? id;

export const travelModeLabel = (id: EnquiryTravelMode): string =>
  TRAVEL_MODE_OPTIONS.find((option) => option.id === id)?.label ?? id;

export const itineraryStyleTitle = (id: EnquiryItineraryStyle): string =>
  ITINERARY_STYLE_OPTIONS.find((option) => option.id === id)?.title ?? id;
