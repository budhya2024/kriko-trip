"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, ArrowUpRight, ChevronLeft, ChevronRight, Tag } from "lucide-react";
import { openCallbackModal } from "@/components/shared/RequestCallbackWidget";
import type { TourPackage } from "./types";
import { getPricingDisplay } from "@/lib/pricing-display";
import { formatCompactDuration, fromPaise, toPaise } from "@/lib/format";

type PackageCardVariant = "list" | "home";

interface PackageCardProps {
  pkg: TourPackage;
  variant?: PackageCardVariant;
}

const CARD_STYLES: Record<PackageCardVariant, {
  container: string;
  media: string;
  image: string;
  discountBadge: string;
  arrow: string;
  arrowIcon: string;
  price: string;
}> = {
  list: {
    container: "bg-white rounded-xl overflow-hidden border border-gray-200/90 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group h-full",
    media: "relative w-full h-52 sm:h-56 overflow-hidden bg-gray-100 select-none image-shine",
    image: "object-cover",
    discountBadge: "bg-deep-red",
    arrow: "w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity",
    arrowIcon: "w-4 h-4 stroke-[2.5]",
    price: "text-[12.5px] sm:text-[13px] font-semibold",
  },
  home: {
    container: "bg-white rounded-2xl overflow-hidden transition-all duration-300 border border-gray-100 flex flex-col h-full group hover:shadow-xl shadow-sm",
    media: "relative w-full aspect-[4/3] sm:h-56 overflow-hidden bg-gray-100 select-none image-shine",
    image: "object-cover transition-transform duration-500 ease-out group-hover:scale-105",
    discountBadge: "bg-[#DE1D26]",
    arrow: "w-6 h-6 sm:w-7 sm:h-7 transition-all opacity-90 sm:opacity-0 sm:group-hover:opacity-100 active:scale-90",
    arrowIcon: "w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]",
    price: "text-[14px] sm:text-[15px] font-bold",
  },
};

export default function PackageCard({ pkg, variant = "list" }: PackageCardProps) {
  const styles = CARD_STYLES[variant];
  const fallbackImage =
    "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=1200&q=80";
  const images =
    pkg.images && pkg.images.length > 0
      ? pkg.images
      : pkg.image
        ? [pkg.image]
        : [fallbackImage];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const stopTouchPropagation = (e: React.TouchEvent) => {
    e.stopPropagation();
  };

  const pricePaise = pkg.pricePaise || toPaise(pkg.price);
  const origPaise =
    pkg.originalPricePaise ?? (pkg.originalPrice ? toPaise(pkg.originalPrice) : null);
  const pricing = getPricingDisplay(pricePaise, origPaise);
  const targetHref = `/tour-packages/${pkg.slug || pkg.id}`;

  const handleGetOffer = () => {
    openCallbackModal({
      destination: pkg.location,
      title: pkg.title,
      price: fromPaise(pricing.pricePaise),
      originalPrice: pricing.originalPricePaise
        ? fromPaise(pricing.originalPricePaise)
        : undefined,
      savings: fromPaise(pricing.savePaise),
    });
  };

  return (
    <div className={styles.container}>
      <div className={styles.media}>
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between z-20 pointer-events-none">
          <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-medium drop-shadow-sm capitalize">
            {pkg.travelType}
          </span>
          {pricing.hasDiscount ? (
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${styles.discountBadge} text-white text-[11px] font-bold shadow-sm tracking-wide`}>
              <Tag className="w-3 h-3 stroke-[2.2]" />
              {pricing.discountPercent}% OFF
            </span>
          ) : pkg.badgeLabel ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1877F2] text-white text-[11px] font-bold shadow-sm tracking-wide">
              {pkg.badgeLabel}
            </span>
          ) : null}
        </div>

        <Link
          href={targetHref}
          className="absolute inset-0 z-10 cursor-pointer"
          aria-label={`View details of ${pkg.title}`}
        />

        <div
          className="flex h-full w-full transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}
        >
          {images.map((imgSrc, idx) => (
            <div key={idx} className="relative w-full h-full shrink-0">
              <Image
                src={imgSrc}
                alt={`${pkg.title} - photo ${idx + 1}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className={styles.image}
                priority={idx === 0}
              />
            </div>
          ))}
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              onTouchStart={stopTouchPropagation}
              aria-label="Previous photo"
              className={`swiper-no-swiping absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center z-20 cursor-pointer shadow-sm ${styles.arrow}`}
            >
              <ChevronLeft className={styles.arrowIcon} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              onTouchStart={stopTouchPropagation}
              aria-label="Next photo"
              className={`swiper-no-swiping absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center z-20 cursor-pointer shadow-sm ${styles.arrow}`}
            >
              <ChevronRight className={styles.arrowIcon} />
            </button>
          </>
        )}

        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none z-10" />

        {images.length > 1 && (
          <div
            onTouchStart={stopTouchPropagation}
            className="swiper-no-swiping absolute bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20"
          >
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setCurrentImageIndex(idx);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  currentImageIndex === idx
                    ? "w-4 bg-white shadow-sm"
                    : "w-1.5 bg-white/60 hover:bg-white/90"
                }`}
              />
            ))}
          </div>
        )}

        <div className="absolute inset-x-0 bottom-2.5 px-3.5 flex items-center justify-between text-white text-[13px] sm:text-[14px] font-semibold select-none z-20">
          <div className="flex items-center gap-1.5 drop-shadow-sm">
            <MapPin className="w-4 h-4 shrink-0 text-white" strokeWidth={2.2} />
            <span className="truncate max-w-[130px]">{pkg.destination}</span>
          </div>

          <div className="flex items-center gap-1.5 drop-shadow-sm">
            <Clock className="w-4 h-4 shrink-0 text-white" strokeWidth={2.2} />
            <span className="whitespace-nowrap">{formatCompactDuration(pkg.days, pkg.nights)}</span>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
        <div>
          <h3 className="text-[14px] sm:text-[15px] font-semibold text-[#1877F2] hover:text-[#00285C] leading-snug line-clamp-2 transition-colors">
            <Link href={targetHref}>{pkg.title}</Link>
          </h3>

          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed line-clamp-2 font-normal">
            {pkg.description}
          </p>
        </div>

        <div className="mt-3.5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2 min-w-0">
          <Link
            href={targetHref}
            className="inline-flex items-center gap-1 px-3.5 sm:px-4 py-1.5 rounded-full border border-[#1877F2] text-[#1877F2] hover:bg-[#1877F2] hover:text-white text-[11px] sm:text-xs font-medium transition-colors active:scale-95 shrink-0 cursor-pointer"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[2]" />
          </Link>

          <div className="flex flex-col text-right items-end shrink-0 min-w-0">
            <div className="flex items-center gap-1 leading-none mb-0.5">
              <span className="text-[9px] text-gray-400 font-normal">
                Starting From
              </span>
              {pricing.hasDiscount && (
                <span className="badge-shine relative overflow-hidden inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[#C2410C] text-[9px] font-medium leading-none">
                  <Tag className="w-2 h-2 stroke-[2.2]" />
                  Save {pricing.saveFormatted}
                </span>
              )}
            </div>
            <div className="flex items-baseline justify-end gap-1 leading-none">
              {pricing.hasDiscount && pricing.originalPriceFormatted && (
                <span className="text-[10px] text-gray-400 line-through font-normal">
                  {pricing.originalPriceFormatted}
                </span>
              )}
              <span className={`${styles.price} text-gray-900 leading-tight`}>
                {pricing.priceFormatted}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGetOffer}
          className="mt-3 w-full py-2.5 px-3 rounded-lg bg-[#1877F2] hover:bg-[#00285C] active:scale-[0.99] text-white text-xs sm:text-[13px] font-medium flex items-center justify-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
        >
          <Tag className="w-3.5 h-3.5 shrink-0" />
          <span>Get Offer</span>
        </button>
      </div>
    </div>
  );
}
