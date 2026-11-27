import React from "react";
import { Header, Footer, PageHeader } from "@/components/shared";
import {
  WhyBestAgency,
  WhyTravelWithUs,
  BestServiceBanner,
} from "@/components/about-us";

export const metadata = {
  title: "About Us | KrikoTrip Travel Agency",
  description:
    "Discover KrikoTrip - Your trusted partner for seamless travel planning, curated tours, and unforgettable adventures worldwide.",
};

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      <Header />

      <main className="flex-1">
        <PageHeader
          title="About Us"
          subtitle="Your trusted partner for seamless travel planning, curated tours, and unforgettable adventures worldwide."
          bgImage="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=2000&q=80"
        />

        <WhyBestAgency />

        <WhyTravelWithUs />

        <BestServiceBanner />
      </main>

      <Footer />
    </div>
  );
}
