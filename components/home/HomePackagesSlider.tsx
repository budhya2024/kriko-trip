"use client";

import React from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import PackageCard from "@/components/tour-packages/PackageCard";
import type { TourPackage } from "@/components/tour-packages/types";
import { useIsClient } from "@/lib/use-is-client";

import "swiper/css";

const MAX_SLIDES_PER_VIEW = 4;

interface HomePackagesSliderProps {
  packages: TourPackage[];
}

export default function HomePackagesSlider({ packages }: HomePackagesSliderProps) {
  const mounted = useIsClient();

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
        {packages.slice(0, MAX_SLIDES_PER_VIEW).map((pkg) => (
          <PackageCard key={pkg.id} pkg={pkg} variant="home" />
        ))}
      </div>
    );
  }

  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={{
        delay: 4000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      }}
      loop={packages.length > MAX_SLIDES_PER_VIEW}
      grabCursor={true}
      breakpoints={{
        320: {
          slidesPerView: 1.15,
          spaceBetween: 16,
        },
        640: {
          slidesPerView: 2,
          spaceBetween: 16,
        },
        1024: {
          slidesPerView: 3,
          spaceBetween: 16,
        },
        1280: {
          slidesPerView: MAX_SLIDES_PER_VIEW,
          spaceBetween: 16,
        },
      }}
      className="w-full pb-10!"
    >
      {packages.map((pkg) => (
        <SwiperSlide key={pkg.id}>
          <PackageCard pkg={pkg} variant="home" />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
