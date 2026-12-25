"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  MapPin,
  Navigation,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { rotateDayPhotos } from "@/lib/tour-package";
import type { ItineraryDay, PackageFaq } from "../types";
import PhotoLightbox from "./PhotoLightbox";

interface PackageItinerarySectionProps {
  location: string;
  departureTime?: string;
  hotelName?: string;
  itinerary: ItineraryDay[];
  packagePhotos: string[];
  inclusions: string[];
  exclusions: string[];
  faqs: PackageFaq[];
}

interface DayDetailRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const SECTION_HEADING_CLASS =
  "text-[22px] sm:text-[26px] font-semibold text-gray-900 mb-4 tracking-tight";

const TransportIcon = (
  <svg className="w-4 h-4 text-[#1877F2] fill-[#1877F2] shrink-0 mt-0.5 sm:mt-0" viewBox="0 0 24 24">
    <path d="M12 2L2 12l10 10 10-10L12 2zm0 5.5l4.5 4.5-4.5 4.5-4.5-4.5 4.5-4.5z" />
  </svg>
);

const ActivitiesIcon = (
  <svg className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5 sm:mt-0" viewBox="0 0 24 24" fill="none">
    <circle cx="12" cy="12" r="9" fill="#1877F2" />
    <path
      d="M7 12h2.5l1.5-3 2 6 1.5-3H17"
      stroke="#ffffff"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MealsIcon = (
  <svg
    className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5 sm:mt-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#1877F2"
    strokeWidth="2"
  >
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="3.5" fill="#1877F2" stroke="none" />
  </svg>
);

const StayIcon = (
  <svg
    className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5 sm:mt-0"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#1877F2"
    strokeWidth="2"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
    />
  </svg>
);

function DayDetailRow({ icon, label, value }: DayDetailRowProps) {
  return (
    <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
      {icon}
      <span className="font-semibold text-gray-950 w-28 sm:w-32 shrink-0">{label}</span>
      <span className="text-gray-900 font-semibold shrink-0">:</span>
      <span className="text-gray-700 font-normal ml-1">{value}</span>
    </div>
  );
}

function DayPhotoStrip({ photos, title }: { photos: string[]; title: string }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState<number | null>(null);

  const scrollByAmount = (direction: "left" | "right") => {
    scrollRef.current?.scrollBy({ left: direction === "left" ? -220 : 220, behavior: "smooth" });
  };

  return (
    <div className="pt-3 border-t border-gray-100/80 print:hidden">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500">Day Highlights Photos</span>
          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[#1877F2] text-[11px] font-medium">
            {photos.length} {photos.length === 1 ? "Photo" : "Photos"}
          </span>
        </div>
        {photos.length > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              aria-label="Scroll day photos left"
              className="w-6 h-6 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              aria-label="Scroll day photos right"
              className="w-6 h-6 rounded-full border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={scrollRef}
        className="flex items-center gap-2.5 overflow-x-auto snap-x snap-mandatory scrollbar-none scroll-smooth pb-1"
      >
        {photos.map((src, idx) => (
          <button
            key={`${src}-${idx}`}
            type="button"
            onClick={() => setActivePhotoIdx(idx)}
            aria-label={`Expand ${title} photo ${idx + 1}`}
            className="relative w-36 sm:w-44 h-24 sm:h-28 rounded-lg overflow-hidden bg-gray-100 shrink-0 snap-start border border-gray-200/70 cursor-pointer focus:outline-none group"
          >
            <Image
              src={src}
              alt={`${title} photo ${idx + 1}`}
              fill
              sizes="176px"
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </button>
        ))}
      </div>

      <PhotoLightbox
        title={title}
        photos={photos}
        activeIndex={activePhotoIdx}
        onChangeIndex={setActivePhotoIdx}
        onClose={() => setActivePhotoIdx(null)}
      />
    </div>
  );
}

function FeatureList({ items, included }: { items: string[]; included: boolean }) {
  const Icon = included ? CheckCircle2 : XCircle;
  return (
    <ul className="space-y-3.5">
      {items.map((item, idx) => (
        <li key={`${item}-${idx}`} className="flex items-start gap-2.5">
          <Icon
            className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${included ? "text-[#1877F2]" : "text-[#EF4444]"}`}
            strokeWidth={1.8}
          />
          <span className="text-xs sm:text-sm text-gray-600 font-normal leading-normal">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function PackageFaqList({ faqs }: { faqs: PackageFaq[] }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="space-y-3.5">
      {faqs.map((faq, idx) => {
        const isOpen = openFaq === idx;
        return (
          <div
            key={faq.id ?? idx}
            className={`rounded-xl transition-all duration-300 overflow-hidden p-5 sm:p-6 ${
              isOpen
                ? "bg-white shadow-[0_8px_25px_rgba(0,0,0,0.06)]"
                : "bg-[#F3F4F6] hover:bg-[#EBEEF2]"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenFaq(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 text-left cursor-pointer focus:outline-none select-none"
            >
              <span
                className={`text-sm sm:text-base font-semibold leading-snug transition-colors duration-200 ${
                  isOpen ? "text-[#1877F2]" : "text-gray-900"
                }`}
              >
                {faq.question}
              </span>

              <div className="shrink-0 ml-2 print:hidden">
                <svg
                  viewBox="0 0 10 6"
                  fill="currentColor"
                  className={`w-2.5 h-2.5 transition-transform duration-300 ease-in-out ${
                    isOpen ? "text-[#1877F2] rotate-180" : "text-[#4B5563] rotate-0"
                  }`}
                >
                  <path d="M0 0L5 6L10 0H0Z" />
                </svg>
              </div>
            </button>

            <div
              className={`grid transition-all duration-300 ease-in-out ${
                isOpen ? "grid-rows-[1fr] opacity-100 mt-3 pt-1" : "grid-rows-[0fr] opacity-0 mt-0 pt-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed font-normal">
                  {faq.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function PackageItinerarySection({
  location,
  departureTime,
  hotelName,
  itinerary,
  packagePhotos,
  inclusions,
  exclusions,
  faqs,
}: PackageItinerarySectionProps) {
  const [openDays, setOpenDays] = useState<number[]>([1]);

  const toggleDay = (dayNum: number) => {
    setOpenDays((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum]
    );
  };

  const expandAllDays = () => {
    setOpenDays(itinerary.map((d) => d.day));
  };

  const collapseAllDays = () => {
    setOpenDays([]);
  };

  const hasFeatures = inclusions.length > 0 || exclusions.length > 0;

  return (
    <>
      {itinerary.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className={SECTION_HEADING_CLASS}>Tour Itinerary</h2>
            <div className="flex items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={expandAllDays}
                className="text-xs sm:text-sm font-medium text-[#1877F2] hover:underline cursor-pointer"
              >
                Expand All +
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={collapseAllDays}
                className="text-xs sm:text-sm font-normal text-gray-500 hover:text-gray-700 cursor-pointer"
              >
                Collapse All
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-6 h-6 rounded-full bg-[#1877F2] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Navigation className="w-3 h-3 fill-white text-white" />
            </div>
            <div className="text-sm sm:text-base font-semibold text-gray-900">
              <span>{location} </span>
              {departureTime && (
                <span className="font-normal text-gray-500 text-xs sm:text-sm">
                  ( Departure: {departureTime} )
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white px-6 sm:px-8 py-2 shadow-xs">
            {itinerary.map((dayItem) => {
              const isOpen = openDays.includes(dayItem.day);
              const dayPadded = String(dayItem.day).padStart(2, "0");
              const activities = dayItem.activities ?? [];
              const stay = dayItem.stay || hotelName;
              const photos = dayItem.images?.length
                ? dayItem.images
                : rotateDayPhotos(packagePhotos, dayItem.day);

              return (
                <div
                  key={dayItem.day}
                  className="py-5 sm:py-6 first:pt-4 last:pb-4 border-b border-gray-100 last:border-0"
                >
                  <button
                    type="button"
                    onClick={() => toggleDay(dayItem.day)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between text-left cursor-pointer group"
                  >
                    <div className="flex items-center pr-4 flex-1">
                      <MapPin className="w-4 h-4 text-black shrink-0 stroke-[2.2]" />
                      <span className="font-semibold text-gray-950 text-sm sm:text-base shrink-0 mx-2.5">
                        Day-{dayPadded}
                      </span>
                      <span className="text-sm sm:text-base font-normal text-gray-800 group-hover:text-[#1877F2] transition-colors ml-6 sm:ml-10 line-clamp-1">
                        {dayItem.title}
                      </span>
                    </div>

                    <div className="shrink-0 text-gray-500 pl-2 print:hidden">
                      <svg
                        className={`w-3.5 h-3.5 fill-gray-500 transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        viewBox="0 0 24 24"
                      >
                        <path d="M7 10l5 5 5-5z" />
                      </svg>
                    </div>
                  </button>

                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100 mt-4 pt-1"
                        : "grid-rows-[0fr] opacity-0 mt-0 pt-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="text-sm sm:text-[15px] text-gray-700 space-y-4 pl-0 sm:pl-2">
                        <p className="leading-relaxed font-normal text-gray-600">
                          {dayItem.description}
                        </p>

                        <div className="space-y-3 pt-2">
                          {dayItem.transport && (
                            <DayDetailRow icon={TransportIcon} label="Transport" value={dayItem.transport} />
                          )}
                          {activities.length > 0 && (
                            <DayDetailRow icon={ActivitiesIcon} label="Activities" value={activities.join(", ")} />
                          )}
                          {dayItem.meals && (
                            <DayDetailRow icon={MealsIcon} label="Meals" value={dayItem.meals} />
                          )}
                          {stay && <DayDetailRow icon={StayIcon} label="Accomodation" value={stay} />}
                        </div>

                        {photos.length > 0 && <DayPhotoStrip photos={photos} title={dayItem.title} />}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {hasFeatures && (
        <div className="mt-10">
          <h2 className={SECTION_HEADING_CLASS}>Package Features List</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {inclusions.length > 0 && (
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Include Features</h3>
                <FeatureList items={inclusions} included />
              </div>
            )}
            {exclusions.length > 0 && (
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Exclude Features</h3>
                <FeatureList items={exclusions} included={false} />
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-10">
        <h2 className={SECTION_HEADING_CLASS}>Additional Info</h2>
        <div className="space-y-3.5">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4.5 h-4.5 text-[#1877F2] shrink-0 mt-0.5" strokeWidth={1.8} />
            <span className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">
              <strong className="text-gray-800 font-medium">Free Cancellation</strong> – Some tours
              offer free cancellation up to a certain period (e.g., 24–48 hours before departure).
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4.5 h-4.5 text-[#1877F2] shrink-0 mt-0.5" strokeWidth={1.8} />
            <span className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">
              <strong className="text-gray-800 font-medium">Health &amp; Safety Guidelines</strong> –
              COVID-19 regulations, vaccinations, or travel restrictions.
            </span>
          </div>
        </div>
      </div>

      {faqs.length > 0 && (
        <div className="mt-10">
          <h2 className={SECTION_HEADING_CLASS}>Frequently Asked &amp; Question</h2>
          <PackageFaqList faqs={faqs} />
        </div>
      )}
    </>
  );
}
