"use client";

import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import {
  PhoneCall,
  X,
  User,
  Mail,
  MapPin,
  Sparkles,
  CheckCircle2,
  Send,
  AlertCircle,
  Loader2,
} from "lucide-react";
import CountryPhoneSelect from "./CountryPhoneSelect";
import { useAuth } from "./AuthContext";
import FieldError from "./FieldError";
import { submitCallbackRequest } from "@/lib/api/enquiries";
import { toUserMessage } from "@/lib/api/errors";
import { callbackFormSchema, type CallbackFormField } from "@/lib/validation/forms";
import { apiFieldErrors, validateForm, type FieldErrors } from "@/lib/validation/field-errors";

const CALLBACK_API_FIELDS: Partial<Record<string, CallbackFormField>> = {
  customerName: "name",
  phone: "phone",
  phoneCountryCode: "countryCode",
  message: "destination",
};

const DEFAULT_COUNTRY_CODE = "+91";

const EMPTY_CALLBACK_FORM = {
  name: "",
  phone: "",
  email: "",
  destination: "",
};

type CallbackTextField = keyof typeof EMPTY_CALLBACK_FORM;

const fieldBorderClass = (hasError: boolean) =>
  hasError ? "border-rose-400" : "border-gray-300 focus-within:border-[#1877F2]";

export default function RequestCallbackWidget() {
  const pathname = usePathname();
  const { user, isLoggedIn } = useAuth();

  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submittedReference, setSubmittedReference] = useState("");
  const [countryCode, setCountryCode] = useState(DEFAULT_COUNTRY_CODE);
  const [formData, setFormData] = useState(EMPTY_CALLBACK_FORM);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<CallbackFormField>>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const revalidate = (values: typeof EMPTY_CALLBACK_FORM, code: string) => {
    if (!hasAttemptedSubmit) return;
    const result = validateForm(callbackFormSchema, { ...values, countryCode: code });
    setFieldErrors(result.success ? {} : result.errors);
  };

  const updateField = (field: CallbackTextField, value: string) => {
    const next = { ...formData, [field]: value };
    setFormData(next);
    revalidate(next, countryCode);
  };

  const handleOpenModal = () => {
    const signedInDetails =
      isLoggedIn && user
        ? {
            name: user.name || "",
            phone: user.phone?.replace(/^\+\d+\s*/, "") || "",
            email: user.email || "",
          }
        : {};
    setFormData({ ...EMPTY_CALLBACK_FORM, ...signedInDetails });
    setCountryCode(user?.phone?.match(/^\+\d+/)?.[0] ?? DEFAULT_COUNTRY_CODE);
    setFieldErrors({});
    setHasAttemptedSubmit(false);
    setIsSubmitted(false);
    setSubmitError("");
    setIsOpen(true);
  };

  const handleCloseModal = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);
    setSubmitError("");

    const result = validateForm(callbackFormSchema, { ...formData, countryCode });
    if (!result.success) {
      setFieldErrors(result.errors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const messageParts = [
        result.data.destination ? `Destination / Query: ${result.data.destination}` : "",
        result.data.email ? `Email: ${result.data.email}` : "",
      ].filter((part) => part.length > 0);

      const res = await submitCallbackRequest({
        customerName: result.data.name,
        phoneCountryCode: result.data.countryCode,
        phone: result.data.phone,
        pagePath: pathname,
        packageSlug,
        message: messageParts.length > 0 ? messageParts.join(" | ") : null,
      });

      setSubmittedReference(res.reference);
      setIsSubmitted(true);
    } catch (err: unknown) {
      setFieldErrors(apiFieldErrors(err, CALLBACK_API_FIELDS));
      setSubmitError(toUserMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setIsSubmitted(false);
    setSubmitError("");
    setSubmittedReference("");
    setFormData(EMPTY_CALLBACK_FORM);
    setFieldErrors({});
    setHasAttemptedSubmit(false);
    setIsOpen(false);
  };

  return (
    <>
      <div
        className={`fixed right-4 sm:right-6 z-[85] flex flex-col items-end ${
          isPackageDetailPage ? "bottom-[96px] lg:bottom-6" : "bottom-4 sm:bottom-6"
        }`}
      >
        <button
          type="button"
          onClick={handleOpenModal}
          aria-label="Request a Call Back - Instant 30% Off"
          className="group relative flex flex-col items-end cursor-pointer focus:outline-none"
        >
          <span className="badge-shine inline-flex items-center gap-1 px-2.5 py-0.5 mb-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-[10.5px] sm:text-[11px] font-medium shadow-md border border-white/40 tracking-wide">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>Instant 30% OFF</span>
          </span>

          <span className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-full bg-[#00285C] group-hover:bg-[#1877F2] text-white text-xs sm:text-sm font-medium shadow-[0_8px_24px_rgba(0,40,92,0.28)] border border-white/15 transition-all duration-200 group-active:scale-95">
            <span className="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center shrink-0">
              <PhoneCall className="w-3.5 h-3.5 text-[#03ADFF] group-hover:text-white transition-colors" />
            </span>
            <span>Request a Call Back</span>
          </span>
        </button>
      </div>

      {isOpen && (
        <div
          className="fixed inset-0 z-[135] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="callback-lead-modal-title"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={handleCloseModal}
          />

          <div className="relative w-full max-w-[430px] bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden z-10 max-h-[92vh] flex flex-col animate-in fade-in duration-150">
            <div className="px-5 py-4 flex items-start justify-between border-b border-gray-100 bg-[#F8FAFC]">
              <div className="min-w-0 pr-3">
                <span className="badge-shine inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EA580C] text-white text-[10.5px] font-medium mb-1.5 shadow-2xs">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>Instant 30% OFF</span>
                </span>
                <h3
                  id="callback-lead-modal-title"
                  className="text-base sm:text-lg font-semibold text-gray-900 leading-tight"
                >
                  Request a Call Back
                </h3>
                <p className="text-xs text-gray-500 mt-0.5 font-normal">
                  Leave your details and get an instant 30% off deal from our travel expert.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg hover:bg-gray-200/80 text-gray-500 hover:text-gray-800 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isSubmitted ? (
              <div className="p-6 text-center space-y-3.5">
                <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-base font-semibold text-gray-900">
                    Callback Request Received!
                  </h4>
                  {submittedReference && (
                    <div className="inline-block px-3 py-1 bg-blue-50 border border-blue-200 rounded-md text-xs font-mono font-semibold text-[#1877F2]">
                      Ref: {submittedReference}
                    </div>
                  )}
                  <p className="text-xs sm:text-sm text-gray-500 leading-relaxed">
                    Thank you, {formData.name}. Our travel advisor will call you shortly on{" "}
                    <span className="text-gray-800 font-medium">
                      {countryCode} {formData.phone}
                    </span>{" "}
                    with your Instant 30% OFF offer.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="w-full py-2.5 rounded-lg bg-[#1877F2] hover:bg-[#00285C] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="p-5 space-y-3.5 overflow-y-auto"
              >
                {submitError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div>
                  <label htmlFor="callback-name" className="block text-xs font-medium text-gray-700 mb-1">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border ${fieldBorderClass(Boolean(fieldErrors.name))} bg-white transition-colors`}>
                    <User className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      id="callback-name"
                      value={formData.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby="callback-name-error"
                      className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent placeholder:text-gray-400 font-normal"
                    />
                  </div>
                  <FieldError id="callback-name-error" message={fieldErrors.name} />
                </div>

                <div>
                  <label htmlFor="callback-phone" className="block text-xs font-medium text-gray-700 mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className={`relative flex items-center rounded-lg border ${fieldBorderClass(Boolean(fieldErrors.phone))} bg-white transition-colors`}>
                    <CountryPhoneSelect
                      value={countryCode}
                      onChange={(code) => {
                        setCountryCode(code);
                        revalidate(formData, code);
                      }}
                      buttonClassName="rounded-l-lg"
                    />
                    <input
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="Enter your mobile number"
                      id="callback-phone"
                      value={formData.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby="callback-phone-error"
                      className="w-full px-3 py-2.5 bg-transparent text-xs sm:text-sm text-gray-800 outline-none placeholder:text-gray-400 font-normal border-0 min-w-0"
                    />
                  </div>
                  <FieldError id="callback-phone-error" message={fieldErrors.phone} />
                </div>

                <div>
                  <label htmlFor="callback-email" className="block text-xs font-medium text-gray-700 mb-1">
                    Email Address <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border ${fieldBorderClass(Boolean(fieldErrors.email))} bg-white transition-colors`}>
                    <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      id="callback-email"
                      value={formData.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby="callback-email-error"
                      className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent placeholder:text-gray-400 font-normal"
                    />
                  </div>
                  <FieldError id="callback-email-error" message={fieldErrors.email} />
                </div>

                <div>
                  <label htmlFor="callback-destination" className="block text-xs font-medium text-gray-700 mb-1">
                    Destination / Query <span className="text-gray-400 font-normal">(Optional)</span>
                  </label>
                  <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border ${fieldBorderClass(Boolean(fieldErrors.destination))} bg-white transition-colors`}>
                    <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
                    <input
                      type="text"
                      placeholder="e.g. Andaman, Kashmir, Kerala..."
                      id="callback-destination"
                      value={formData.destination}
                      onChange={(e) => updateField("destination", e.target.value)}
                      aria-invalid={Boolean(fieldErrors.destination)}
                      aria-describedby="callback-destination-error"
                      className="w-full text-xs sm:text-sm text-gray-800 outline-none bg-transparent placeholder:text-gray-400 font-normal"
                    />
                  </div>
                  <FieldError id="callback-destination-error" message={fieldErrors.destination} />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 rounded-lg bg-[#1877F2] hover:bg-[#00285C] active:scale-[0.99] disabled:opacity-60 text-white text-xs sm:text-sm font-medium shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Submitting Request...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Get Instant 30% OFF Callback</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
