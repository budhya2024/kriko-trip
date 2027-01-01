import React from "react";
import SpecialOffersSlider, { OfferSlideItem } from "./SpecialOffersSlider";
import { getOffers } from "@/lib/api/server/offers";
import { withFallback } from "@/lib/api/server/fallback";

import defaultOfferImage from "@/public/assets/images/home1-offer-img2-4-2.webp";

export default async function SpecialOffers() {
  const cmsOffers = await withFallback(getOffers(), []);

  const offers: OfferSlideItem[] = cmsOffers.map((o) => ({
    id: o.id,
    title: o.title,
    href: o.linkUrl || "/tour-packages",
    image: o.photoUrl || defaultOfferImage,
  }));

  if (offers.length === 0) {
    return null;
  }

  return (
    <section className="w-full bg-white py-8 md:py-16">
      <div className="container">
        <div className="text-center max-w-lg mx-auto pb-6 md:pb-8">
          <h2 className="section-title">
            Discounts &amp; Offers
          </h2>
          <p className="section-details max-w-xl mx-auto">
            A curated list of the most popular travel packages based on different
            destinations.
          </p>
        </div>

        <SpecialOffersSlider offers={offers} />
      </div>
    </section>
  );
}
