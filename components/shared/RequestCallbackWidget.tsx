"use client";

import React, { useState, useEffect, useEffectEvent } from "react";
import { usePathname } from "next/navigation";
import {
  PhoneCall,
  X,
  User,
  Users,
  Mail,
  Tag,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Plane,
  Train,
  Compass,
  Building,
  Car,
  Utensils,
  FileCheck,
  ShieldCheck,
  Smartphone,
  Send,
  AlertCircle,
} from "lucide-react";
import { MdVerifiedUser } from "react-icons/md";
import CountryPhoneSelect from "./CountryPhoneSelect";
import BankingDatePicker from "./DateTimePicker";
import FieldError from "./FieldError";
import { useAuth } from "./AuthContext";
import { useScrollLock } from "./useScrollLock";
import { submitCallbackRequest } from "@/lib/api/enquiries";
import { readRememberedOfferId } from "@/lib/offer-attribution";
import { newIdempotencyKey } from "@/lib/idempotency";
import { toUserMessage } from "@/lib/api/errors";
import { callbackFormSchema, type CallbackFormField } from "@/lib/validation/forms";
import { apiFieldErrors, validateForm, type FieldErrors } from "@/lib/validation/field-errors";
import { isValidPhoneForCountry, requiredEmailRule } from "@/lib/validation/rules";

export interface CallbackModalPayload {
  destination?: string;
  title?: string;
  price?: number;
  originalPrice?: number;
  savings?: number;
}

type CallbackModalListener = (payload: CallbackModalPayload) => void;

const callbackModalListeners = new Set<CallbackModalListener>();

export function openCallbackModal(payload?: string | CallbackModalPayload) {
  const detail: CallbackModalPayload =
    typeof payload === "string" ? { destination: payload } : payload || {};
  callbackModalListeners.forEach((listener) => listener(detail));
}

export function TourListFloatingCallbackButton() {
  return (
    <aside
      aria-label="Request a Call Back"
      className="fixed bottom-0 left-0 right-0 lg:left-auto lg:bottom-5 lg:right-6 z-[44] bg-white/95 backdrop-blur-md border-t lg:border border-gray-200/90 shadow-[0_-2px_15px_rgba(0,0,0,0.08)] lg:shadow-[0_10px_30px_rgba(0,40,92,0.14)] lg:rounded-xl px-4 py-2.5 lg:px-5 lg:py-3 flex items-center justify-between gap-3 sm:gap-5 print:hidden"
    >
      <div className="flex flex-col min-w-0">
        <span className="text-[10.5px] sm:text-xs font-normal text-gray-500 leading-none mb-1 truncate">
          Plan your dream trip
        </span>
        <div className="flex items-baseline gap-1.5">
          <span className="text-base sm:text-lg font-semibold text-gray-900 leading-tight truncate">
            Free Expert Quote
          </span>
        </div>
        <div className="mt-1">
          <span className="badge-shine relative overflow-hidden inline-flex items-center gap-1 px-2.5 py-0.5 bg-gradient-to-r from-[#F59E0B] to-[#F97316] text-white text-[10px] sm:text-[10.5px] font-medium shadow-2xs rounded-[6px]">
            <Tag className="w-2.5 h-2.5 stroke-[2.2]" />
            <span>Upto 30% OFF</span>
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => openCallbackModal()}
        aria-label="Request a Call Back - Upto 30% Off"
        className="group badge-shine relative overflow-hidden px-4 sm:px-5 py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#00285C] active:scale-95 text-white font-medium text-xs sm:text-sm shadow-xs transition-all cursor-pointer flex items-center gap-2 shrink-0"
      >
        <span className="relative flex items-center justify-center">
          <span className="absolute -inset-1 rounded-full bg-white/30 animate-ping" />
          <PhoneCall className="relative w-3.5 h-3.5 sm:w-4 sm:h-4 opacity-95" />
        </span>
        <span>Request a Call Back</span>
      </button>
    </aside>
  );
}

const TOTAL_STEPS = 5;
const DEFAULT_COUNTRY_CODE = "+91";
const DEFAULT_GUESTS = 2;
const MAX_GUESTS = 50;
const MAX_NOTES_LENGTH = 400;

const STEP_TITLES = [
  "Contact Details",
  "Trip Duration",
  "Travel Mode",
  "Accommodation",
  "Review & Submit",
];

const NEXT_STEP_LABELS: Partial<Record<number, string>> = {
  2: "Next: Travel Mode",
  3: "Next: Accommodation",
  4: "Next: Review & Submit",
};

const DURATION_OPTIONS = [
  { id: "3-4", label: "3-4 Days" },
  { id: "5-6", label: "5-6 Days", isRecommended: true },
  { id: "7-8", label: "7-8 Days" },
  { id: "8-10", label: "8-10 Days" },
];

const PREFERRED_TRAVEL_OPTIONS = [
  { id: "flights", label: "Flights Included", icon: Plane },
  { id: "without_flights", label: "Without Flights", icon: Compass },
  { id: "train", label: "Train / Ground Transport", icon: Train },
  { id: "undecided", label: "Undecided", icon: Compass },
];

const HOTEL_OPTIONS = [
  { id: "standard", label: "Standard (3-Star)", icon: Building },
  { id: "deluxe", label: "Deluxe (4-Star)", icon: Building },
  { id: "luxury", label: "Luxury (5-Star)", icon: Building },
  { id: "heritage", label: "Heritage / Resort", icon: Building },
];

const SERVICE_OPTIONS = [
  { id: "transfers", label: "Airport Transfers", icon: Car },
  { id: "sightseeing", label: "Sightseeing Tours", icon: Compass },
  { id: "meals", label: "All Meals Included", icon: Utensils },
  { id: "visa", label: "Visa Assistance", icon: FileCheck },
  { id: "insurance", label: "Travel Insurance", icon: ShieldCheck },
  { id: "esim", label: "eSIM", icon: Smartphone },
];

const DEFAULT_DURATION = "5-6 Days";
const DEFAULT_TRAVEL_MODE = "flights";
const DEFAULT_HOTEL = "deluxe";
const DEFAULT_SERVICES = ["insurance"];

const EMPTY_CONTACT_FORM = {
  name: "",
  phone: "",
  email: "",
  travelDate: "",
  guests: DEFAULT_GUESTS,
  destination: "",
};

type CallbackContactForm = typeof EMPTY_CONTACT_FORM;

type CallbackLeadField = CallbackFormField | "travelDate" | "guests" | "notes";

const CONTACT_STEP_FIELDS: CallbackLeadField[] = [
  "name",
  "countryCode",
  "phone",
  "email",
  "travelDate",
  "guests",
];

const CALLBACK_API_FIELDS: Partial<Record<string, CallbackLeadField>> = {
  customerName: "name",
  phone: "phone",
  phoneCountryCode: "countryCode",
  customerEmail: "email",
  message: "notes",
};

interface TripPreferences {
  title?: string;
  destination: string;
  travelDate: string;
  guests: number;
  adults: number;
  children: number;
  duration: string;
  travelMode: string;
  hotel: string;
  services: string[];
  notes: string;
}

const labelFor = (options: { id: string; label: string }[], id: string) =>
  options.find((option) => option.id === id)?.label ?? id;

const servicesSummary = (services: string[]) =>
  services.length > 0
    ? services.map((id) => labelFor(SERVICE_OPTIONS, id)).join(", ")
    : "Standard";

const buildCallbackMessage = (trip: TripPreferences): string =>
  [
    trip.title ? `Package: ${trip.title}` : null,
    trip.destination ? `Destination: ${trip.destination}` : null,
    `Travel date: ${trip.travelDate}`,
    `Guests: ${trip.guests} (Adults ${trip.adults}, Kids ${trip.children})`,
    `Duration: ${trip.duration}`,
    `Travel mode: ${labelFor(PREFERRED_TRAVEL_OPTIONS, trip.travelMode)}`,
    `Hotel: ${labelFor(HOTEL_OPTIONS, trip.hotel)}`,
    `Services: ${servicesSummary(trip.services)}`,
    trip.notes.trim() ? `Notes: ${trip.notes.trim()}` : null,
  ]
    .filter((line): line is string => line !== null)
    .join("\n");

const validateTripBasics = (form: CallbackContactForm): FieldErrors<CallbackLeadField> => {
  const errors: FieldErrors<CallbackLeadField> = {};
  if (!form.travelDate.trim()) {
    errors.travelDate = "Please select travel date";
  }
  if (!Number.isInteger(form.guests) || form.guests < 1) {
    errors.guests = "Please enter number of guests";
  } else if (form.guests > MAX_GUESTS) {
    errors.guests = `For groups larger than ${MAX_GUESTS}, please contact us directly.`;
  }
  return errors;
};

const isEmailValid = (email: string) => requiredEmailRule.safeParse(email).success;

const phoneMaxLength = (code: string) => (code === DEFAULT_COUNTRY_CODE ? 10 : 15);

const fieldBorderClass = (hasError: boolean) =>
  hasError ? "border-rose-400" : "border-gray-300 focus-within:border-[#1877F2]";

const preventEnterSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === "Enter") e.preventDefault();
};

const ERROR_TEXT_CLASS = "text-[11px] text-red-500";

const OPTION_CARD_BASE =
  "rounded-lg border text-left flex items-center transition-colors cursor-pointer outline-none focus:outline-none";

const optionCardClass = (isSelected: boolean) =>
  isSelected ? "border-[#1877F2] bg-blue-50/20" : "border-gray-200 hover:border-gray-300 bg-white";

const PRIMARY_BUTTON_CLASS =
  "flex-1 py-2.5 px-4 rounded-lg bg-[#1877F2] hover:bg-[#00285C] active:scale-[0.99] text-white text-xs sm:text-sm font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer outline-none focus:outline-none shadow-xs disabled:opacity-70";

interface TravellerCounterProps {
  label: string;
  value: number;
  min: number;
  onChange: (value: number) => void;
}

function TravellerCounter({ label, value, min, onChange }: TravellerCounterProps) {
  return (
    <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 border border-gray-200">
      <span className="text-xs text-gray-600">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`Decrease ${label}`}
          className="w-5 h-5 rounded bg-white border border-gray-300 flex items-center justify-center text-xs"
        >
          -
        </button>
        <span className="text-xs font-semibold">{value}</span>
        <button
          type="button"
          onClick={() => onChange(Math.min(MAX_GUESTS, value + 1))}
          aria-label={`Increase ${label}`}
          className="w-5 h-5 rounded bg-white border border-gray-300 flex items-center justify-center text-xs"
        >
          +
        </button>
      </div>
    </div>
  );
}

export default function RequestCallbackWidget() {
  const pathname = usePathname();
  const { user, isLoggedIn } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedReference, setSubmittedReference] = useState("");
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [formData, setFormData] = useState<CallbackContactForm>(EMPTY_CONTACT_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<CallbackLeadField>>({});
  const [selectedDuration, setSelectedDuration] = useState(DEFAULT_DURATION);
  const [preferredTravel, setPreferredTravel] = useState(DEFAULT_TRAVEL_MODE);
  const [adults, setAdults] = useState(DEFAULT_GUESTS);
  const [children, setChildren] = useState(0);
  const [selectedHotel, setSelectedHotel] = useState(DEFAULT_HOTEL);
  const [selectedServices, setSelectedServices] = useState<string[]>(DEFAULT_SERVICES);
  const [specialNotes, setSpecialNotes] = useState("");
  const [modalMeta, setModalMeta] = useState<CallbackModalPayload>({});

  useScrollLock(isOpen);

  const resetForm = (payload: CallbackModalPayload) => {
    const signedInDetails =
      isLoggedIn && user
        ? { name: user.name || "", phone: user.phoneNumber, email: user.email || "" }
        : {};
    setFormData({
      ...EMPTY_CONTACT_FORM,
      ...signedInDetails,
      destination: payload.destination || "",
    });
    setCountryCode(isLoggedIn && user ? user.phoneCountryCode : DEFAULT_COUNTRY_CODE);
    setModalMeta(payload);
    setCurrentStep(1);
    setFieldErrors({});
    setSubmitError("");
    setSubmittedReference("");
    setIsSubmitted(false);
    setSelectedDuration(DEFAULT_DURATION);
    setPreferredTravel(DEFAULT_TRAVEL_MODE);
    setAdults(DEFAULT_GUESTS);
    setChildren(0);
    setSelectedHotel(DEFAULT_HOTEL);
    setSelectedServices(DEFAULT_SERVICES);
    setSpecialNotes("");
  };

  const openFromTrigger = useEffectEvent((payload: CallbackModalPayload) => {
    resetForm(payload);
    setIsOpen(true);
  });

  useEffect(() => {
    const listener: CallbackModalListener = (payload) => openFromTrigger(payload);
    callbackModalListeners.add(listener);
    return () => {
      callbackModalListeners.delete(listener);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  const isPackageDetailPage = Boolean(
    pathname &&
      pathname.startsWith("/tour-packages/") &&
      pathname !== "/tour-packages"
  );

  const packageSlug = isPackageDetailPage
    ? pathname.replace(/^\/tour-packages\//, "").split("/")[0]
    : null;

  const clearFieldError = (field: CallbackLeadField) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const updateContactField = <Field extends keyof CallbackContactForm>(
    field: Field,
    value: CallbackContactForm[Field],
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  };

  const validateContactStep = () => {
    const contact = validateForm(callbackFormSchema, {
      name: formData.name,
      countryCode,
      phone: formData.phone,
      email: formData.email,
      destination: formData.destination,
    });
    const errors: FieldErrors<CallbackLeadField> = {
      ...(contact.success ? {} : contact.errors),
      ...validateTripBasics(formData),
    };
    setFieldErrors(errors);
    return contact.success && Object.keys(errors).length === 0 ? contact.data : null;
  };

  const handleCloseModal = () => {
    setIsOpen(false);
  };

  const handleResetAndClose = () => {
    resetForm({});
    setIsOpen(false);
  };

  const handleNext = () => {
    if (currentStep === 1 && !validateContactStep()) return;
    if (currentStep < TOTAL_STEPS) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const toggleService = (id: string) => {
    setSelectedServices((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleGuestsChange = (rawValue: string) => {
    const guests = rawValue === "" ? 0 : parseInt(rawValue, 10);
    updateContactField("guests", Number.isNaN(guests) ? 0 : guests);
    if (guests > 0) setAdults(Math.min(guests, MAX_GUESTS));
  };

  const handleFinalSubmit = async () => {
    setSubmitError("");
    const contact = validateContactStep();
    if (!contact) {
      setCurrentStep(1);
      return;
    }
    setIsSubmitting(true);

    try {
      const res = await submitCallbackRequest(
        {
          customerName: contact.name,
          customerEmail: contact.email,
          phoneCountryCode: contact.countryCode,
          phone: contact.phone,
          pagePath: pathname,
          packageSlug,
          offerId: readRememberedOfferId(),
          travelDate: formData.travelDate || null,
          travellers: formData.guests,
          ...(adults + children === formData.guests ? { adults, children } : {}),
          message: buildCallbackMessage({
            title: modalMeta.title,
            destination: contact.destination,
            travelDate: formData.travelDate,
            guests: formData.guests,
            adults,
            children,
            duration: selectedDuration,
            travelMode: preferredTravel,
            hotel: selectedHotel,
            services: selectedServices,
            notes: specialNotes,
          }),
        },
        newIdempotencyKey(),
      );
      setSubmittedReference(res.reference);
      setIsSubmitted(true);
    } catch (err: unknown) {
      const errors = apiFieldErrors(err, CALLBACK_API_FIELDS);
      setFieldErrors(errors);
      setSubmitError(toUserMessage(err));
      if (CONTACT_STEP_FIELDS.some((field) => errors[field])) {
        setCurrentStep(1);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayName = formData.name.trim()
    ? formData.name.trim().split(" ")[0]
    : user?.name
      ? user.name.split(" ")[0]
      : "Traveler";

  const phoneLimit = phoneMaxLength(countryCode);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center p-3 sm:p-4 overflow-y-auto print:hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="callback-lead-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-xs transition-opacity"
        onClick={handleCloseModal}
      />

      <div className="relative my-auto w-full max-w-[460px] bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-visible z-10 flex flex-col animate-in fade-in duration-150">
        <div className="px-5 py-3.5 flex items-start justify-between border-b border-gray-100 bg-white rounded-t-2xl">
          <div className="min-w-0 pr-3">
            <div className="mb-1.5">
              <span className="badge-shine relative overflow-hidden inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-[10.5px] font-semibold shadow-2xs">
                <Tag className="w-2.5 h-2.5 stroke-[2.2]" />
                <span>
                  {modalMeta.savings && modalMeta.savings > 0
                    ? `Save ₹${modalMeta.savings.toLocaleString("en-IN")}`
                    : "Save Upto 30% OFF"}
                </span>
              </span>
            </div>
            <h3
              id="callback-lead-modal-title"
              className="text-sm sm:text-base font-semibold text-gray-900 leading-snug line-clamp-2"
            >
              {modalMeta.title ||
                (formData.destination
                  ? `${formData.destination} Tour Package`
                  : "Request a Call Back")}
            </h3>
            {modalMeta.price && modalMeta.price > 0 ? (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-base sm:text-lg font-bold text-[#0F172A]">
                  ₹{modalMeta.price.toLocaleString("en-IN")}
                </span>
                {modalMeta.originalPrice && modalMeta.originalPrice > modalMeta.price && (
                  <span className="text-xs text-gray-400 line-through">
                    ₹{modalMeta.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
                <span className="text-[11px] text-gray-500">per person</span>
              </div>
            ) : (
              <p className="text-xs text-gray-500 mt-0.5 font-normal">
                Expert quote & customized tour plan within 15 minutes.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={handleCloseModal}
            aria-label="Close modal"
            className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer shrink-0 mt-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5">
          {isSubmitted ? (
            <div className="py-2 text-center flex flex-col justify-between h-[420px] max-h-[420px] animate-in fade-in duration-300">
              <div>
                <div className="w-10 h-10 text-emerald-600 flex items-center justify-center mx-auto mb-1">
                  <MdVerifiedUser className="w-8 h-8 text-emerald-600" />
                </div>
                <h3 className="text-base font-bold text-gray-900">
                  Awesome {displayName}!
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                  Your personalized callback request has been received.
                </p>
                {submittedReference && (
                  <div className="inline-block mt-1.5 px-3 py-1 bg-blue-50 border border-blue-200 rounded-md text-xs font-mono font-semibold text-[#1877F2]">
                    Ref: {submittedReference}
                  </div>
                )}
              </div>

              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 text-left space-y-1.5 text-xs sm:text-sm text-gray-700">
                {formData.destination && (
                  <div className="flex justify-between py-0.5 border-b border-gray-200/60">
                    <span className="text-gray-500">Destination:</span>
                    <span className="font-semibold text-gray-900">
                      {formData.destination}
                    </span>
                  </div>
                )}
                <div className="flex justify-between py-0.5 border-b border-gray-200/60">
                  <span className="text-gray-500">Travel Date:</span>
                  <span className="font-semibold text-gray-900">
                    {formData.travelDate || "Flexible"}
                  </span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-gray-200/60">
                  <span className="text-gray-500">Guests:</span>
                  <span className="font-semibold text-gray-900">
                    {formData.guests} {formData.guests === 1 ? "Guest" : "Guests"}
                  </span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-gray-200/60">
                  <span className="text-gray-500">Duration:</span>
                  <span className="font-semibold text-gray-900">
                    {selectedDuration}
                  </span>
                </div>
                <div className="flex justify-between py-0.5 border-b border-gray-200/60">
                  <span className="text-gray-500">Travel Mode:</span>
                  <span className="font-semibold text-gray-900">
                    {labelFor(PREFERRED_TRAVEL_OPTIONS, preferredTravel)}
                  </span>
                </div>
                <div className="flex justify-between py-0.5">
                  <span className="text-gray-500">Services:</span>
                  <span className="font-semibold text-gray-900">
                    {servicesSummary(selectedServices)}
                  </span>
                </div>
              </div>

              <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-2.5 text-left flex items-start gap-2">
                <MdVerifiedUser className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-950 leading-relaxed">
                  Our <strong>Verified Holiday Specialist</strong> will call you on{" "}
                  <strong>
                    {countryCode} {formData.phone}
                  </strong>{" "}
                  within 15 minutes with up to 30% discount.
                </p>
              </div>

              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#00285C] text-white font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer outline-none focus:outline-none"
              >
                <span>Done</span>
              </button>
            </div>
          ) : (
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                handleNext();
              }}
              className="flex flex-col justify-between h-[420px] max-h-[420px]"
            >
              <div className="pb-1.5 border-b border-gray-100 shrink-0">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-[#1877F2]">
                    Step {currentStep} of {TOTAL_STEPS}
                  </span>
                  <span className="text-xs text-gray-400">
                    {STEP_TITLES[currentStep - 1]}
                  </span>
                </div>
                <div className="h-1 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1877F2] rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex-1 py-2 overflow-y-auto min-h-0 pr-0.5">
                {submitError && (
                  <div className="mb-2 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                {currentStep === 1 && (
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="callback-name" className="block text-xs font-medium text-gray-700 mb-1">
                        Your Name <span className="text-red-500">*</span>
                      </label>
                      <div className={`flex items-center gap-2 px-3 h-[46px] rounded-lg border ${fieldBorderClass(Boolean(fieldErrors.name))} bg-white transition-colors`}>
                        <User className="w-4 h-4 text-gray-400 shrink-0" />
                        <input
                          id="callback-name"
                          type="text"
                          autoComplete="name"
                          placeholder="e.g. Rahul Sharma"
                          value={formData.name}
                          onChange={(e) => updateContactField("name", e.target.value)}
                          aria-invalid={Boolean(fieldErrors.name)}
                          aria-describedby="callback-name-error"
                          className="w-full text-xs sm:text-sm text-gray-800 outline-none focus:outline-none border-none bg-transparent placeholder:text-gray-400 font-normal"
                        />
                      </div>
                      <FieldError id="callback-name-error" message={fieldErrors.name} className={ERROR_TEXT_CLASS} />
                    </div>

                    <div>
                      <label htmlFor="callback-phone" className="block text-xs font-medium text-gray-700 mb-1">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <div className={`flex items-center gap-2 px-3 h-[46px] rounded-lg border ${fieldBorderClass(Boolean(fieldErrors.phone || fieldErrors.countryCode))} bg-white transition-colors`}>
                        <CountryPhoneSelect
                          value={countryCode}
                          onChange={(code) => {
                            setCountryCode(code);
                            updateContactField("phone", formData.phone.slice(0, phoneMaxLength(code)));
                            clearFieldError("countryCode");
                          }}
                        />
                        <div className="h-5 w-[1px] bg-gray-200 shrink-0" />
                        <input
                          id="callback-phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel-national"
                          maxLength={phoneLimit}
                          placeholder="9876543210"
                          value={formData.phone}
                          onChange={(e) =>
                            updateContactField(
                              "phone",
                              e.target.value.replace(/[^0-9]/g, "").slice(0, phoneLimit)
                            )
                          }
                          onKeyDown={preventEnterSubmit}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby="callback-phone-error"
                          className="w-full text-xs sm:text-sm text-gray-800 outline-none focus:outline-none border-none bg-transparent placeholder:text-gray-400 font-normal min-w-0"
                        />
                        {isValidPhoneForCountry(countryCode, formData.phone) && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 animate-in zoom-in-75 duration-200" />
                        )}
                      </div>
                      <FieldError
                        id="callback-phone-error"
                        message={fieldErrors.phone ?? fieldErrors.countryCode}
                        className={ERROR_TEXT_CLASS}
                      />
                    </div>

                    <div>
                      <label htmlFor="callback-email" className="block text-xs font-medium text-gray-700 mb-1">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <div className={`flex items-center gap-2 px-3 h-[46px] rounded-lg border ${fieldBorderClass(Boolean(fieldErrors.email))} bg-white transition-colors`}>
                        <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                        <input
                          id="callback-email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          value={formData.email}
                          onChange={(e) => updateContactField("email", e.target.value)}
                          onKeyDown={preventEnterSubmit}
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby="callback-email-error"
                          className="w-full text-xs sm:text-sm text-gray-800 outline-none focus:outline-none border-none bg-transparent placeholder:text-gray-400 font-normal min-w-0"
                        />
                        {isEmailValid(formData.email) && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 animate-in zoom-in-75 duration-200" />
                        )}
                      </div>
                      <FieldError id="callback-email-error" message={fieldErrors.email} className={ERROR_TEXT_CLASS} />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="min-w-0">
                        <label className="block text-xs font-medium text-gray-700 mb-1 truncate">
                          Travel Date <span className="text-red-500">*</span>
                        </label>
                        <BankingDatePicker
                          value={formData.travelDate}
                          onChange={(dateStr) => updateContactField("travelDate", dateStr)}
                          placeholder="Select Date"
                          className="w-full"
                          align="center"
                          centerModal
                        />
                        <FieldError id="callback-travel-date-error" message={fieldErrors.travelDate} className={ERROR_TEXT_CLASS} />
                      </div>

                      <div className="min-w-0">
                        <label htmlFor="callback-guests" className="block text-xs font-medium text-gray-700 mb-1 truncate">
                          Guests <span className="text-red-500">*</span>
                        </label>
                        <div className={`flex items-center gap-2 px-3 h-[46px] rounded-lg border ${fieldBorderClass(Boolean(fieldErrors.guests))} bg-white transition-colors`}>
                          <Users className="w-4 h-4 text-gray-400 shrink-0" />
                          <input
                            id="callback-guests"
                            type="number"
                            min={1}
                            max={MAX_GUESTS}
                            placeholder="e.g. 2"
                            value={formData.guests || ""}
                            onChange={(e) => handleGuestsChange(e.target.value)}
                            aria-invalid={Boolean(fieldErrors.guests)}
                            aria-describedby="callback-guests-error"
                            className="w-full text-xs sm:text-sm text-gray-800 outline-none focus:outline-none border-none bg-transparent placeholder:text-gray-400 font-normal min-w-0"
                          />
                        </div>
                        <FieldError id="callback-guests-error" message={fieldErrors.guests} className={ERROR_TEXT_CLASS} />
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-3">
                    <h4 className="text-xs sm:text-sm font-semibold text-gray-800 mb-2">
                      How long are you planning to travel for?
                    </h4>
                    <div className="space-y-2">
                      {DURATION_OPTIONS.map((opt) => {
                        const isSelected = selectedDuration === opt.label;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelectedDuration(opt.label)}
                            className={`w-full py-2.5 px-3 justify-between ${OPTION_CARD_BASE} ${optionCardClass(isSelected)}`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div
                                className={`w-4.5 h-4.5 rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-all ${
                                  isSelected
                                    ? "border-[#1877F2] bg-white shadow-2xs"
                                    : "border-gray-300 bg-white hover:border-gray-400"
                                }`}
                              >
                                {isSelected && (
                                  <div className="w-2 h-2 rounded-full bg-[#1877F2]" />
                                )}
                              </div>
                              <span className="text-xs sm:text-sm text-gray-800 font-normal">
                                {opt.label}
                              </span>
                            </div>

                            {opt.isRecommended && (
                              <span className="text-[9.5px] font-bold text-emerald-700 uppercase tracking-wider shrink-0 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                                Suggested
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                        Preferred Mode of Travel
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {PREFERRED_TRAVEL_OPTIONS.map((opt) => {
                          const isSelected = preferredTravel === opt.id;
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setPreferredTravel(opt.id)}
                              className={`p-2.5 gap-2.5 ${OPTION_CARD_BASE} ${optionCardClass(isSelected)}`}
                            >
                              <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-[#1877F2]" : "text-gray-500"}`} />
                              <span className="text-xs sm:text-sm font-normal text-gray-800 truncate">
                                {opt.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100">
                      <h4 className="text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                        Travellers Breakdown
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        <TravellerCounter label="Adults (12+)" value={adults} min={1} onChange={setAdults} />
                        <TravellerCounter label="Kids (2-11)" value={children} min={0} onChange={setChildren} />
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 4 && (
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                        Hotel Category
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        {HOTEL_OPTIONS.map((opt) => {
                          const isSelected = selectedHotel === opt.id;
                          const Icon = opt.icon;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelectedHotel(opt.id)}
                              className={`p-2.5 gap-2 ${OPTION_CARD_BASE} ${optionCardClass(isSelected)}`}
                            >
                              <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-[#1877F2]" : "text-gray-500"}`} />
                              <span className="text-xs sm:text-sm font-normal text-gray-800 truncate">
                                {opt.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100">
                      <h4 className="text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                        Add-on Services
                      </h4>
                      <div className="grid grid-cols-2 gap-1.5">
                        {SERVICE_OPTIONS.map((opt) => {
                          const isSelected = selectedServices.includes(opt.id);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => toggleService(opt.id)}
                              className={`py-1.5 px-2 rounded-lg border text-left flex items-center justify-between text-xs transition-colors cursor-pointer outline-none focus:outline-none ${
                                isSelected
                                  ? "border-[#1877F2] bg-blue-50/20 text-[#1877F2] font-medium"
                                  : "border-gray-200 text-gray-700 bg-white"
                              }`}
                            >
                              <span className="truncate">{opt.label}</span>
                              {isSelected && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#1877F2] shrink-0 ml-1" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === 5 && (
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="callback-notes" className="block text-xs font-semibold text-gray-800 mb-1">
                        Special Requests / Notes (Optional)
                      </label>
                      <textarea
                        id="callback-notes"
                        rows={3}
                        maxLength={MAX_NOTES_LENGTH}
                        placeholder="Tell us about destinations, budget, preferences, or questions..."
                        value={specialNotes}
                        onChange={(e) => {
                          setSpecialNotes(e.target.value);
                          clearFieldError("notes");
                        }}
                        aria-invalid={Boolean(fieldErrors.notes)}
                        aria-describedby="callback-notes-error"
                        className={`w-full text-xs sm:text-sm p-2.5 rounded-lg border ${fieldErrors.notes ? "border-rose-400" : "border-gray-300 focus:border-[#1877F2]"} outline-none text-gray-800 placeholder:text-gray-400 font-normal resize-none`}
                      />
                      <FieldError id="callback-notes-error" message={fieldErrors.notes} className={ERROR_TEXT_CLASS} />
                    </div>

                    <div className="p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-600 space-y-1">
                      <div className="flex justify-between gap-3">
                        <span>Traveler:</span>
                        <span className="font-semibold text-gray-900 text-right">
                          {formData.name} ({countryCode} {formData.phone})
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span>Date & Duration:</span>
                        <span className="font-semibold text-gray-900 text-right">
                          {formData.travelDate} • {selectedDuration}
                        </span>
                      </div>
                      <div className="flex justify-between gap-3">
                        <span>Travel Mode & Stay:</span>
                        <span className="font-semibold text-gray-900 text-right">
                          {labelFor(PREFERRED_TRAVEL_OPTIONS, preferredTravel)} • {labelFor(HOTEL_OPTIONS, selectedHotel)}
                        </span>
                      </div>
                    </div>

                    <div className="p-2 bg-emerald-50/80 border border-emerald-200 rounded-lg flex items-center gap-2">
                      <MdVerifiedUser className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="text-[11px] text-emerald-950">
                        Verified Holiday Specialist assigned within 15 minutes.
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-gray-100 flex items-center gap-2 shrink-0">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={isSubmitting}
                    className="py-2.5 px-3.5 rounded-lg border border-gray-300 hover:border-gray-400 bg-white text-gray-700 text-xs sm:text-sm font-medium flex items-center gap-1 transition-colors cursor-pointer outline-none focus:outline-none disabled:opacity-70"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                )}

                {currentStep < TOTAL_STEPS ? (
                  <button type="submit" className={PRIMARY_BUTTON_CLASS}>
                    {currentStep === 1 ? (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Enquiry</span>
                      </>
                    ) : (
                      <>
                        <span>{NEXT_STEP_LABELS[currentStep]}</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    disabled={isSubmitting}
                    className={PRIMARY_BUTTON_CLASS}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Details</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
