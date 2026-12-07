"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Mail, MessageSquare, Send, User, Users, XCircle } from "lucide-react";
import { MdVerifiedUser } from "react-icons/md";
import CountryPhoneSelect from "@/components/shared/CountryPhoneSelect";
import BankingDatePicker from "@/components/shared/DateTimePicker";
import FieldError from "@/components/shared/FieldError";
import { useAuth } from "@/components/shared/AuthContext";
import { useSiteSettings } from "@/components/shared/SettingsContext";
import { submitEnquiry, validateCoupon } from "@/lib/api/enquiries";
import { toUserMessage } from "@/lib/api/errors";
import { newIdempotencyKey } from "@/lib/idempotency";
import { toPaise } from "@/lib/format";
import { estimateLoyaltyRedemption } from "@/lib/loyalty-estimate";
import { getPricingDisplay } from "@/lib/pricing-display";
import { enquiryFormSchema, type EnquiryFormField } from "@/lib/validation/forms";
import { apiFieldErrors, validateForm, type FieldErrors } from "@/lib/validation/field-errors";
import { isValidPhoneForCountry, requiredEmailRule } from "@/lib/validation/rules";
import type { AppliedCoupon, SubmittedEnquiry, TourPackage } from "../types";
import BookingCouponField from "./BookingCouponField";
import BookingLoyaltyField from "./BookingLoyaltyField";
import BookingPriceBreakdown from "./BookingPriceBreakdown";
import BookingPriceCard from "./BookingPriceCard";
import EnquirySuccessCard from "./EnquirySuccessCard";
import MobileBookingBar from "./MobileBookingBar";

interface PackageBookingSidebarProps {
  pkg: TourPackage;
}

interface EnquiryFieldShellProps {
  hasError: boolean;
  className?: string;
  children: React.ReactNode;
}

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

const INDIA_COUNTRY_CODE = "+91";
const STICKY_HEADER_OFFSET = 85;
const BOOKING_FORM_ID = "booking-form";

type EnquiryTextField = keyof typeof EMPTY_ENQUIRY_FORM;

const toTravellersCount = (rawTravellers: string) =>
  Math.max(1, parseInt(rawTravellers || "1", 10) || 1);

const phoneMaxLength = (countryCode: string) => (countryCode === INDIA_COUNTRY_CODE ? 10 : 15);

const preventEnterSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === "Enter") e.preventDefault();
};

const INPUT_CLASS =
  "w-full text-xs sm:text-sm text-gray-800 outline-none focus:outline-none border-none bg-transparent placeholder:text-gray-400 font-normal min-w-0";

function EnquiryFieldShell({ hasError, className = "", children }: EnquiryFieldShellProps) {
  return (
    <div
      className={`flex items-center gap-2 px-3 rounded-lg border bg-white transition-colors ${
        hasError ? "border-rose-400" : "border-gray-300 focus-within:border-[#1877F2]"
      } ${className}`}
    >
      {children}
    </div>
  );
}

const scrollToElement = (el: HTMLElement) => {
  const top = el.getBoundingClientRect().top + window.scrollY - STICKY_HEADER_OFFSET;
  window.scrollTo({ top, behavior: "smooth" });
};

function ValidMark() {
  return (
    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 animate-in zoom-in-75 duration-200" />
  );
}

export default function PackageBookingSidebar({ pkg }: PackageBookingSidebarProps) {
  const settings = useSiteSettings();
  const { user, isLoggedIn, refreshMe } = useAuth();

  const [countryCode, setCountryCode] = useState(INDIA_COUNTRY_CODE);
  const [sidebarForm, setSidebarForm] = useState(EMPTY_ENQUIRY_FORM);
  const [enquiryErrors, setEnquiryErrors] = useState<FieldErrors<EnquiryFormField>>({});
  const [hasAttemptedEnquiry, setHasAttemptedEnquiry] = useState(false);
  const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<SubmittedEnquiry | null>(null);
  const [submitError, setSubmitError] = useState("");

  const [applyLoyalty, setApplyLoyalty] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  const bookingFormRef = useRef<HTMLDivElement>(null);
  const [isFormInView, setIsFormInView] = useState(false);

  const [prefilledFromUser, setPrefilledFromUser] = useState<typeof user>(null);
  if (user && isLoggedIn && prefilledFromUser !== user) {
    setPrefilledFromUser(user);
    setSidebarForm((prev) => ({
      ...prev,
      name: prev.name || user.name || "",
      email: prev.email || user.email || "",
    }));
  }

  const unitPricePaise = pkg.pricePaise || toPaise(pkg.price);
  const originalPricePaise =
    pkg.originalPricePaise ?? (pkg.originalPrice ? toPaise(pkg.originalPrice) : null);
  const pricing = getPricingDisplay(unitPricePaise, originalPricePaise);
  const durationLabel =
    pkg.nights && pkg.days ? `${pkg.nights} Nights / ${pkg.days} Days` : pkg.duration;

  const travellersCount = toTravellersCount(sidebarForm.travellers);
  const estimatePaise = unitPricePaise * travellersCount;
  const availableLoyaltyPoints = isLoggedIn && user ? user.loyaltyPoints : 0;
  const pointValuePaise = settings.loyaltyDisplay?.pointValuePaise ?? 100;
  const couponDiscountPaise = appliedCoupon ? Math.min(estimatePaise, appliedCoupon.discountPaise) : 0;
  const loyaltyEstimate = estimateLoyaltyRedemption({
    availablePoints: availableLoyaltyPoints,
    estimatePaise,
    couponDiscountPaise,
    pointValuePaise,
    redeemMaxPercentOfOrder: settings.loyaltyDisplay?.redeemMaxPercentOfOrder ?? 100,
  });
  const loyaltyDiscountPaise = applyLoyalty ? loyaltyEstimate.discountPaise : 0;
  const totalSavingsPaise = couponDiscountPaise + loyaltyDiscountPaise;
  const finalPricePaise = Math.max(0, estimatePaise - totalSavingsPaise);
  const publicCoupons = settings.publicCoupons ?? [];

  const isPhoneValid = isValidPhoneForCountry(countryCode, sidebarForm.phone);
  const isEmailValid = requiredEmailRule.safeParse(sidebarForm.email).success;

  const scrollToBookingForm = () => {
    const el = bookingFormRef.current;
    if (!el) return;
    scrollToElement(el);
    const firstInput = el.querySelector<HTMLInputElement>("input");
    if (firstInput) {
      setTimeout(() => firstInput.focus({ preventScroll: true }), 500);
    }
  };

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

  useEffect(() => {
    if (window.location.hash !== `#${BOOKING_FORM_ID}`) return;
    const el = bookingFormRef.current;
    if (!el) return;
    const timer = setTimeout(() => scrollToElement(el), 350);
    return () => clearTimeout(timer);
  }, []);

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

      setAppliedCoupon({
        code: res.code,
        discountPaise: res.discountPaise,
        discountText: res.discountType === "percent" ? "PERCENT OFF" : "FLAT OFF",
      });
      setCouponError("");
      setCouponInput("");
    } catch (err: unknown) {
      setCouponError(toUserMessage(err));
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

  const handleChangeCountryCode = (code: string) => {
    setCountryCode(code);
    const next = { ...sidebarForm, phone: sidebarForm.phone.slice(0, phoneMaxLength(code)) };
    setSidebarForm(next);
    revalidateEnquiry(next, code);
  };

  const handleChangePhone = (value: string) => {
    updateEnquiryField("phone", value.replace(/\D/g, "").slice(0, phoneMaxLength(countryCode)));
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
          pagePath: window.location.pathname,
          couponCode: appliedCoupon?.code || null,
          redeemLoyaltyPoints: applyLoyalty,
        },
        newIdempotencyKey(),
      );

      await refreshMe();

      setSubmittedEnquiry({
        reference: res.reference,
        name: result.data.name,
        travelDate: result.data.travelDate,
        travellers: result.data.travellers,
        phone: result.data.phone,
      });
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

  return (
    <>
      <div
        id={BOOKING_FORM_ID}
        ref={bookingFormRef}
        className="lg:col-span-4 lg:sticky lg:top-24 lg:self-start lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto scroll-mt-24 print:hidden"
      >
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-4 sm:p-5 relative transition-all">
          <BookingPriceCard pricing={pricing} durationLabel={durationLabel} />

          <div className="flex items-center gap-1.5 mb-2.5 text-emerald-700 text-xs font-medium">
            <MdVerifiedUser className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>100% Verified Partners &amp; Best Price Guarantee</span>
          </div>

          {submittedEnquiry ? (
            <EnquirySuccessCard
              enquiry={submittedEnquiry}
              countryCode={countryCode}
              durationLabel={durationLabel}
              onReset={() => setSubmittedEnquiry(null)}
            />
          ) : (
            <form onSubmit={handleQuoteSubmit} noValidate className="space-y-3">
              <p className="text-xs sm:text-sm font-medium text-gray-700">
                Share your details and we&apos;ll contact you shortly.
              </p>

              <div>
                <label htmlFor="enquiry-name" className="block text-xs font-medium text-gray-700 mb-1">
                  Your Name <span className="text-red-500">*</span>
                </label>
                <EnquiryFieldShell hasError={Boolean(enquiryErrors.name)} className="h-[46px]">
                  <User className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    id="enquiry-name"
                    autoComplete="name"
                    value={sidebarForm.name}
                    onChange={(e) => updateEnquiryField("name", e.target.value)}
                    onKeyDown={preventEnterSubmit}
                    aria-invalid={Boolean(enquiryErrors.name)}
                    aria-describedby="enquiry-name-error"
                    className={INPUT_CLASS}
                  />
                </EnquiryFieldShell>
                <FieldError id="enquiry-name-error" message={enquiryErrors.name} />
              </div>

              <div>
                <label htmlFor="enquiry-phone" className="block text-xs font-medium text-gray-700 mb-1">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <EnquiryFieldShell hasError={Boolean(enquiryErrors.phone)} className="h-[46px]">
                  <CountryPhoneSelect value={countryCode} onChange={handleChangeCountryCode} />
                  <div className="h-5 w-px bg-gray-200 shrink-0" />
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={phoneMaxLength(countryCode)}
                    placeholder="9876543210"
                    id="enquiry-phone"
                    autoComplete="tel-national"
                    value={sidebarForm.phone}
                    onChange={(e) => handleChangePhone(e.target.value)}
                    onKeyDown={preventEnterSubmit}
                    aria-invalid={Boolean(enquiryErrors.phone)}
                    aria-describedby="enquiry-phone-error"
                    className={INPUT_CLASS}
                  />
                  {isPhoneValid && <ValidMark />}
                </EnquiryFieldShell>
                <FieldError id="enquiry-phone-error" message={enquiryErrors.phone} />
              </div>

              <div>
                <label htmlFor="enquiry-email" className="block text-xs font-medium text-gray-700 mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <EnquiryFieldShell hasError={Boolean(enquiryErrors.email)} className="h-[46px]">
                  <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    id="enquiry-email"
                    autoComplete="email"
                    value={sidebarForm.email}
                    onChange={(e) => updateEnquiryField("email", e.target.value)}
                    onKeyDown={preventEnterSubmit}
                    aria-invalid={Boolean(enquiryErrors.email)}
                    aria-describedby="enquiry-email-error"
                    className={INPUT_CLASS}
                  />
                  {isEmailValid && <ValidMark />}
                </EnquiryFieldShell>
                <FieldError id="enquiry-email-error" message={enquiryErrors.email} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="min-w-0">
                  <span className="block text-xs font-medium text-gray-700 mb-1 truncate">
                    Travel Date
                  </span>
                  <BankingDatePicker
                    value={sidebarForm.travelDate}
                    onChange={(dateStr) => updateEnquiryField("travelDate", dateStr)}
                    placeholder="Select Date"
                    className="w-full"
                    align="center"
                    centerModal
                  />
                  <FieldError id="enquiry-travelDate-error" message={enquiryErrors.travelDate} />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="enquiry-travellers"
                    className="block text-xs font-medium text-gray-700 mb-1 truncate"
                  >
                    Travellers <span className="text-red-500">*</span>
                  </label>
                  <EnquiryFieldShell hasError={Boolean(enquiryErrors.travellers)} className="h-[46px]">
                    <Users className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="number"
                      min="1"
                      max="50"
                      placeholder="1"
                      id="enquiry-travellers"
                      value={sidebarForm.travellers}
                      onChange={(e) => updateEnquiryField("travellers", e.target.value)}
                      onKeyDown={preventEnterSubmit}
                      aria-invalid={Boolean(enquiryErrors.travellers)}
                      aria-describedby="enquiry-travellers-error"
                      className={INPUT_CLASS}
                    />
                  </EnquiryFieldShell>
                  <FieldError id="enquiry-travellers-error" message={enquiryErrors.travellers} />
                </div>
              </div>

              <BookingCouponField
                appliedCoupon={appliedCoupon}
                couponInput={couponInput}
                couponError={couponError}
                couponDiscountPaise={couponDiscountPaise}
                isValidating={isValidatingCoupon}
                publicCoupons={publicCoupons}
                onChangeInput={(value) => {
                  setCouponInput(value);
                  setCouponError("");
                }}
                onApply={(code) => void handleApplyCoupon(code)}
                onRemove={handleRemoveCoupon}
              />

              <BookingLoyaltyField
                isSignedIn={Boolean(isLoggedIn && user)}
                isApplied={applyLoyalty}
                availablePoints={availableLoyaltyPoints}
                pointValuePaise={pointValuePaise}
                pointsUsed={loyaltyEstimate.pointsUsed}
                discountPaise={loyaltyDiscountPaise}
                onApply={() => setApplyLoyalty(true)}
                onRemove={() => setApplyLoyalty(false)}
              />

              {totalSavingsPaise > 0 && (
                <BookingPriceBreakdown
                  travellersCount={travellersCount}
                  estimatePaise={estimatePaise}
                  couponCode={appliedCoupon?.code ?? null}
                  couponDiscountPaise={couponDiscountPaise}
                  loyaltyPointsUsed={loyaltyEstimate.pointsUsed}
                  loyaltyDiscountPaise={loyaltyDiscountPaise}
                  finalPricePaise={finalPricePaise}
                />
              )}

              <div>
                <label htmlFor="enquiry-message" className="block text-xs font-medium text-gray-700 mb-1">
                  Message (Optional)
                </label>
                <EnquiryFieldShell hasError={Boolean(enquiryErrors.message)} className="items-start py-3">
                  <MessageSquare className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                  <textarea
                    rows={2}
                    placeholder="Tell us about any special requirements"
                    id="enquiry-message"
                    value={sidebarForm.message}
                    onChange={(e) => updateEnquiryField("message", e.target.value)}
                    aria-invalid={Boolean(enquiryErrors.message)}
                    aria-describedby="enquiry-message-error"
                    className={`${INPUT_CLASS} resize-none`}
                  />
                </EnquiryFieldShell>
                <FieldError id="enquiry-message-error" message={enquiryErrors.message} />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmittingQuote}
                className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#00285C] disabled:opacity-50 text-white font-medium text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5 outline-none focus:outline-none shadow-xs"
              >
                {isSubmittingQuote ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Enquiry</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      <MobileBookingBar
        pricing={pricing}
        extraSavingsPaise={totalSavingsPaise}
        finalPricePaise={finalPricePaise}
        isHidden={isFormInView}
        onBookNow={scrollToBookingForm}
      />
    </>
  );
}
