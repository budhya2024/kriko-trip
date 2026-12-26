import React from "react";
import { getPackages } from "@/lib/api/server/packages";
import { getTrendingVideos } from "@/lib/api/server/videos";
import { withFallback } from "@/lib/api/server/fallback";
import type { PackageListItem, TrendingVideo } from "@/lib/api/contracts";
import { getPricingDisplay } from "@/lib/pricing-display";
import { destinationHref } from "@/lib/navigation";
import TrendingDealsSlider, { type TrendingDealReel } from "./TrendingDealsSlider";

const PACKAGE_SAMPLE_LIMIT = 100;

function toTrendingDealReel(video: TrendingVideo, packages: PackageListItem[]): TrendingDealReel | null {
  if (!video.videoUrl) {
    return null;
  }
  const destinationPackages = packages.filter((pkg) => pkg.destination.id === video.destinationId);
  const lowestPricePaise = destinationPackages.reduce<number | null>(
    (lowest, pkg) => (lowest === null || pkg.pricePaise < lowest ? pkg.pricePaise : lowest),
    null,
  );
  const bestDiscountPercent = destinationPackages.reduce(
    (best, pkg) => Math.max(best, getPricingDisplay(pkg.pricePaise, pkg.originalPricePaise).discountPercent),
    0,
  );
  const destinationSlug = destinationPackages[0]?.destination.slug;

  return {
    id: video.id,
    location: video.destinationName ?? video.title,
    title: video.title,
    discountPercent: bestDiscountPercent,
    pricePaise: lowestPricePaise,
    videoUrl: video.videoUrl,
    poster: video.thumbnailUrl,
    href: destinationSlug ? destinationHref(destinationSlug) : "/tour-packages",
  };
}

export default async function TrendingDeals() {
  const [videos, packages] = await Promise.all([
    withFallback(getTrendingVideos(), []),
    withFallback(getPackages({ limit: PACKAGE_SAMPLE_LIMIT }).then(({ data }) => data), []),
  ]);
  const reels = videos
    .map((video) => toTrendingDealReel(video, packages))
    .filter((reel): reel is TrendingDealReel => reel !== null);

  if (reels.length === 0) {
    return null;
  }

  return (
    <section
      id="top-trending-deals"
      className="w-full bg-white pb-8 md:pb-16"
    >
      <div className="container">
        <div className="text-center max-w-xl mx-auto pb-6 md:pb-8">
          <h2 className="section-title">Top Trending Deals</h2>
          <p className="section-details max-w-xl mx-auto">
            Watch trending destination reels across Kashmir, Goa, Andaman, and more — and request an instant callback deal.
          </p>
        </div>

        <TrendingDealsSlider reels={reels} />
      </div>
    </section>
  );
}
