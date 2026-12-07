"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Quote } from "lucide-react";
import { MdVerifiedUser } from "react-icons/md";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import PersonAvatar from "@/components/shared/PersonAvatar";
import type { Testimonial } from "@/lib/api/contracts";
import { useIsClient } from "@/lib/use-is-client";

import "swiper/css";

interface CardTestimonial {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  name: string;
  role: string;
  verified: boolean;
  avatar: string | null;
  packageTitle?: string;
  packageSlug?: string;
  width?: string;
}

function TestimonialCard({
  item,
  isMobile = false,
}: {
  item: CardTestimonial;
  isMobile?: boolean;
}) {
  const content = (
    <div
      className={`${
        isMobile
          ? "w-full h-[255px] sm:h-[270px] shadow-xs"
          : `${item.width || "w-[340px] sm:w-[370px]"} h-[265px] sm:h-[280px] shrink-0`
      } bg-white rounded-lg p-5 sm:p-7 border-0 flex flex-col justify-between select-none cursor-pointer transition-shadow hover:shadow-md`}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-1 text-[#1877F2]">
            {[...Array(item.rating)].map((_, i) => (
              <svg
                key={i}
                className="w-4 h-4 fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
              </svg>
            ))}
          </div>
          {item.packageTitle && (
            <span className="text-[10.5px] font-medium text-[#1877F2] bg-blue-50 px-2 py-0.5 rounded-full truncate max-w-[140px]">
              {item.packageTitle}
            </span>
          )}
        </div>

        {item.title && (
          <h4 className="text-[15px] sm:text-[16px] font-semibold text-gray-900 mb-1.5 truncate">
            {item.title}
          </h4>
        )}

        <p className="text-[13px] sm:text-sm text-gray-500 font-normal leading-relaxed line-clamp-4">
          {item.comment}
        </p>
      </div>

      <div className="flex items-center gap-3 mt-4 pt-3.5 border-t border-gray-100/90">
        <PersonAvatar
          name={item.name}
          src={item.avatar}
          className="w-9.5 h-9.5 sm:w-10 sm:h-10 border border-gray-100"
        />
        <div className="flex flex-col text-left min-w-0">
          <div className="flex items-center gap-1 min-w-0">
            <span className="text-[14px] font-semibold text-gray-900 leading-tight truncate">
              {item.name}
            </span>
            {item.verified && <MdVerifiedUser className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
          </div>
          <span className="text-[11.5px] font-normal text-gray-400 mt-0.5 truncate">
            {item.role}
          </span>
        </div>
      </div>
    </div>
  );

  if (item.packageSlug) {
    return (
      <Link href={`/tour-packages/${item.packageSlug}`} className="block">
        {content}
      </Link>
    );
  }

  return content;
}

const tripTypeLabel = (tripType: Testimonial['tripType']): string | null =>
  tripType ? `${tripType.charAt(0).toUpperCase()}${tripType.slice(1)} trip` : null;

const toCardTestimonial = (testimonial: Testimonial, index: number): CardTestimonial => ({
  id: testimonial.id,
  rating: testimonial.rating,
  title: testimonial.title,
  comment: testimonial.comment,
  name: testimonial.authorName,
  role: [testimonial.verifiedBooking ? "Verified booking" : "KrikoTrip traveller", tripTypeLabel(testimonial.tripType)]
    .filter(Boolean)
    .join(" • "),
  verified: testimonial.verifiedBooking,
  avatar: testimonial.authorAvatarUrl,
  packageTitle: testimonial.packageTitle,
  packageSlug: testimonial.packageSlug,
  width: index % 3 === 0 ? "w-[360px] sm:w-[400px]" : "w-[330px] sm:w-[360px]",
});

export default function TestimonialsCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const mounted = useIsClient();
  const liveTestimonials = testimonials.map(toCardTestimonial);

  const [featured] = liveTestimonials;
  if (!featured) {
    return null;
  }

  const row1 = liveTestimonials.filter((_, i) => i % 2 === 0);
  const row2 = liveTestimonials.filter((_, i) => i % 2 !== 0);
  const mobileList = liveTestimonials;

  return (
    <section className="w-full bg-[#f6f9fd] py-8 md:py-16 relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Image
          src="/assets/images/home1-testimonial-bg.png"
          alt="Testimonials background"
          fill
          sizes="100vw"
          className="object-cover object-center opacity-85"
        />
      </div>

      <div className="container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 xl:gap-12 items-center">
          <div className="w-full lg:col-span-5 flex flex-col justify-center">
            <h2 className="section-title">
              Hear It from Travelers
            </h2>
            <p className="section-details max-w-md">
              We go beyond just booking trips—we create unforgettable travel
              experiences that match your dreams!
            </p>

            <div className="hidden lg:block bg-white rounded-lg p-6 sm:p-8 border-0 shadow-xs relative mt-6 sm:mt-10">
              <div className="absolute top-6 right-6 text-blue-100 pointer-events-none">
                <Quote className="w-10 h-10 sm:w-12 sm:h-12 rotate-180" />
              </div>

              <div className="flex items-center gap-2 mb-3.5">
                <div className="flex items-center gap-1 text-[#1877F2]">
                  {[...Array(featured.rating)].map((_, i) => (
                    <svg
                      key={i}
                      className="w-4.5 h-4.5 fill-current"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                    </svg>
                  ))}
                </div>
                {featured.packageTitle && (
                  <span className="text-xs font-medium text-[#1877F2] bg-blue-50 px-2.5 py-0.5 rounded-full">
                    {featured.packageTitle}
                  </span>
                )}
              </div>

              {featured.title && (
                <h3 className="text-lg sm:text-[22px] font-semibold text-gray-900 leading-snug mb-2.5">
                  &ldquo;{featured.title}&rdquo;
                </h3>
              )}

              <p className="text-[13.5px] sm:text-[14.5px] text-gray-500 leading-relaxed font-normal">
                &ldquo;{featured.comment}&rdquo;
              </p>

              <div className="flex items-center gap-3.5 mt-5 pt-4 border-t border-gray-100">
                <PersonAvatar
                  name={featured.name}
                  src={featured.avatar}
                  className="w-11 h-11 sm:w-12 sm:h-12 ring-2 ring-[#1877F2]/20"
                />
                <div className="flex flex-col text-left min-w-0">
                  <span className="text-[14.5px] sm:text-base font-semibold text-gray-900 leading-tight truncate">
                    {featured.name}
                  </span>
                  <span className="text-[11.5px] sm:text-[12.5px] text-gray-500 font-normal mt-0.5 inline-flex items-center gap-1 min-w-0">
                    {featured.verified && <MdVerifiedUser className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    <span className="truncate">{featured.role}</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="block lg:hidden w-full min-w-0 mt-6 sm:mt-8">
              <div className="flex items-center justify-between mb-3 px-1" />

              {mounted ? (
                <Swiper
                  modules={[Autoplay]}
                  autoplay={{
                    delay: 3500,
                    disableOnInteraction: false,
                    pauseOnMouseEnter: true,
                  }}
                  loop={mobileList.length > 2}
                  grabCursor={true}
                  slidesPerView={1.12}
                  spaceBetween={14}
                  breakpoints={{
                    480: {
                      slidesPerView: 1.3,
                      spaceBetween: 16,
                    },
                    640: {
                      slidesPerView: 1.8,
                      spaceBetween: 18,
                    },
                  }}
                  className="w-full !overflow-visible"
                >
                  {mobileList.map((item) => (
                    <SwiperSlide key={`mob-${item.id}`} className="h-auto">
                      <TestimonialCard item={item} isMobile={true} />
                    </SwiperSlide>
                  ))}
                </Swiper>
              ) : (
                <div className="flex gap-3.5 overflow-x-auto pb-4 scrollbar-none">
                  {mobileList.slice(0, 3).map((item) => (
                    <div
                      key={`ssr-${item.id}`}
                      className="w-[85vw] max-w-[320px] shrink-0"
                    >
                      <TestimonialCard item={item} isMobile={true} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-7 flex-col gap-5 sm:gap-6 w-full min-w-0 overflow-hidden relative">
            <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-16 bg-gradient-to-r from-[#f6f9fd] to-transparent z-10 pointer-events-none" />
            <div className="absolute top-0 bottom-0 right-0 w-8 sm:w-16 bg-gradient-to-l from-[#f6f9fd] to-transparent z-10 pointer-events-none" />

            <div className="overflow-hidden w-full">
              <div className="animate-marquee-left flex gap-5 sm:gap-6 items-center">
                {row1.map((item) => (
                  <TestimonialCard key={`r1-a-${item.id}`} item={item} />
                ))}
                {row1.map((item) => (
                  <TestimonialCard key={`r1-b-${item.id}`} item={item} />
                ))}
              </div>
            </div>

            <div className="overflow-hidden w-full">
              <div className="animate-marquee-right flex gap-5 sm:gap-6 items-center">
                {row2.map((item) => (
                  <TestimonialCard key={`r2-a-${item.id}`} item={item} />
                ))}
                {row2.map((item) => (
                  <TestimonialCard key={`r2-b-${item.id}`} item={item} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
