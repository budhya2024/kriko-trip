"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Clock,
  Users,
  Compass,
  Building,
  Utensils,
  Car,
  Languages,
  Leaf,
  Tag,
  Navigation,
  CheckCircle2,
  XCircle,
  Share2,
  Send,
  ArrowDown,
  Download,
  User,
  Phone,
  Mail,
  MessageSquare,
  Ticket,
  Percent,
  Crown,
} from "lucide-react";
import { TourPackage } from "./types";
import { getPricingDisplay } from "@/lib/pricing-display";
import { toPaise } from "@/lib/format";
import BankingDatePicker from "@/components/shared/DateTimePicker";
import RelevantPackagesSlider from "./RelevantPackagesSlider";
import PackageReviewsSection from "./PackageReviewsSection";
import CountryPhoneSelect from "@/components/shared/CountryPhoneSelect";
import { useAuth } from "@/components/shared/AuthContext";
import { useSiteSettings } from "@/components/shared/SettingsContext";
import { submitEnquiry, validateCoupon } from "@/lib/api/enquiries";
import { toUserMessage } from "@/lib/api/errors";
import { newIdempotencyKey } from "@/lib/idempotency";
import FieldError from "@/components/shared/FieldError";
import { enquiryFormSchema, type EnquiryFormField } from "@/lib/validation/forms";
import { apiFieldErrors, validateForm, type FieldErrors } from "@/lib/validation/field-errors";

const ENQUIRY_API_FIELDS: Partial<Record<string, EnquiryFormField>> = {
  customerName: "name",
  customerEmail: "email",
  phone: "phone",
  phoneCountryCode: "countryCode",
  travelDate: "travelDate",
  travellers: "travellers",
  message: "message",
};

const EMPTY_ENQUIRY_FORM = {
  name: "",
  phone: "",
  email: "",
  travelDate: "",
  travellers: "1",
  message: "",
};

type EnquiryTextField = keyof typeof EMPTY_ENQUIRY_FORM;

const toTravellersCount = (rawTravellers: string) =>
  Math.max(1, parseInt(rawTravellers || "1", 10) || 1);

const enquiryFieldBorderClass = (hasError: boolean) =>
  hasError ? "border-rose-400" : "border-gray-300 focus-within:border-[#1877F2]";

interface PackageDetailViewProps {
  pkg: TourPackage;
  relatedPackages: TourPackage[];
}

export default function PackageDetailView({
  pkg,
  relatedPackages,
}: PackageDetailViewProps) {
  const [openDays, setOpenDays] = useState<number[]>([1]);

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [countryCode, setCountryCode] = useState("+91");

  const [sidebarForm, setSidebarForm] = useState(EMPTY_ENQUIRY_FORM);
  const [enquiryErrors, setEnquiryErrors] = useState<FieldErrors<EnquiryFormField>>({});
  const [hasAttemptedEnquiry, setHasAttemptedEnquiry] = useState(false);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);

  const settings = useSiteSettings();
  const { user, isLoggedIn, refreshMe } = useAuth();
  const [applyLoyalty, setApplyLoyalty] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    discountText: string;
  } | null>(null);

  const travellersCount = toTravellersCount(sidebarForm.travellers);
  const baseEstimate = pkg.price * travellersCount;
  const availableLoyaltyPoints = isLoggedIn && user ? user.loyaltyPoints : 0;
  const pointValue = (settings.loyaltyDisplay?.pointValuePaise ?? 100) / 100;

  const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const priceAfterCoupon = Math.max(0, baseEstimate - couponDiscount);

  const maxRedeemablePoints = Math.min(
    availableLoyaltyPoints,
    Math.floor(priceAfterCoupon / (pointValue || 1))
  );
  const loyaltyDiscount = applyLoyalty ? maxRedeemablePoints * pointValue : 0;

  const totalSavings = couponDiscount + loyaltyDiscount;
  const finalPrice = Math.max(0, baseEstimate - totalSavings);

interface PublicCouponChip {
  code: string;
  discountPercent?: number;
  discountAmount?: number;
}

  const publicCoupons = (settings.publicCoupons || []) as PublicCouponChip[];

  const handleApplyCoupon = async (codeToApply?: string, travellers = travellersCount) => {
    const raw = (codeToApply || couponInput).trim().toUpperCase();
    if (!raw) {
      setCouponError("Please enter a valid coupon code");
      return;
    }

    setIsValidatingCoupon(true);
    setCouponError("");

    try {
      const res = await validateCoupon({
        code: raw,
        packageSlug: pkg.slug,
        travellers,
      });

      const discountRupees = Math.round(res.discountPaise / 100);
      setAppliedCoupon({
        code: res.code,
        discountAmount: discountRupees,
        discountText: res.discountType === "percent" ? "PERCENT OFF" : "FLAT OFF",
      });
      setCouponError("");
      setCouponInput("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Invalid coupon code";
      setCouponError(msg);
      setAppliedCoupon(null);
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError("");
    setCouponInput("");
  };

  const [prefilledFromUser, setPrefilledFromUser] = useState<typeof user>(null);
  if (user && isLoggedIn && prefilledFromUser !== user) {
    setPrefilledFromUser(user);
    setSidebarForm((prev) => ({
      ...prev,
      name: prev.name || user.name || "",
      email: prev.email || user.email || "",
    }));
  }

  const bookingFormRef = useRef<HTMLDivElement>(null);
  const [isFormInView, setIsFormInView] = useState(false);

  useEffect(() => {
    const target = bookingFormRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsFormInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const scrollToBookingForm = () => {
    if (bookingFormRef.current) {
      bookingFormRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
      const firstInput = bookingFormRef.current.querySelector<HTMLInputElement>("input");
      if (firstInput) {
        setTimeout(() => firstInput.focus({ preventScroll: true }), 450);
      }
    } else {
      const el = document.getElementById("booking-form");
      el?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const pricePaise = pkg.pricePaise || toPaise(pkg.price);
  const origPaise =
    pkg.originalPricePaise ?? (pkg.originalPrice ? toPaise(pkg.originalPrice) : null);
  const pricing = getPricingDisplay(pricePaise, origPaise);
  const originalPrice = pricing.originalPricePaise
    ? Math.round(pricing.originalPricePaise / 100)
    : 0;
  const savings = pricing.savePaise ? Math.round(pricing.savePaise / 100) : 0;

  const parenMatch = pkg.title.match(/^(.*?)\s*\((.*?)\)\s*$/);
  const mainTitle = parenMatch ? parenMatch[1].trim() : pkg.title;

  const fallbackImages = [
    "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=800&q=80",
  ];

  const galleryImages = [
    pkg.images?.[0] || pkg.image || fallbackImages[0],
    pkg.images?.[1] || fallbackImages[1],
    pkg.images?.[2] || fallbackImages[2],
    pkg.images?.[3] || fallbackImages[3],
  ];

  const toggleDay = (dayNum: number) => {
    setOpenDays((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum]
    );
  };

  const expandAllDays = () => {
    setOpenDays((pkg.itinerary || []).map((d) => d.day));
  };

  const collapseAllDays = () => {
    setOpenDays([]);
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const handleDownloadBrochure = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const revalidateEnquiry = (values: typeof EMPTY_ENQUIRY_FORM, code: string) => {
    if (!hasAttemptedEnquiry) return;
    const result = validateForm(enquiryFormSchema, { ...values, countryCode: code });
    setEnquiryErrors(result.success ? {} : result.errors);
  };

  const updateEnquiryField = (field: EnquiryTextField, value: string) => {
    const next = { ...sidebarForm, [field]: value };
    setSidebarForm(next);
    revalidateEnquiry(next, countryCode);
    const nextTravellersCount = toTravellersCount(next.travellers);
    if (appliedCoupon && nextTravellersCount !== travellersCount) {
      void handleApplyCoupon(appliedCoupon.code, nextTravellersCount);
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedEnquiry(true);
    setSubmitError("");

    const result = validateForm(enquiryFormSchema, { ...sidebarForm, countryCode });
    if (!result.success) {
      setEnquiryErrors(result.errors);
      return;
    }
    setEnquiryErrors({});
    setIsSubmittingQuote(true);

    try {
      const res = await submitEnquiry(
        {
          packageSlug: pkg.slug,
          travellers: result.data.travellers,
          travelDate: result.data.travelDate || null,
          customerName: result.data.name,
          customerEmail: result.data.email,
          phoneCountryCode: result.data.countryCode,
          phone: result.data.phone,
          message: result.data.message || null,
          pagePath: typeof window !== "undefined" ? window.location.pathname : null,
          couponCode: appliedCoupon?.code || null,
          redeemLoyaltyPoints: applyLoyalty,
        },
        newIdempotencyKey(),
      );

      await refreshMe();

      setSubmittedReference(res.reference);
      setSidebarForm(EMPTY_ENQUIRY_FORM);
      setHasAttemptedEnquiry(false);
      setApplyLoyalty(false);
      setAppliedCoupon(null);
    } catch (err: unknown) {
      setEnquiryErrors(apiFieldErrors(err, ENQUIRY_API_FIELDS));
      setSubmitError(toUserMessage(err));
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const faqs =
    pkg.faqs && pkg.faqs.length > 0
      ? pkg.faqs.map((f) => ({ q: f.question, a: f.answer }))
      : [
          {
            q: `What are the must-visit places in ${pkg.location}?`,
            a: `In ${pkg.location}, must-visit attractions include iconic historical landmarks, pristine beaches, scenic view points, and local cultural markets—all covered in our curated itinerary.`,
          },
          {
            q: "Do tour packages include entrance fees?",
            a: "Yes! All standard monument tickets, national park permits, and entry passes mentioned in the itinerary are included in the package price.",
          },
          {
            q: "What type of accommodation is included?",
            a: `We provide verified luxury accommodations (${pkg.hotel?.stars || pkg.hotelStars || 5}-Star Resorts / Luxury Hotels) with daily breakfast, private bathrooms, Wi-Fi, and 24-hour front desk support.`,
          },
          {
            q: "Will I get a full refund if I cancel my trip?",
            a: "Yes, free cancellation is available up to 7 days prior to departure for a 100% full refund minus minimal banking gateway fees.",
          },
        ];

  return (
    <div className="w-full bg-[#FFFFFF] font-sans antialiased text-[#111827] pb-0 relative">
      <section className="relative w-full overflow-hidden bg-black py-7 sm:py-9 flex items-center min-h-[160px] sm:min-h-[190px]">
        <div className="absolute inset-0 z-0">
          <Image
            src={pkg.image}
            alt={pkg.title}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-105"
          />
          <div className="absolute inset-0 bg-black/65" />
        </div>

        <div className="container relative z-10 text-left px-6 sm:px-10 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs sm:text-[13px] text-white/80 mb-2.5 font-normal"
          >
            <Link
              href="/"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Home
            </Link>
            <span className="text-white/40">/</span>
            <Link
              href="/tour-packages"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              Tour Packages
            </Link>
            <span className="text-white/40">/</span>
            <span className="text-sky-300 font-medium truncate max-w-xs sm:max-w-md">
              {mainTitle}
            </span>
          </nav>

          <h1 className="text-xl sm:text-2xl lg:text-[28px] font-semibold text-white tracking-tight leading-snug max-w-4xl">
            {mainTitle}
          </h1>
        </div>
      </section>

      <section className="py-8 sm:py-10 lg:py-12">
        <div className="container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8 space-y-10 sm:space-y-12">
              <div className="grid grid-cols-2 gap-2 sm:gap-3.5 h-[220px] xs:h-[270px] sm:h-[380px] md:h-[430px]">
                <div className="relative w-full h-full rounded-md overflow-hidden bg-gray-100 group">
                  <Image
                    src={galleryImages[0]}
                    alt={`${pkg.title} - Main Feature`}
                    fill
                    priority
                    sizes="(max-width: 1024px) 50vw, 460px"
                    className="object-cover group-hover:scale-102 transition-transform duration-500"
                  />
                </div>

                <div className="grid grid-cols-2 grid-rows-2 gap-2 sm:gap-3.5 h-full">
                  <div className="col-span-2 relative w-full h-full rounded-md overflow-hidden bg-gray-100 group">
                    <Image
                      src={galleryImages[1]}
                      alt={`${pkg.title} - Landmark`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 50vw, 460px"
                      className="object-cover group-hover:scale-102 transition-transform duration-500"
                    />
                  </div>

                  <div className="relative w-full h-full rounded-md overflow-hidden bg-gray-100 group">
                    <Image
                      src={galleryImages[2]}
                      alt={`${pkg.title} - Experience 1`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 25vw, 230px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="relative w-full h-full rounded-md overflow-hidden bg-gray-100 group">
                    <Image
                      src={galleryImages[3]}
                      alt={`${pkg.title} - Experience 2`}
                      fill
                      priority
                      sizes="(max-width: 1024px) 25vw, 230px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 md:mt-10">
                <h2 className="text-2xl sm:text-[26px] font-semibold text-gray-900 mb-3 tracking-tight">
                  About Tour Package
                </h2>
                <p className="text-sm sm:text-[15px] text-gray-600 leading-relaxed font-normal mb-7">
                  {pkg.overview || pkg.description}
                </p>

                <div className="rounded-2xl border border-gray-200/90 bg-white p-4 sm:p-8 shadow-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-y-5 sm:gap-y-7 gap-x-4 sm:gap-x-8">
                    <div className="flex items-center gap-3.5">
                      <Building className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                      <div>
                        <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                          Accommodation
                        </span>
                        <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                          {pkg.hotel?.stars ? `${pkg.hotel.stars} Star Hotel` : pkg.hotelStars ? `${pkg.hotelStars} Star Hotel` : pkg.hotel?.name || pkg.hotelName || "Luxury Hotel"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <Utensils className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                      <div>
                        <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                          Meals
                        </span>
                        <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                          Breakfast & Dinner
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <Car className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                      <div>
                        <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                          Transportation
                        </span>
                        <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                          Private AC Vehicle
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <Clock className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                      <div>
                        <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                          Duration
                        </span>
                        <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                          {pkg.duration}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <Navigation className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                      <div>
                        <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                          Travel Type
                        </span>
                        <span className="text-sm sm:text-[15px] font-semibold text-gray-900 capitalize">
                          {pkg.travelType}
                        </span>
                      </div>
                    </div>

                    {pkg.category && (
                      <div className="flex items-center gap-3.5">
                        <Tag className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                        <div>
                          <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                            Category
                          </span>
                          <span className="text-sm sm:text-[15px] font-semibold text-gray-900 capitalize">
                            {pkg.category}
                          </span>
                        </div>
                      </div>
                    )}

                    {pkg.tripFacts?.groupSize && (
                      <div className="flex items-center gap-3.5">
                        <Users className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                        <div>
                          <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                            Group Size
                          </span>
                          <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                            {pkg.tripFacts.groupSize}
                          </span>
                        </div>
                      </div>
                    )}

                    {pkg.tripFacts?.languages && (
                      <div className="flex items-center gap-3.5">
                        <Languages className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                        <div>
                          <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                            Language
                          </span>
                          <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                            {pkg.tripFacts.languages}
                          </span>
                        </div>
                      </div>
                    )}

                    {pkg.tripFacts?.bestSeason && (
                      <div className="flex items-center gap-3.5">
                        <Leaf className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                        <div>
                          <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                            Best Season
                          </span>
                          <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                            {pkg.tripFacts.bestSeason}
                          </span>
                        </div>
                      </div>
                    )}

                    {pkg.tripFacts?.startingPoint && (
                      <div className="flex items-center gap-3.5">
                        <Compass className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                        <div>
                          <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                            Starting Point
                          </span>
                          <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                            {pkg.tripFacts.startingPoint}
                          </span>
                        </div>
                      </div>
                    )}

                    {pkg.tripFacts?.endingPoint && (
                      <div className="flex items-center gap-3.5">
                        <Compass className="w-5 h-5 text-gray-500 shrink-0 stroke-[1.6]" />
                        <div>
                          <span className="block text-xs sm:text-[13px] text-gray-500 font-normal">
                            Ending Point
                          </span>
                          <span className="text-sm sm:text-[15px] font-semibold text-gray-900">
                            {pkg.tripFacts.endingPoint}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl sm:text-[26px] font-semibold text-gray-900 tracking-tight">
                    Tour Itinerary
                  </h2>
                  <div className="flex items-center gap-2">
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
                    <span>{pkg.location} </span>
                    <span className="font-normal text-gray-500 text-xs sm:text-sm">
                      ( Departure: 8:00 am - 8:30am )
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white px-6 sm:px-8 py-2 shadow-xs">
                  {(pkg.itinerary || []).map((dayItem) => {
                    const isOpen = openDays.includes(dayItem.day);
                    const dayPadded =
                      dayItem.day < 10 ? `0${dayItem.day}` : dayItem.day;

                    return (
                      <div key={dayItem.day} className="py-5 sm:py-6 first:pt-4 last:pb-4 border-b border-gray-100 last:border-0">
                        <button
                          type="button"
                          onClick={() => toggleDay(dayItem.day)}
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

                          <div className="shrink-0 text-gray-500 pl-2">
                            <svg
                              className={`w-3.5 h-3.5 fill-gray-500 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                                }`}
                              viewBox="0 0 24 24"
                            >
                              <path d="M7 10l5 5 5-5z" />
                            </svg>
                          </div>
                        </button>

                        <div
                          className={`grid transition-all duration-300 ease-in-out ${isOpen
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
                                <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
                                  <svg className="w-4 h-4 text-[#1877F2] fill-[#1877F2] shrink-0 mt-0.5 sm:mt-0" viewBox="0 0 24 24">
                                    <path d="M12 2L2 12l10 10 10-10L12 2zm0 5.5l4.5 4.5-4.5 4.5-4.5-4.5 4.5-4.5z" />
                                  </svg>
                                  <span className="font-semibold text-gray-950 w-28 sm:w-32 shrink-0">
                                    Transport
                                  </span>
                                  <span className="text-gray-900 font-semibold shrink-0">:</span>
                                  <span className="text-gray-700 font-normal ml-1">
                                    {dayItem.transport || "Car, Flight, Boat"}
                                  </span>
                                </div>

                                <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
                                  <svg className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5 sm:mt-0" viewBox="0 0 24 24" fill="none">
                                    <circle cx="12" cy="12" r="9" fill="#1877F2" />
                                    <path d="M7 12h2.5l1.5-3 2 6 1.5-3H17" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                  </svg>
                                  <span className="font-semibold text-gray-950 w-28 sm:w-32 shrink-0">
                                    Activities
                                  </span>
                                  <span className="text-gray-900 font-semibold shrink-0">:</span>
                                  <span className="text-gray-700 font-normal ml-1">
                                    {dayItem.activities && dayItem.activities.length > 0
                                      ? dayItem.activities.join(", ")
                                      : "Sightseeing, Guided Heritage Walk, Sunset Viewpoint, Cultural Show."}
                                  </span>
                                </div>

                                <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
                                  <svg className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5 sm:mt-0" viewBox="0 0 24 24" fill="none" stroke="#1877F2" strokeWidth="2">
                                    <circle cx="12" cy="12" r="9" />
                                    <circle cx="12" cy="12" r="3.5" fill="#1877F2" stroke="none" />
                                  </svg>
                                  <span className="font-semibold text-gray-950 w-28 sm:w-32 shrink-0">
                                    Meals
                                  </span>
                                  <span className="text-gray-900 font-semibold shrink-0">:</span>
                                  <span className="text-gray-700 font-normal ml-1">
                                    {dayItem.meals || "Breakfast, Lunch, Snacks"}
                                  </span>
                                </div>

                                <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm">
                                  <svg className="w-4 h-4 text-[#1877F2] shrink-0 mt-0.5 sm:mt-0" viewBox="0 0 24 24" fill="none" stroke="#1877F2" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                  </svg>
                                  <span className="font-semibold text-gray-950 w-28 sm:w-32 shrink-0">
                                    Accomodation
                                  </span>
                                  <span className="text-gray-900 font-semibold shrink-0">:</span>
                                  <span className="text-gray-700 font-normal ml-1">
                                    {dayItem.stay || pkg.hotelName || "Luxury Heritage Resort"}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-10">
                <h2 className="text-2xl sm:text-[26px] font-semibold text-gray-900 mb-6 tracking-tight">
                  Package Features List
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                      Include Features
                    </h3>
                    <ul className="space-y-3.5">
                      {(pkg.inclusions || []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="w-4.5 h-4.5 text-[#1877F2] shrink-0 mt-0.5"
                            strokeWidth={1.8}
                          />
                          <span className="text-xs sm:text-sm text-gray-600 font-normal leading-normal">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                      Exclude Features
                    </h3>
                    <ul className="space-y-3.5">
                      {(pkg.exclusions || []).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <XCircle
                            className="w-4.5 h-4.5 text-[#EF4444] shrink-0 mt-0.5"
                            strokeWidth={1.8}
                          />
                          <span className="text-xs sm:text-sm text-gray-600 font-normal leading-normal">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <h2 className="text-2xl sm:text-[26px] font-semibold text-gray-900 mb-4 tracking-tight">
                  Additional Info
                </h2>
                <div className="space-y-3.5">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4.5 h-4.5 text-[#1877F2] shrink-0 mt-0.5"
                      strokeWidth={1.8}
                    />
                    <span className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">
                      <strong className="text-gray-800 font-medium">
                        Free Cancellation
                      </strong>{" "}
                      – Some tours offer free cancellation up to a certain period (e.g.,
                      24–48 hours before departure).
                    </span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4.5 h-4.5 text-[#1877F2] shrink-0 mt-0.5"
                      strokeWidth={1.8}
                    />
                    <span className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">
                      <strong className="text-gray-800 font-medium">
                        Health & Safety Guidelines
                      </strong>{" "}
                      – COVID-19 regulations, vaccinations, or travel restrictions.
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <h2 className="text-2xl sm:text-[26px] font-semibold text-gray-900 mb-4 tracking-tight">
                  Frequently Asked & Question
                </h2>
                <div className="space-y-3.5">
                  {faqs.map((faq, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div
                        key={idx}
                        className={`rounded-xl transition-all duration-300 overflow-hidden ${isOpen
                          ? "bg-white shadow-[0_8px_25px_rgba(0,0,0,0.06)] p-5 sm:p-6 "
                          : "bg-[#F3F4F6] hover:bg-[#EBEEF2] p-5 sm:p-6"
                          }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between gap-4 text-left cursor-pointer focus:outline-none select-none"
                        >
                          <span
                            className={`text-sm sm:text-base font-semibold leading-snug transition-colors duration-200 ${isOpen ? "text-[#1877F2]" : "text-gray-900"
                              }`}
                          >
                            {faq.q}
                          </span>

                          <div className="shrink-0 ml-2">
                            <svg
                              viewBox="0 0 10 6"
                              fill="currentColor"
                              className={`w-2.5 h-2.5 transition-transform duration-300 ease-in-out ${isOpen
                                ? "text-[#1877F2] rotate-180"
                                : "text-[#4B5563] rotate-0"
                                }`}
                            >
                              <path d="M0 0L5 6L10 0H0Z" />
                            </svg>
                          </div>
                        </button>

                        <div
                          className={`grid transition-all duration-300 ease-in-out ${isOpen
                            ? "grid-rows-[1fr] opacity-100 mt-3 pt-1"
                            : "grid-rows-[0fr] opacity-0 mt-0 pt-0"
                            }`}
                        >
                          <div className="overflow-hidden">
                            <p className="text-xs sm:text-sm text-[#4B5563] leading-relaxed font-normal">
                              {faq.a}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <PackageReviewsSection
                packageTitle={mainTitle}
                destination={pkg.destination || pkg.location}
                rating={pkg.rating}
                reviewsCount={pkg.reviewsCount}
                packageSlug={pkg.slug}
              />
            </div>

            <div
              id="booking-form"
              ref={bookingFormRef}
              className="lg:col-span-4 lg:sticky lg:top-24 scroll-mt-24"
            >
              <div className="bg-white rounded-xl border border-gray-200/90 shadow-sm p-5 sm:p-6 relative">
                <div className="flex items-center gap-2.5 mb-5">
                  <button
                    type="button"
                    onClick={handleDownloadBrochure}
                    className="flex-1 py-2.5 px-3.5 rounded-lg border border-gray-200 hover:border-[#1877F2] bg-white hover:bg-blue-50/40 text-[#00285C] font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#1877F2]" />
                    <span>Download Brochure</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share package"
                    className="w-10 h-10 rounded-lg border border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 flex items-center justify-center text-gray-600 shadow-2xs transition-colors cursor-pointer shrink-0"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>

                {savings > 0 ? (
                  <div className="rounded-xl border border-[#FDE68A] bg-[#FFFDF7] p-4 sm:p-5 mb-5 flex items-center justify-between shadow-2xs">
                    <div className="flex flex-col items-start">
                      <span className="text-xs font-semibold text-[#C2410C] uppercase tracking-wide mb-1">
                        SPECIAL OFFER
                      </span>
                      <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#1E293B] mb-2.5">
                        <Clock className="w-3.5 h-3.5 text-[#1E293B] stroke-[2.2]" />
                        <span>
                          {pkg.nights && pkg.days
                            ? `${pkg.nights} Nights / ${pkg.days} Days`
                            : pkg.duration}
                        </span>
                      </div>
                      <span className="badge-shine relative overflow-hidden inline-flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-xs font-semibold shadow-2xs rounded-md">
                        <Tag className="w-3.5 h-3.5 stroke-[2.2]" />
                        Save ₹{savings.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <div className="flex flex-col text-right items-end">
                      <div className="flex items-center justify-end gap-1.5 text-[11px] font-semibold text-[#475569] uppercase tracking-wide">
                        <span>STARTING FROM</span>
                        <span className="line-through text-slate-400 font-semibold">
                          ₹{originalPrice.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <span className="text-2xl sm:text-[30px] font-extrabold text-[#0F172A] leading-tight my-0.5">
                        ₹{pkg.price.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs font-medium text-[#64748B]">
                        per person
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 sm:p-5 mb-5 flex items-center justify-between shadow-2xs">
                    <div className="flex flex-col items-start">
                      <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
                        STANDARD RATE
                      </span>
                      <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-semibold text-[#1E293B]">
                        <Clock className="w-3.5 h-3.5 text-[#1E293B] stroke-[2.2]" />
                        <span>{pkg.duration}</span>
                      </div>
                    </div>
                    <div className="flex flex-col text-right items-end">
                      <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wide">
                        STARTING FROM
                      </span>
                      <span className="text-2xl sm:text-[30px] font-extrabold text-[#0F172A] leading-tight my-0.5">
                        ₹{pkg.price.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs font-medium text-[#64748B]">
                        per person
                      </span>
                    </div>
                  </div>
                )}

                <p className="text-xs sm:text-sm font-medium text-gray-700 mb-3.5">
                  Share your details and we&apos;ll contact you shortly.
                </p>

                {submittedReference && (
                  <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-1.5 my-3">
                    <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Enquiry Received!</span>
                    </div>
                    <p className="text-xs text-emerald-700">
                      Reference: <strong className="font-mono">{submittedReference}</strong>. Our travel specialist will call you shortly with your quotation.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmittedReference(null)}
                      className="text-xs text-emerald-800 font-semibold underline block"
                    >
                      Submit another enquiry
                    </button>
                  </div>
                )}

                <form onSubmit={handleQuoteSubmit} noValidate className="space-y-3">
                  <div>
                    <label htmlFor="enquiry-name" className="block text-xs font-medium text-gray-700 mb-1">
                      Your Name <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex items-center gap-2.5 px-3 py-3 rounded-lg border ${enquiryFieldBorderClass(Boolean(enquiryErrors.name))} bg-white transition-colors shadow-2xs`}>
                      <User className="w-4 h-4 text-gray-400 shrink-0" />
                      <input
                        type="text"
                        required
                        placeholder="Enter your name"
                        id="enquiry-name"
                        value={sidebarForm.name}
                        onChange={(e) => updateEnquiryField("name", e.target.value)}
                        aria-invalid={Boolean(enquiryErrors.name)}
                        aria-describedby="enquiry-name-error"
                        className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent placeholder:text-gray-400 font-normal"
                      />
                    </div>
                    <FieldError id="enquiry-name-error" message={enquiryErrors.name} />
                  </div>

                  <div>
                    <label htmlFor="enquiry-phone" className="block text-xs font-medium text-gray-700 mb-1">
                      Phone Number <span className="text-red-500">*</span>
                    </label>
                    <div className={`relative flex items-center rounded-lg border ${enquiryFieldBorderClass(Boolean(enquiryErrors.phone))} bg-white transition-colors shadow-2xs`}>
                      <CountryPhoneSelect
                        value={countryCode}
                        onChange={(code) => {
                          setCountryCode(code);
                          revalidateEnquiry(sidebarForm, code);
                        }}
                        buttonClassName="rounded-l-lg"
                      />

                      <div className="flex items-center gap-2 px-3 py-3 flex-1 min-w-0">
                        <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <input
                          type="tel"
                          required
                          placeholder="Enter your number"
                          id="enquiry-phone"
                          value={sidebarForm.phone}
                          onChange={(e) => updateEnquiryField("phone", e.target.value)}
                          aria-invalid={Boolean(enquiryErrors.phone)}
                          aria-describedby="enquiry-phone-error"
                          className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent placeholder:text-gray-400 font-normal min-w-0"
                        />
                      </div>
                    </div>
                    <FieldError id="enquiry-phone-error" message={enquiryErrors.phone} />
                  </div>

                  <div>
                    <label htmlFor="enquiry-email" className="block text-xs font-medium text-gray-700 mb-1">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <div className={`flex items-center gap-2.5 px-3 py-3 rounded-lg border ${enquiryFieldBorderClass(Boolean(enquiryErrors.email))} bg-white transition-colors shadow-2xs`}>
                      <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                      <input
                        type="email"
                        required
                        placeholder="Enter your email"
                        id="enquiry-email"
                        value={sidebarForm.email}
                        onChange={(e) => updateEnquiryField("email", e.target.value)}
                        aria-invalid={Boolean(enquiryErrors.email)}
                        aria-describedby="enquiry-email-error"
                        className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent placeholder:text-gray-400 font-normal"
                      />
                    </div>
                    <FieldError id="enquiry-email-error" message={enquiryErrors.email} />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    <div className="min-w-0 w-full">
                      <label className="block text-xs font-medium text-gray-700 mb-1 truncate">
                        Travel Date
                      </label>
                      <BankingDatePicker
                        value={sidebarForm.travelDate}
                        onChange={(dateStr) => updateEnquiryField("travelDate", dateStr)}
                        placeholder="Select Date"
                        className="w-full"
                        align="right"
                      />
                      <FieldError id="enquiry-travelDate-error" message={enquiryErrors.travelDate} />
                    </div>

                    <div className="min-w-0 w-full">
                      <label htmlFor="enquiry-travellers" className="block text-xs font-medium text-gray-700 mb-1 truncate">
                        Travellers
                      </label>
                      <div className={`flex items-center gap-2 px-3 py-2.5 h-[46px] rounded-lg border ${enquiryFieldBorderClass(Boolean(enquiryErrors.travellers))} bg-white transition-colors shadow-2xs w-full min-w-0`}>
                        <Users className="w-4 h-4 text-gray-400 shrink-0" />
                        <input
                          type="number"
                          min="1"
                          max="50"
                          placeholder="1"
                          id="enquiry-travellers"
                          value={sidebarForm.travellers}
                          onChange={(e) => updateEnquiryField("travellers", e.target.value)}
                          aria-invalid={Boolean(enquiryErrors.travellers)}
                          aria-describedby="enquiry-travellers-error"
                          className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent font-normal min-w-0"
                        />
                      </div>
                      <FieldError id="enquiry-travellers-error" message={enquiryErrors.travellers} />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
                        <Ticket className="w-3.5 h-3.5 text-[#1877F2]" />
                        <span>Have a Coupon Code?</span>
                      </label>
                      {appliedCoupon && (
                        <span className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Applied
                        </span>
                      )}
                    </div>

                    {!appliedCoupon ? (
                      <div className="space-y-1.5">
                        <div className="relative flex items-center rounded-lg border border-gray-300 focus-within:border-[#1877F2] bg-white transition-colors shadow-2xs overflow-hidden">
                          <div className="pl-3 pr-2 text-gray-400 shrink-0">
                            <Tag className="w-4 h-4" />
                          </div>
                          <input
                            type="text"
                            value={couponInput}
                            onChange={(e) => {
                              setCouponInput(e.target.value.toUpperCase());
                              setCouponError("");
                            }}
                            placeholder="ENTER COUPON CODE"
                            className="w-full text-xs sm:text-sm font-mono tracking-wider font-semibold text-gray-800 placeholder:text-gray-400 placeholder:font-normal placeholder:tracking-normal outline-none bg-transparent py-2.5"
                          />
                          <button
                            type="button"
                            onClick={() => void handleApplyCoupon()}
                            disabled={!couponInput.trim() || isValidatingCoupon}
                            className="px-4 py-2 mr-1 my-1 rounded-md bg-[#1877F2] hover:bg-[#00285C] active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
                          >
                            {isValidatingCoupon ? "Validating..." : "Apply"}
                          </button>
                        </div>

                        {couponError && (
                          <p className="text-[11px] text-red-600 font-medium pl-1 flex items-center gap-1">
                            <XCircle className="w-3 h-3 shrink-0" />
                            <span>{couponError}</span>
                          </p>
                        )}

                        {publicCoupons.length > 0 && (
                          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                            <span className="text-[10px] text-gray-400 font-medium">Offers:</span>
                            {publicCoupons.map((c) => (
                              <button
                                key={c.code}
                                type="button"
                                onClick={() => void handleApplyCoupon(c.code)}
                                disabled={isValidatingCoupon}
                                className="text-[10px] font-mono font-semibold text-[#1877F2] bg-blue-50 hover:bg-blue-100 border border-blue-200/80 px-2 py-0.5 rounded-md transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-50"
                              >
                                <span>{c.code}</span>
                                {c.discountPercent ? (
                                  <span className="text-gray-500 font-normal">({c.discountPercent}% OFF)</span>
                                ) : c.discountAmount ? (
                                  <span className="text-gray-500 font-normal">(₹{c.discountAmount} OFF)</span>
                                ) : null}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-lg bg-emerald-50/90 border border-emerald-200 flex items-center justify-between text-xs animate-in fade-in duration-200">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                            <Percent className="w-3.5 h-3.5 stroke-[2.5]" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-semibold text-emerald-900 text-xs">
                                {appliedCoupon.code}
                              </span>
                              <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-200/80 px-1.5 py-0.5 rounded">
                                {appliedCoupon.discountText}
                              </span>
                            </div>
                            <span className="text-[11px] text-emerald-700 font-medium block truncate">
                              ₹{appliedCoupon.discountAmount.toLocaleString("en-IN")} discount applied!
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveCoupon}
                          className="text-[11px] font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer shrink-0 ml-2"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-gray-700 flex items-center gap-1.5">
                        <Crown className="w-3.5 h-3.5 text-amber-500" />
                        <span>Kriko Loyalty Points</span>
                      </label>
                      {applyLoyalty && loyaltyDiscount > 0 && (
                        <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Redeemed
                        </span>
                      )}
                    </div>

                    {!isLoggedIn || !user ? (
                      <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-200 text-xs text-gray-600 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                          <span className="text-[11px]">Sign in to use your loyalty points</span>
                        </div>
                        <Link
                          href="/login"
                          className="text-[11px] font-semibold text-[#1877F2] hover:underline shrink-0 ml-2"
                        >
                          Sign In
                        </Link>
                      </div>
                    ) : !applyLoyalty ? (
                      <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/80 transition-all">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                              <Crown className="w-3.5 h-3.5 stroke-[2.2]" />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-semibold text-gray-900">
                                  {availableLoyaltyPoints.toLocaleString("en-IN")} Points
                                </span>
                                {availableLoyaltyPoints > 0 && (
                                  <span className="text-[10px] font-semibold text-amber-800 bg-amber-200/80 px-1.5 py-0.2 rounded">
                                    ₹{(availableLoyaltyPoints * pointValue).toLocaleString("en-IN")} OFF
                                  </span>
                                )}
                              </div>
                              <p className="text-[10.5px] text-gray-500 truncate">
                                1 pt = ₹{pointValue} instant discount on this booking
                              </p>
                            </div>
                          </div>
                          {availableLoyaltyPoints > 0 && (
                            <button
                              type="button"
                              onClick={() => setApplyLoyalty(true)}
                              className="px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-600 active:scale-95 text-white text-xs font-semibold transition-all cursor-pointer shrink-0 shadow-2xs"
                            >
                              Apply
                            </button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-300 flex items-center justify-between text-xs animate-in fade-in duration-200">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-full bg-amber-200 text-amber-800 flex items-center justify-center shrink-0">
                            <Crown className="w-3.5 h-3.5 stroke-[2.2]" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-amber-950 text-xs">
                                {maxRedeemablePoints.toLocaleString("en-IN")} Points Redeemed
                              </span>
                            </div>
                            <span className="text-[11px] text-amber-800 font-medium block truncate">
                              Instant loyalty cashback applied!
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setApplyLoyalty(false)}
                          className="text-[11px] font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer shrink-0 ml-2"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  {(appliedCoupon || (applyLoyalty && loyaltyDiscount > 0)) && (
                    <div className="p-3 rounded-lg bg-gray-50 border border-gray-200/80 space-y-1.5 text-xs text-gray-700 animate-in fade-in duration-150">
                      <div className="flex items-center justify-between">
                        <span>Price ({travellersCount} {travellersCount === 1 ? "Traveller" : "Travellers"})</span>
                        <span className="font-medium text-gray-500 line-through">
                          ₹{baseEstimate.toLocaleString("en-IN")}
                        </span>
                      </div>

                      {appliedCoupon && (
                        <div className="flex items-center justify-between text-emerald-700 font-semibold">
                          <span className="flex items-center gap-1">
                            <Tag className="w-3 h-3 text-emerald-600" />
                            Coupon Savings ({appliedCoupon.code})
                          </span>
                          <span>- ₹{appliedCoupon.discountAmount.toLocaleString("en-IN")}</span>
                        </div>
                      )}

                      {applyLoyalty && loyaltyDiscount > 0 && (
                        <div className="flex items-center justify-between text-amber-800 font-semibold">
                          <span className="flex items-center gap-1">
                            <Crown className="w-3.5 h-3.5 text-amber-600" />
                            Loyalty Redeemed ({maxRedeemablePoints.toLocaleString("en-IN")} pts)
                          </span>
                          <span>- ₹{loyaltyDiscount.toLocaleString("en-IN")}</span>
                        </div>
                      )}

                      {appliedCoupon && applyLoyalty && loyaltyDiscount > 0 && (
                        <div className="flex items-center justify-between text-gray-600 text-[11px] pt-0.5">
                          <span>Total Savings</span>
                          <span className="font-semibold text-emerald-700">
                            - ₹{totalSavings.toLocaleString("en-IN")}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1.5 border-t border-gray-200 font-semibold text-gray-900 text-sm">
                        <span>Effective Price</span>
                        <span className="text-[#1877F2] font-extrabold text-base">
                          ₹{finalPrice.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  )}

                  {submitError && (
                    <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                      <XCircle className="w-4 h-4 shrink-0 text-red-600" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <div>
                    <label htmlFor="enquiry-message" className="block text-xs font-medium text-gray-700 mb-1">
                      Message (Optional)
                    </label>
                    <div className={`flex items-start gap-2.5 px-3 py-3 rounded-lg border ${enquiryFieldBorderClass(Boolean(enquiryErrors.message))} bg-white transition-colors shadow-2xs`}>
                      <MessageSquare className="w-4 h-4 text-gray-400 shrink-0 mt-1" />
                      <textarea
                        rows={2}
                        placeholder="Tell us about any special requirements"
                        id="enquiry-message"
                        value={sidebarForm.message}
                        onChange={(e) => updateEnquiryField("message", e.target.value)}
                        aria-invalid={Boolean(enquiryErrors.message)}
                        aria-describedby="enquiry-message-error"
                        className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent placeholder:text-gray-400 font-normal resize-none"
                      />
                    </div>
                    <FieldError id="enquiry-message-error" message={enquiryErrors.message} />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingQuote}
                    className="w-full py-3 rounded-lg text-white font-medium text-sm shadow-sm active:scale-98 transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1 bg-[#1877F2] hover:bg-[#00285C]"
                  >
                    <Send className="w-4 h-4 text-white relative z-10" />
                    <span className="relative z-10">
                      {isSubmittingQuote ? "Submitting Request..." : "Book Now"}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      <RelevantPackagesSlider packages={relatedPackages} />

      <aside
        aria-label="Mobile booking action bar"
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200/90 shadow-[0_-2px_15px_rgba(0,0,0,0.08)] px-4 py-2.5 flex items-center justify-between transition-all duration-300 ${isFormInView ? "opacity-0 pointer-events-none translate-y-full" : "opacity-100 translate-y-0"
          }`}
      >
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 leading-none mb-1">
            <span className="text-[10.5px] font-normal text-gray-500">
              Starting from
            </span>
            {originalPrice > (totalSavings > 0 ? finalPrice : pkg.price) && (
              <span className="line-through text-gray-400 text-xs font-normal">
                ₹{originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-semibold text-gray-900 leading-tight">
              ₹{(totalSavings > 0 ? finalPrice : pkg.price).toLocaleString("en-IN")}
            </span>
            <span className="text-[11px] text-gray-400 font-normal">/ person</span>
          </div>
          {totalSavings > 0 ? (
            <div className="mt-1">
              <span className="badge-shine relative overflow-hidden inline-flex items-center gap-1 px-2.5 py-0.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[10px] font-medium shadow-2xs rounded-md">
                <Tag className="w-2.5 h-2.5 stroke-[2.2]" />
                <span>Save ₹{(savings + totalSavings).toLocaleString("en-IN")}</span>
              </span>
            </div>
          ) : savings > 0 ? (
            <div className="mt-1">
              <span className="badge-shine relative overflow-hidden inline-flex items-center gap-1 px-2.5 py-0.5 bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-[10px] font-medium shadow-2xs rounded-md">
                <Tag className="w-2.5 h-2.5 stroke-[2.2]" />
                <span>Save ₹{savings.toLocaleString("en-IN")}</span>
              </span>
            </div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={scrollToBookingForm}
          className="px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#00285C] active:scale-95 text-white font-medium text-xs sm:text-sm shadow-xs transition-colors cursor-pointer flex items-center gap-1.5 shrink-0 ml-3"
        >
          <span>Book Now</span>
          <ArrowDown className="w-3.5 h-3.5 opacity-90" />
        </button>
      </aside>
    </div>
  );
}