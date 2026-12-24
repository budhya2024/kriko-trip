"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, Send, XCircle } from "lucide-react";
import { MdVerifiedUser } from "react-icons/md";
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
import type {
  AppliedCoupon,
  SubmittedEnquiry,
  TourPackage,
  TravellerCounts,
  TravellerGroupId,
  TripPreferences,
} from "../types";
import BookingContactStep, { type ContactTextField, type ContactValues } from "./BookingContactStep";
import BookingCouponField from "./BookingCouponField";
import BookingLoyaltyField from "./BookingLoyaltyField";
import { BookingDurationStep, BookingItineraryStep, BookingTravellersStep } from "./BookingPreferenceSteps";
import BookingPriceBreakdown from "./BookingPriceBreakdown";
import BookingPriceCard from "./BookingPriceCard";
import EnquirySuccessCard from "./EnquirySuccessCard";
import MobileBookingBar from "./MobileBookingBar";
import {
  BOOKING_STEP_COUNT,
  BOOKING_STEP_TITLES,
  buildPreferencesMessage,
  countTravellers,
  defaultPreferences,
  suggestedDurationLabel,
} from "./booking-wizard-options";

interface PackageBookingSidebarProps {
  pkg: TourPackage;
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

const CONTACT_STEP_FIELDS: readonly EnquiryFormField[] = [
  "name",
  "phone",
  "countryCode",
  "email",
  "travelDate",
  "travellers",
];

const EMPTY_CONTACT: ContactValues = { name: "", phone: "", email: "", travelDate: "" };

const INDIA_COUNTRY_CODE = "+91";
const STICKY_HEADER_OFFSET = 85;
const BOOKING_FORM_ID = "booking-form";
const FINAL_STEP = BOOKING_STEP_COUNT;

const PRIMARY_BUTTON_CLASS =
  "flex-1 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#00285C] disabled:opacity-50 text-white font-medium text-xs sm:text-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5 outline-none focus:outline-none";

const phoneMaxLength = (countryCode: string) => (countryCode === INDIA_COUNTRY_CODE ? 10 : 15);

const hasContactStepError = (errors: FieldErrors<EnquiryFormField>) =>
  CONTACT_STEP_FIELDS.some((field) => Boolean(errors[field]));

const toValidationValues = (
  contact: ContactValues,
  countryCode: string,
  travellers: TravellerCounts,
  message: string,
) => ({ ...contact, countryCode, travellers: String(countTravellers(travellers)), message });

const scrollToElement = (el: HTMLElement) => {
  const top = el.getBoundingClientRect().top + window.scrollY - STICKY_HEADER_OFFSET;
  window.scrollTo({ top, behavior: "smooth" });
};

export default function PackageBookingSidebar({ pkg }: PackageBookingSidebarProps) {
  const settings = useSiteSettings();
  const { user, isLoggedIn, refreshMe } = useAuth();

  const [countryCode, setCountryCode] = useState(INDIA_COUNTRY_CODE);
  const [contact, setContact] = useState(EMPTY_CONTACT);
  const [preferences, setPreferences] = useState<TripPreferences>(() => defaultPreferences(pkg.days));
  const [currentStep, setCurrentStep] = useState(1);
  const [enquiryErrors, setEnquiryErrors] = useState<FieldErrors<EnquiryFormField>>({});
  const [hasAttemptedContact, setHasAttemptedContact] = useState(false);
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
    setContact((prev) => ({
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

  const travellersCount = countTravellers(preferences.travellers);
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

  const revalidateContact = (nextContact: ContactValues, code: string, travellers: TravellerCounts) => {
    if (!hasAttemptedContact) return;
    const result = validateForm(enquiryFormSchema, toValidationValues(nextContact, code, travellers, ""));
    setEnquiryErrors(result.success ? {} : result.errors);
  };

  const updateTravellers = (travellers: TravellerCounts) => {
    setPreferences((prev) => ({ ...prev, travellers }));
    revalidateContact(contact, countryCode, travellers);
    const nextCount = countTravellers(travellers);
    if (appliedCoupon && nextCount > 0 && nextCount !== travellersCount) {
      void handleApplyCoupon(appliedCoupon.code, nextCount);
    }
  };

  const updateContactField = (field: ContactTextField, value: string) => {
    const next = { ...contact, [field]: value };
    setContact(next);
    revalidateContact(next, countryCode, preferences.travellers);
  };

  const handleChangeCountryCode = (code: string) => {
    setCountryCode(code);
    const next = { ...contact, phone: contact.phone.slice(0, phoneMaxLength(code)) };
    setContact(next);
    revalidateContact(next, code, preferences.travellers);
  };

  const handleChangePhone = (value: string) => {
    const next = { ...contact, phone: value.replace(/\D/g, "").slice(0, phoneMaxLength(countryCode)) };
    setContact(next);
    revalidateContact(next, countryCode, preferences.travellers);
  };

  const handleChangeGuests = (guests: number) => {
    updateTravellers({ adults: guests, children: 0, infants: 0, seniors: 0 });
  };

  const handleChangeTravellerGroup = (group: TravellerGroupId, count: number) => {
    updateTravellers({ ...preferences.travellers, [group]: count });
  };

  const handleNext = () => {
    if (currentStep === 1) {
      setHasAttemptedContact(true);
      const result = validateForm(
        enquiryFormSchema,
        toValidationValues(contact, countryCode, preferences.travellers, ""),
      );
      if (!result.success) {
        setEnquiryErrors(result.errors);
        return;
      }
      setEnquiryErrors({});
    }
    if (currentStep === 3 && travellersCount === 0) return;
    setCurrentStep((step) => Math.min(FINAL_STEP, step + 1));
  };

  const handleBack = () => {
    setSubmitError("");
    setCurrentStep((step) => Math.max(1, step - 1));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep < FINAL_STEP) handleNext();
  };

  const handleQuoteSubmit = async () => {
    setSubmitError("");
    const result = validateForm(
      enquiryFormSchema,
      toValidationValues(contact, countryCode, preferences.travellers, buildPreferencesMessage(preferences)),
    );
    if (!result.success) {
      setHasAttemptedContact(true);
      setEnquiryErrors(result.errors);
      if (hasContactStepError(result.errors)) setCurrentStep(1);
      return;
    }
    setEnquiryErrors({});
    setIsSubmittingQuote(true);

    try {
      const res = await submitEnquiry(
        {
          packageSlug: pkg.slug,
          travellers: result.data.travellers,
          travelDate: result.data.travelDate,
          customerName: result.data.name,
          customerEmail: result.data.email,
          phoneCountryCode: result.data.countryCode,
          phone: result.data.phone,
          message: result.data.message,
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
        preferences,
      });
      setApplyLoyalty(false);
      setAppliedCoupon(null);
    } catch (err: unknown) {
      const fieldErrors = apiFieldErrors(err, ENQUIRY_API_FIELDS);
      setEnquiryErrors(fieldErrors);
      setSubmitError(toUserMessage(err));
      if (hasContactStepError(fieldErrors)) setCurrentStep(1);
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  const handleBookAnother = () => {
    setSubmittedEnquiry(null);
    setSubmitError("");
    setCurrentStep(1);
  };

  const renderStepBody = () => {
    if (currentStep === 1) {
      return (
        <BookingContactStep
          values={contact}
          guests={travellersCount}
          countryCode={countryCode}
          phoneMaxLength={phoneMaxLength(countryCode)}
          errors={enquiryErrors}
          onChangeField={updateContactField}
          onChangePhone={handleChangePhone}
          onChangeCountryCode={handleChangeCountryCode}
          onChangeGuests={handleChangeGuests}
        />
      );
    }
    if (currentStep === 2) {
      return (
        <BookingDurationStep
          selected={preferences.duration}
          suggested={suggestedDurationLabel(pkg.days)}
          onSelect={(duration) => setPreferences((prev) => ({ ...prev, duration }))}
        />
      );
    }
    if (currentStep === 3) {
      return (
        <BookingTravellersStep
          travelMode={preferences.travelMode}
          travellers={preferences.travellers}
          onSelectTravelMode={(travelMode) => setPreferences((prev) => ({ ...prev, travelMode }))}
          onChangeTravellers={handleChangeTravellerGroup}
        />
      );
    }
    return (
      <BookingItineraryStep
        selected={preferences.itineraryStyle}
        onSelect={(itineraryStyle) => setPreferences((prev) => ({ ...prev, itineraryStyle }))}
      >
        <div className="pt-2 space-y-3">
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

          {submitError && (
            <div
              role="alert"
              className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2"
            >
              <XCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{submitError}</span>
            </div>
          )}
        </div>
      </BookingItineraryStep>
    );
  };

  const renderPrimaryButton = () => {
    if (currentStep === 1) {
      return (
        <button type="button" onClick={handleNext} className={`${PRIMARY_BUTTON_CLASS} shadow-xs`}>
          <Send className="w-3.5 h-3.5" />
          <span>Send Enquiry</span>
        </button>
      );
    }
    if (currentStep < FINAL_STEP) {
      return (
        <button
          type="button"
          onClick={handleNext}
          disabled={currentStep === 3 && travellersCount === 0}
          className={`${PRIMARY_BUTTON_CLASS} disabled:cursor-not-allowed`}
        >
          <span>Next</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => void handleQuoteSubmit()}
        disabled={isSubmittingQuote}
        className={`${PRIMARY_BUTTON_CLASS} shadow-xs`}
      >
        {isSubmittingQuote ? (
          <>
            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>Submitting...</span>
          </>
        ) : (
          <>
            <Send className="w-3.5 h-3.5" />
            <span>Submit Details</span>
          </>
        )}
      </button>
    );
  };

  return (
    <>
      <div
        id={BOOKING_FORM_ID}
        ref={bookingFormRef}
        className="lg:col-span-4 lg:sticky lg:top-24 scroll-mt-24 print:hidden"
      >
        <div className="bg-white rounded-xl border border-gray-200 shadow-xs p-4 sm:p-5 relative transition-all">
          <BookingPriceCard pricing={pricing} durationLabel={durationLabel} />

          <div className="flex items-center gap-1.5 mb-2.5 text-emerald-700 text-xs font-medium">
            <MdVerifiedUser className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>100% Verified Partners &amp; Best Price Guarantee</span>
          </div>

          {submittedEnquiry ? (
            <EnquirySuccessCard enquiry={submittedEnquiry} countryCode={countryCode} onReset={handleBookAnother} />
          ) : (
            <form
              onSubmit={handleFormSubmit}
              noValidate
              className="flex flex-col justify-between h-[420px] max-h-[420px]"
            >
              <div className="pb-1.5 border-b border-gray-100 shrink-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-[#1877F2]">
                    Step {currentStep} of {BOOKING_STEP_COUNT}
                  </span>
                  <span className="text-xs text-gray-400">{BOOKING_STEP_TITLES[currentStep - 1]}</span>
                </div>
                <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1877F2] rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${(currentStep / BOOKING_STEP_COUNT) * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex-1 py-2 overflow-y-auto min-h-0 pr-0.5">{renderStepBody()}</div>

              <div className="pt-2.5 mt-auto border-t border-gray-100 flex items-center gap-2 shrink-0">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="py-2.5 px-3 rounded-lg border border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-700 font-medium text-xs sm:text-sm flex items-center gap-1 transition-colors cursor-pointer shrink-0 outline-none focus:outline-none"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}
                {renderPrimaryButton()}
              </div>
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
