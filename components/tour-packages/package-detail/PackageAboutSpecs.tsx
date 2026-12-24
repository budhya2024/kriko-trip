import React from "react";
import {
  Building,
  Utensils,
  Car,
  Users,
  Languages,
  PawPrint,
  Calendar,
  Leaf,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { summarizeItineraryMeals } from "@/lib/tour-package";
import type { TourPackage } from "../types";

interface PackageAboutSpecsProps {
  pkg: TourPackage;
}

interface SpecItem {
  label: string;
  value: string;
  icon: LucideIcon;
  capitalize?: boolean;
}

type SpecCandidate = Omit<SpecItem, "value"> & { value: string | null | undefined };

const describeAccommodation = (pkg: TourPackage): string | undefined => {
  const stars = pkg.hotel?.stars ?? pkg.hotelStars;
  if (stars) return `${stars} Star Hotel`;
  return pkg.hotel?.name ?? pkg.hotelName ?? undefined;
};

const buildSpecItems = (pkg: TourPackage): SpecItem[] => {
  const facts = pkg.tripFacts;
  const candidates: SpecCandidate[] = [
    { label: "Accommodation", value: describeAccommodation(pkg), icon: Building },
    { label: "Meals", value: facts?.meals || summarizeItineraryMeals(pkg.itinerary ?? []), icon: Utensils },
    { label: "Transportation", value: facts?.transport, icon: Car },
    { label: "Group Size", value: facts?.groupSize, icon: Users },
    { label: "Language", value: facts?.languages, icon: Languages },
    { label: "Animal", value: facts?.petPolicy, icon: PawPrint },
    { label: "Age Range", value: facts?.ageRange, icon: Calendar },
    { label: "Season", value: facts?.bestSeason, icon: Leaf },
    { label: "Category", value: pkg.category, icon: Tag, capitalize: true },
  ];
  return candidates.flatMap((item) => (item.value ? [{ ...item, value: item.value }] : []));
};

export default function PackageAboutSpecs({ pkg }: PackageAboutSpecsProps) {
  const overview = pkg.overview || pkg.description;
  const specItems = buildSpecItems(pkg);

  return (
    <div className="mt-6 md:mt-10">
      <h2 className="text-2xl sm:text-[26px] font-semibold text-gray-900 mb-3 tracking-tight">
        About Tour Package
      </h2>
      {overview && (
        <p className="text-sm sm:text-[15px] text-gray-600 leading-relaxed font-normal mb-7">
          {overview}
        </p>
      )}

      {specItems.length > 0 && (
        <div className="rounded-2xl border border-gray-200/90 bg-white p-4 sm:p-8 shadow-xs">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-y-5 sm:gap-y-7 gap-x-4 sm:gap-x-8">
            {specItems.map(({ label, value, icon: Icon, capitalize }) => (
              <div key={label} className="flex items-center gap-3.5">
                <Icon className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                <div>
                  <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                    {label}
                  </span>
                  <span
                    className={`text-sm sm:text-[15px] font-semibold text-gray-900 ${capitalize ? "capitalize" : ""}`}
                  >
                    {value}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
