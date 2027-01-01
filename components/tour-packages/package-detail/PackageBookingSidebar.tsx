"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, Send } from "lucide-react";
import { MdVerifiedUser } from "react-icons/md";
import { useAuth } from "@/components/shared/AuthContext";
import { submitEnquiry, updateEnquiry } from "@/lib/api/enquiries";
import { readRememberedOfferId } from "@/lib/offer-attribution";
import { ApiError, toUserMessage } from "@/lib/api/errors";
import { newIdempotencyKey } from "@/lib/idempotency";
import { toPaise } from "@/lib/format";
import { getPricingDisplay } from "@/lib/pricing-display";
import { enquiryFormSchema, type EnquiryFormData, type EnquiryFormField } from "@/lib/validation/forms";
import { apiFieldErrors, validateForm, type FieldErrors } from "@/lib/validation/field-errors";
import type {
  CapturedEnquiryLead,
  EnquiryLeadContact,
  SubmittedEnquiry,
  TourPackage,
  TravellerCounts,
  TravellerGroupId,
  TripPreferences,
} from "../types";
import BookingContactStep, { type ContactTextField, type ContactValues } from "./BookingContactStep";
import BookingErrorAlert from "./BookingErrorAlert";
import { BookingDurationStep, BookingItineraryStep, BookingTravellersStep } from "./BookingPreferenceSteps";
import BookingPriceCard from "./BookingPriceCard";
import EnquirySuccessCard from "./EnquirySuccessCard";
import MobileBookingBar from "./MobileBookingBar";
import {
  BOOKING_STEP_COUNT,
  BOOKING_STEP_TITLES,
  countTravellers,
  defaultPreferences,
  suggestedDuration,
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
};

const CONTACT_STEP_FIELDS: readonly EnquiryFormField[] = [
  "name",
  "phone",
  "countryCode",
  "email",
  "travelDate",
  "travellers",
];

const LEAD_CONTACT_FIELDS: readonly (keyof EnquiryLeadContact)[] = [
  "customerName",
  "customerEmail",
  "phoneCountryCode",
  "phone",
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

const LEAD_EXPIRED_MESSAGE =
  "This enquiry form has expired. Please refresh the page and send your enquiry again.";

const sendErrorMessage = (err: unknown): string =>
  err instanceof ApiError && err.code === "FORBIDDEN" ? LEAD_EXPIRED_MESSAGE : toUserMessage(err);

const phoneMaxLength = (countryCode: string) => (countryCode === INDIA_COUNTRY_CODE ? 10 : 15);

const hasContactStepError = (errors: FieldErrors<EnquiryFormField>) =>
  CONTACT_STEP_FIELDS.some((field) => Boolean(errors[field]));

const toValidationValues = (contact: ContactValues, countryCode: string, travellers: TravellerCounts) => ({
  ...contact,
  countryCode,
  travellers: String(countTravellers(travellers)),
});

const toLeadContact = (data: EnquiryFormData): EnquiryLeadContact => ({
  customerName: data.name,
  customerEmail: data.email,
  phoneCountryCode: data.countryCode,
  phone: data.phone,
  travelDate: data.travelDate,
  travellers: data.travellers,
});

const isSameLeadContact = (sent: EnquiryLeadContact, current: EnquiryLeadContact) =>
  LEAD_CONTACT_FIELDS.every((field) => sent[field] === current[field]);

const scrollToElement = (el: HTMLElement) => {
  const top = el.getBoundingClientRect().top + window.scrollY - STICKY_HEADER_OFFSET;
  window.scrollTo({ top, behavior: "smooth" });
};

interface SendButtonProps {
  label: string;
  busyLabel: string;
  isBusy: boolean;
  onClick: () => void;
}

function SendButton({ label, busyLabel, isBusy, onClick }: SendButtonProps) {
  return (
    <button type="button" onClick={onClick} disabled={isBusy} className={`${PRIMARY_BUTTON_CLASS} shadow-xs`}>
      {isBusy ? (
        <>
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          <span>{busyLabel}</span>
        </>
      ) : (
        <>
          <Send className="w-3.5 h-3.5" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}

export default function PackageBookingSidebar({ pkg }: PackageBookingSidebarProps) {
  const { user, isLoggedIn, refreshMe } = useAuth();

  const [countryCode, setCountryCode] = useState(INDIA_COUNTRY_CODE);
  const [contact, setContact] = useState(EMPTY_CONTACT);
  const [preferences, setPreferences] = useState<TripPreferences>(() => defaultPreferences(pkg.days));
  const [currentStep, setCurrentStep] = useState(1);
  const [enquiryErrors, setEnquiryErrors] = useState<FieldErrors<EnquiryFormField>>({});
  const [hasAttemptedContact, setHasAttemptedContact] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [lead, setLead] = useState<CapturedEnquiryLead | null>(null);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<SubmittedEnquiry | null>(null);
  const [submitError, setSubmitError] = useState("");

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

  const revalidateContact = (nextContact: ContactValues, code: string, travellers: TravellerCounts) => {
    if (!hasAttemptedContact) return;
    const result = validateForm(enquiryFormSchema, toValidationValues(nextContact, code, travellers));
    setEnquiryErrors(result.success ? {} : result.errors);
  };

  const updateTravellers = (travellers: TravellerCounts) => {
    setPreferences((prev) => ({ ...prev, travellers }));
    revalidateContact(contact, countryCode, travellers);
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
    if (currentStep === 3 && travellersCount === 0) return;
    setCurrentStep((step) => Math.min(FINAL_STEP, step + 1));
  };

  const showSendError = (err: unknown) => {
    const fieldErrors = apiFieldErrors(err, ENQUIRY_API_FIELDS);
    setEnquiryErrors(fieldErrors);
    setSubmitError(sendErrorMessage(err));
    if (hasContactStepError(fieldErrors)) setCurrentStep(1);
  };

  const sendLead = async (leadContact: EnquiryLeadContact): Promise<CapturedEnquiryLead> => {
    if (lead) {
      await updateEnquiry(lead.reference, { followUpToken: lead.followUpToken, ...leadContact });
      return { ...lead, sentContact: leadContact };
    }
    const res = await submitEnquiry(
      {
        packageSlug: pkg.slug,
        ...leadContact,
        pagePath: window.location.pathname,
        offerId: readRememberedOfferId(),
        redeemLoyaltyPoints: false,
      },
      newIdempotencyKey(),
    );
    await refreshMe();
    return { reference: res.reference, followUpToken: res.followUpToken, sentContact: leadContact };
  };

  const handleSendEnquiry = async () => {
    if (isSending) return;
    setHasAttemptedContact(true);
    setSubmitError("");
    const result = validateForm(
      enquiryFormSchema,
      toValidationValues(contact, countryCode, preferences.travellers),
    );
    if (!result.success) {
      setEnquiryErrors(result.errors);
      return;
    }
    setEnquiryErrors({});

    const leadContact = toLeadContact(result.data);
    if (lead && isSameLeadContact(lead.sentContact, leadContact)) {
      setCurrentStep(2);
      return;
    }

    setIsSending(true);
    try {
      setLead(await sendLead(leadContact));
      setCurrentStep(2);
    } catch (err: unknown) {
      showSendError(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleBack = () => {
    setSubmitError("");
    setCurrentStep((step) => Math.max(1, step - 1));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep === 1) void handleSendEnquiry();
    else if (currentStep < FINAL_STEP) handleNext();
  };

  const handleSubmitDetails = async () => {
    setSubmitError("");
    const result = validateForm(
      enquiryFormSchema,
      toValidationValues(contact, countryCode, preferences.travellers),
    );
    if (!result.success) {
      setHasAttemptedContact(true);
      setEnquiryErrors(result.errors);
      if (hasContactStepError(result.errors)) setCurrentStep(1);
      return;
    }
    setEnquiryErrors({});
    if (!lead) {
      setCurrentStep(1);
      return;
    }
    setIsSending(true);

    try {
      await updateEnquiry(lead.reference, {
        followUpToken: lead.followUpToken,
        travellers: result.data.travellers,
        ...preferences.travellers,
        durationPreference: preferences.duration,
        travelMode: preferences.travelMode,
        itineraryStyle: preferences.itineraryStyle,
      });

      setSubmittedEnquiry({
        reference: lead.reference,
        name: result.data.name,
        travelDate: result.data.travelDate,
        travellers: result.data.travellers,
        phone: result.data.phone,
        preferences,
      });
    } catch (err: unknown) {
      showSendError(err);
    } finally {
      setIsSending(false);
    }
  };

  const handleBookAnother = () => {
    setLead(null);
    setSubmittedEnquiry(null);
    setSubmitError("");
    setCurrentStep(1);
  };

  const renderStepBody = () => {
    if (currentStep === 1) {
      return (
        <>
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
          <BookingErrorAlert message={submitError} />
        </>
      );
    }
    if (currentStep === 2) {
      return (
        <BookingDurationStep
          selected={preferences.duration}
          suggested={suggestedDuration(pkg.days)}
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
        <BookingErrorAlert message={submitError} />
      </BookingItineraryStep>
    );
  };

  const renderPrimaryButton = () => {
    if (currentStep === 1) {
      return (
        <SendButton
          label="Send Enquiry"
          busyLabel="Sending..."
          isBusy={isSending}
          onClick={() => void handleSendEnquiry()}
        />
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
      <SendButton
        label="Submit Details"
        busyLabel="Submitting..."
        isBusy={isSending}
        onClick={() => void handleSubmitDetails()}
      />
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
        isHidden={isFormInView}
        onBookNow={scrollToBookingForm}
      />
    </>
  );
}
