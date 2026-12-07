"use client";

import React from "react";
import Link from "next/link";
import { destinationHref, featuredFirst, type NavDestination } from "@/lib/navigation";

export interface DestinationRegionGroup {
  region: string;
  destinations: NavDestination[];
}

export function groupDestinationsByRegion(destinations: NavDestination[]): DestinationRegionGroup[] {
  const groups = new Map<string, NavDestination[]>();
  for (const destination of featuredFirst(destinations)) {
    const region = destination.region || "More Destinations";
    groups.set(region, [...(groups.get(region) ?? []), destination]);
  }
  return Array.from(groups, ([region, regionDestinations]) => ({
    region,
    destinations: regionDestinations,
  }));
}

interface DestinationsDropdownProps {
  groups: DestinationRegionGroup[];
  isOpen: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

export default function DestinationsDropdown({
  groups,
  isOpen,
  onMouseEnter,
  onMouseLeave,
}: DestinationsDropdownProps) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`absolute left-0 right-0 top-full bg-white border-t border-gray-100 shadow-[0_20px_45px_rgba(0,0,0,0.12)] transition-all duration-300 z-50 ${
        isOpen
          ? "opacity-100 visible translate-y-0"
          : "opacity-0 invisible -translate-y-2 pointer-events-none"
      }`}
    >
      <div className="container relative py-10 px-6 sm:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-8 gap-y-8">
          {groups.map((group) => (
            <div key={group.region} className="flex flex-col">
              <h3 className="text-[17px] font-bold text-gray-950 mb-5 tracking-tight border-b border-gray-100 pb-2">
                {group.region}
              </h3>

              <ul className="flex flex-col space-y-3.5">
                {group.destinations.map((destination) => (
                  <li key={destination.slug}>
                    <Link
                      href={destinationHref(destination.slug)}
                      className="flex items-center text-sm font-normal text-gray-700 hover:text-[#1877F2] transition-all group py-0.5"
                    >
                      <span className="group-hover:translate-x-1 transition-transform duration-150">
                        {destination.name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <Link
          href="/tour-packages"
          className="inline-flex items-center mt-8 text-sm font-semibold text-[#1877F2] hover:underline"
        >
          View all packages
        </Link>
      </div>
    </div>
  );
}
