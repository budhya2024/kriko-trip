import React, { Suspense } from "react";
import {
  Header,
  Footer,
  PageHeader,
  TourListFloatingCallbackButton,
} from "@/components/shared";
import TourPackagesContent from "@/components/tour-packages/TourPackagesContent";
import { getPackages, type GetPackagesFilters } from "@/lib/api/server/packages";
import { getAllDestinations } from "@/lib/api/server/destinations";
import { getTravelThemes } from "@/lib/api/server/themes";
import { toPaise } from "@/lib/format";
import { toPackageTravelType, toTourPackage } from "@/lib/tour-package";
import { withFallback } from "@/lib/api/server/fallback";
import type { SortOption } from "@/components/tour-packages/types";

export const metadata = {
  title: "Tour Packages | KrikoTrip Travel Agency",
  description:
    "Explore curated holiday and tour packages worldwide. Choose your perfect vacation by destination, budget, and travel type with KrikoTrip.",
};

interface TourPackagesPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const BUDGET_RANGES_RUPEES: Record<string, { min: number; max?: number }> = {
  "0-20k": { min: 0, max: 20000 },
  "20-40k": { min: 20001, max: 40000 },
  "40-60k": { min: 40001, max: 60000 },
  "60-80k": { min: 60001, max: 80000 },
  "above-80k": { min: 80001 },
};

async function TourPackagesLoader({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;

  const rawDest = Array.isArray(params.destination)
    ? params.destination[0]
    : params.destination;
  const rawTheme = Array.isArray(params.theme)
    ? params.theme[0]
    : params.theme;
  const rawType = Array.isArray(params.type) ? params.type[0] : params.type;
  const rawBudget = Array.isArray(params.budget)
    ? params.budget[0]
    : params.budget;
  const rawSort = Array.isArray(params.sort) ? params.sort[0] : params.sort;
  const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
  const rawQ = Array.isArray(params.q) ? params.q[0] : params.q;

  const budgetRange = rawBudget ? BUDGET_RANGES_RUPEES[rawBudget] : undefined;
  const minPrice = budgetRange ? toPaise(budgetRange.min) : undefined;
  const maxPrice = budgetRange?.max !== undefined ? toPaise(budgetRange.max) : undefined;

  const pageNum = rawPage ? parseInt(rawPage, 10) : 1;

  const filters: GetPackagesFilters = {
    q: rawQ,
    destination: rawDest,
    theme: rawTheme,
    travelType: toPackageTravelType(rawType),
    minPrice,
    maxPrice,
    sort: rawSort,
    page: isNaN(pageNum) || pageNum < 1 ? 1 : pageNum,
    limit: 12,
  };

  const [packagesResult, destinationsList, themesList] = await Promise.all([
    getPackages(filters),
    withFallback(getAllDestinations(), []),
    withFallback(getTravelThemes(), []),
  ]);

  const mappedPackages = packagesResult.data.map(toTourPackage);
  const formattedDestinations = destinationsList.map((d) => ({
    id: d.id,
    label: d.name,
    slug: d.slug,
  }));
  const formattedThemes = themesList.map((t) => ({
    id: t.id,
    label: t.name,
    slug: t.slug,
  }));

  return (
    <TourPackagesContent
      packages={mappedPackages}
      total={packagesResult.meta.total}
      page={packagesResult.meta.page}
      totalPages={packagesResult.meta.totalPages}
      destinations={formattedDestinations}
      themes={formattedThemes}
      initialTravelType={rawType || null}
      initialTheme={rawTheme || null}
      initialBudget={rawBudget || null}
      initialDestination={rawDest || null}
      initialSort={(rawSort as SortOption) || "popular"}
    />
  );
}

export default function TourPackagesPage({ searchParams }: TourPackagesPageProps) {
  return (
    <div className="min-h-screen bg-[#f8f9fb] flex flex-col font-sans">
      <Header />

      <main className="flex-1">
        <PageHeader
          title="Tour Packages"
          subtitle="Find and book your dream vacation with customized itineraries, transparent pricing, and unbeatable offers."
          bgImage="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=2000&q=80"
        />

        <Suspense
          fallback={
            <div className="w-full py-20 text-center text-sm text-gray-500 font-medium">
              Loading tour packages...
            </div>
          }
        >
          <TourPackagesLoader searchParams={searchParams} />
        </Suspense>
      </main>

      <TourListFloatingCallbackButton />

      <Footer />
    </div>
  );
}
