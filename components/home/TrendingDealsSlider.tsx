"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { MapPin, Tag } from "lucide-react";
import { openCallbackModal } from "@/components/shared/RequestCallbackWidget";
import type { PackageListItem } from "@/lib/api/contracts";
import { fromPaise } from "@/lib/format";
import { getPricingDisplay } from "@/lib/pricing-display";
import { packageHref } from "@/lib/tour-package";
import { useIsClient } from "@/lib/use-is-client";

import "swiper/css";

const FALLBACK_DEAL_IMAGE =
  "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=700&q=80";
const VISIBLE_SLIDE_COUNT = 4;

function TrendingDealCard({ deal }: { deal: PackageListItem }) {
  const pricing = getPricingDisplay(deal.pricePaise, deal.originalPricePaise);
  const href = packageHref(deal.slug);
  const location = deal.destination.name;

  const handleGetOffer = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openCallbackModal({
      destination: location,
      title: deal.title,
      price: fromPaise(pricing.pricePaise),
      originalPrice: pricing.originalPricePaise ? fromPaise(pricing.originalPricePaise) : undefined,
      savings: fromPaise(pricing.savePaise),
    });
  };

  return (
    <div className="group relative w-full aspect-[3/4.3] rounded-2xl overflow-hidden bg-slate-900 border border-gray-200/80 shadow-sm">
      <Link
        href={href}
        aria-label={`Explore ${deal.title}`}
        className="absolute inset-0 z-10 cursor-pointer"
      />

      <Image
        src={deal.coverImageUrl || FALLBACK_DEAL_IMAGE}
        alt={deal.title}
        fill
        sizes="(max-width: 520px) 80vw, (max-width: 768px) 45vw, (max-width: 1024px) 33vw, 25vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />

      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/90 pointer-events-none" />

      <div className="absolute top-3 left-3 z-20 pointer-events-none">
        <span className="badge-shine inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-[11px] font-medium shadow-sm">
          <Tag className="w-3 h-3 stroke-[2]" />
          <span>{pricing.discountPercent}% OFF</span>
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-20 p-3.5 sm:p-4 flex flex-col gap-2.5 pointer-events-none">
        <Link href={href} className="block group/link pointer-events-auto">
          <div className="inline-flex items-center gap-1.5 text-white text-sm sm:text-base font-semibold tracking-tight leading-tight">
            <MapPin className="w-4 h-4 text-[#03ADFF] shrink-0" />
            <span>{location}</span>
          </div>

          <p className="text-xs text-white/85 truncate mt-0.5 font-normal group-hover/link:text-white transition-colors">
            {deal.title}
          </p>

          <p className="text-[11.5px] text-white/90 mt-1 font-medium">
            Starting {pricing.priceFormatted}{" "}
            <span className="text-white/65 font-normal">/ person</span>
          </p>
        </Link>

        <button
          type="button"
          onClick={handleGetOffer}
          className="pointer-events-auto w-full py-2.5 px-3 rounded-lg bg-[#1877F2] hover:bg-[#00285C] active:scale-[0.98] text-white text-xs sm:text-[13px] font-medium flex items-center justify-center gap-1.5 shadow-md transition-colors cursor-pointer"
        >
          <Tag className="w-3.5 h-3.5 shrink-0" />
          <span>Get Offer</span>
        </button>
      </div>
    </div>
  );
}

export default function TrendingDealsSlider({ deals }: { deals: PackageListItem[] }) {
  const mounted = useIsClient();

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
        {Array.from({ length: VISIBLE_SLIDE_COUNT }, (_, index) => (
          <div
            key={index}
            className="w-full aspect-[3/4.3] rounded-2xl bg-slate-200 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <Swiper
      modules={[Autoplay]}
      autoplay={{
        delay: 4500,
        disableOnInteraction: true,
        pauseOnMouseEnter: true,
      }}
      loop={deals.length > VISIBLE_SLIDE_COUNT}
      breakpoints={{
        320: {
          slidesPerView: 1.25,
          spaceBetween: 14,
        },
        520: {
          slidesPerView: 2.15,
          spaceBetween: 16,
        },
        768: {
          slidesPerView: 3,
          spaceBetween: 18,
        },
        1024: {
          slidesPerView: VISIBLE_SLIDE_COUNT,
          spaceBetween: 20,
        },
        1280: {
          slidesPerView: VISIBLE_SLIDE_COUNT,
          spaceBetween: 24,
        },
      }}
      className="w-full"
    >
      {deals.map((deal) => (
        <SwiperSlide key={deal.id}>
          <TrendingDealCard deal={deal} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
