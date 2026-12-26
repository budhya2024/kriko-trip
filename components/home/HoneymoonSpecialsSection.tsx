import React from "react";
import Image from "next/image";
import Link from "next/link";
import { getPackages } from "@/lib/api/server/packages";
import { withFallback } from "@/lib/api/server/fallback";
import { themeHref } from "@/lib/navigation";
import { toTourPackage } from "@/lib/tour-package";
import HomePackagesSlider from "./HomePackagesSlider";

const HONEYMOON_THEME_SLUG = "honeymoon";
const HONEYMOON_PACKAGE_LIMIT = 8;

export default async function HoneymoonSpecialsSection() {
  const packages = await withFallback(
    getPackages({
      theme: HONEYMOON_THEME_SLUG,
      limit: HONEYMOON_PACKAGE_LIMIT,
    }).then(({ data }) => data),
    [],
  );

  if (packages.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-white pb-6 sm:pb-10 relative overflow-hidden">
      <div className="relative w-full overflow-hidden mb-8 sm:mb-10 flex items-center p-6 sm:p-10 lg:p-12 shadow-sm min-h-[220px] sm:min-h-[260px]">
        <Image
          src="/assets/images/group-tours-bg-new.webp"
          alt="Honeymoon & Romantic Mountain Panorama"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent sm:from-white/90 sm:via-white/70 sm:to-transparent" />

        <div className="container relative z-10">
          <div className="max-w-2xl text-left mb-16 sm:mb-20">
            <h2 className="section-title">
              <span className="text-primary">Honeymoon Specials</span> That Turn Moments Into Memories.
            </h2>
            <p className="mt-2.5 sm:mt-3 text-sm sm:text-base text-white/90 sm:text-gray-700 leading-relaxed font-normal">
              Discover romantic destinations handcrafted for couples, with candlelit dinners, luxury private stays, and seamless transfers thoughtfully planned by our experts.
            </p>
            <div className="mt-5 sm:mt-6">
              <Link
                href={themeHref(HONEYMOON_THEME_SLUG)}
                className="inline-flex items-center gap-2 bg-primary text-white font-semibold text-xs sm:text-sm px-6 py-2.5 rounded-full transition-all shadow-sm hover:shadow-md active:scale-95"
              >
                Explore honeymoon packages
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container -mt-24 sm:-mt-28 relative z-20">
        <HomePackagesSlider packages={packages.map(toTourPackage)} />
      </div>
    </section>
  );
}
