"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import PackageCard from "./PackageCard";
import type { TourPackage } from "./types";
import { useIsClient } from "@/lib/use-is-client";

import "swiper/css";

interface RelevantPackagesSliderProps {
  packages: TourPackage[];
  title?: string;
  subtitle?: string;
}

export default function RelevantPackagesSlider({
  packages,
  title = "Relevant Package",
  subtitle = "A curated list of inspiration the most tour & travel based on different destinations.",
}: RelevantPackagesSliderProps) {
  const mounted = useIsClient();

  if (!packages || packages.length === 0) return null;

  return (
    <section className="bg-white py-8 sm:py-16 print:hidden">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-gray-500 mt-2 font-normal">
              {subtitle}
            </p>
          )}
        </div>

        {mounted ? (
          <Swiper
            modules={[Autoplay]}
            autoplay={{
              delay: 4000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            loop={packages.length > 3}
            grabCursor={true}
            breakpoints={{
              320: {
                slidesPerView: 1.15,
                spaceBetween: 16,
              },
              640: {
                slidesPerView: 2.15,
                spaceBetween: 20,
              },
              1024: {
                slidesPerView: 3.5,
                spaceBetween: 24,
              },
            }}
            className="w-full"
          >
            {packages.map((pkg) => (
              <SwiperSlide key={pkg.id} className="h-auto">
                <PackageCard pkg={pkg} />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {packages.slice(0, 3).map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
