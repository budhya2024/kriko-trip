import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, Users } from "lucide-react";
import type { TourPackage } from "./types";
import RelevantPackagesSlider from "./RelevantPackagesSlider";
import PackageReviewsSection from "./PackageReviewsSection";
import {
  PackageGallerySection,
  PackageAboutSpecs,
  PackageItinerarySection,
  PackageBookingSidebar,
} from "./package-detail";

interface PackageDetailViewProps {
  pkg: TourPackage;
  relatedPackages: TourPackage[];
}

const HERO_CHIP_CLASS =
  "inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-white border border-gray-100 shadow-sm";

const toMainTitle = (title: string) => title.match(/^(.*?)\s*\((.*?)\)\s*$/)?.[1]?.trim() ?? title;

export default function PackageDetailView({ pkg, relatedPackages }: PackageDetailViewProps) {
  const mainTitle = toMainTitle(pkg.title);
  const bookedTripsCount = pkg.bookedTripsCount ?? 0;
  const hasHeroChips = pkg.reviewsCount > 0 || bookedTripsCount > 0;
  const galleryImages = Array.from(
    new Set([...(pkg.images ?? []), pkg.image].filter((src): src is string => Boolean(src))),
  );

  return (
    <div className="w-full bg-[#FFFFFF] font-sans antialiased text-[#111827] pb-0 relative">
      <section className="relative w-full overflow-hidden bg-black py-7 sm:py-9 flex items-center h-60 sm:h-80">
        <div className="absolute inset-0 z-0">
          <Image
            src={pkg.image}
            alt={pkg.title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-105"
          />
          <div className="absolute inset-0 bg-black/65" />
        </div>

        <div className="container relative z-10 text-left px-6 sm:px-10 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs sm:text-[13px] text-white/80 mb-2.5 font-normal print:hidden"
          >
            <Link href="/" className="hover:text-white transition-colors whitespace-nowrap">
              Home
            </Link>
            <span className="text-white/40">/</span>
            <Link href="/tour-packages" className="hover:text-white transition-colors whitespace-nowrap">
              Tour Packages
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-sky-300 font-medium truncate max-w-xs sm:max-w-md">{mainTitle}</span>
          </nav>

          <h1 className="text-xl sm:text-2xl lg:text-[28px] font-semibold text-white tracking-tight leading-snug max-w-4xl mt-4">
            {mainTitle}
          </h1>
          {hasHeroChips && (
            <div className="mt-3 sm:mt-4 flex flex-wrap items-center gap-2 sm:gap-2.5">
              {pkg.reviewsCount > 0 && (
                <a href="#traveler-reviews" className={HERO_CHIP_CLASS}>
                  <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 fill-amber-400 shrink-0" />
                  <span className="font-bold text-gray-900 text-xs sm:text-sm leading-none">
                    {pkg.rating.toFixed(1)}
                  </span>
                  <span className="text-gray-500 font-normal text-xs sm:text-[13px] leading-none">
                    ({pkg.reviewsCount} {pkg.reviewsCount === 1 ? "Review" : "Reviews"})
                  </span>
                </a>
              )}
              {bookedTripsCount > 0 && (
                <div className={HERO_CHIP_CLASS}>
                  <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-500 shrink-0" />
                  <span className="font-bold text-gray-900 text-xs sm:text-sm leading-none">
                    {bookedTripsCount.toLocaleString("en-IN")}+
                  </span>
                  <span className="text-gray-500 font-normal text-xs sm:text-[13px] leading-none">
                    Trips Booked
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 print:block gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8 print:col-span-12 space-y-10 sm:space-y-12">
              <PackageGallerySection title={pkg.title} images={galleryImages} />

              <PackageAboutSpecs pkg={pkg} />

              <PackageItinerarySection
                location={pkg.location}
                departureTime={pkg.tripFacts?.departureTime}
                hotelName={pkg.hotel?.name ?? pkg.hotelName}
                itinerary={pkg.itinerary ?? []}
                packagePhotos={galleryImages}
                inclusions={pkg.inclusions ?? []}
                exclusions={pkg.exclusions ?? []}
                faqs={pkg.faqs ?? []}
              />

              <PackageReviewsSection
                packageTitle={mainTitle}
                rating={pkg.rating}
                reviewsCount={pkg.reviewsCount}
                packageSlug={pkg.slug}
              />
            </div>

            <PackageBookingSidebar pkg={pkg} />
          </div>
        </div>
      </section>

      <RelevantPackagesSlider packages={relatedPackages} />
    </div>
  );
}
