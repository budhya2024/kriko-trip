import React from "react";
import { getPackages } from "@/lib/api/server/packages";
import { getPricingDisplay } from "@/lib/pricing-display";
import TrendingDealsSlider from "./TrendingDealsSlider";

const CANDIDATE_PACKAGE_LIMIT = 24;
const MAX_TRENDING_DEALS = 10;

export default async function TrendingDeals() {
  const { data } = await getPackages({ sort: "popular", limit: CANDIDATE_PACKAGE_LIMIT });
  const deals = data
    .filter((pkg) => getPricingDisplay(pkg.pricePaise, pkg.originalPricePaise).hasDiscount)
    .slice(0, MAX_TRENDING_DEALS);

  if (deals.length === 0) {
    return null;
  }

  return (
    <section id="top-trending-deals" className="w-full bg-white pb-8 md:pb-16">
      <div className="container">
        <div className="text-center max-w-xl mx-auto pb-6 md:pb-8">
          <h2 className="section-title">Top Trending Deals</h2>
          <p className="section-details max-w-xl mx-auto">
            Explore our most popular discounted getaways and request an instant callback deal.
          </p>
        </div>

        <TrendingDealsSlider deals={deals} />
      </div>
    </section>
  );
}
