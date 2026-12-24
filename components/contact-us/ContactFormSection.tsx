"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  User,
  Mail,
  FileText,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  MapPin,
  ExternalLink,
} from "lucide-react";
import CountryPhoneSelect from "@/components/shared/CountryPhoneSelect";
import { useSiteSettings, DEFAULT_SITE_SETTINGS } from "@/components/shared/SettingsContext";
import FieldError from "@/components/shared/FieldError";
import { apiSend } from "@/lib/api/http";
import { toUserMessage } from "@/lib/api/errors";
import { splitAddressAtLocality } from "@/lib/format";
import { newIdempotencyKey } from "@/lib/idempotency";
import { contactFormSchema, type ContactFormField } from "@/lib/validation/forms";
import { apiFieldErrors, validateForm, type FieldErrors } from "@/lib/validation/field-errors";

const CONTACT_API_FIELDS: Partial<Record<string, ContactFormField>> = {
  name: "name",
  email: "email",
  phone: "phone",
  phoneCountryCode: "countryCode",
  subject: "subject",
  message: "message",
  consent: "consent",
};

const EMPTY_CONTACT_FORM = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const inputBorderClass = (hasError: boolean) =>
  hasError ? "border-rose-400 focus:border-rose-500" : "border-gray-200 focus:border-[#03ADFF]";

export default function ContactFormSection() {
  const contextSettings = useSiteSettings();
  const settings = contextSettings ?? DEFAULT_SITE_SETTINGS;
  const address = settings.address || DEFAULT_SITE_SETTINGS.address || "";
  const mapEmbedUrl = settings.mapEmbedUrl || DEFAULT_SITE_SETTINGS.mapEmbedUrl || "";
  const [addressStreet, addressLocality] = splitAddressAtLocality(address);
  const openMapUrl = "https://maps.google.com/?q=" + encodeURIComponent(address || "Sonarpur Kolkata 700103");

  const [countryCode, setCountryCode] = useState("+91");
  const [formData, setFormData] = useState(EMPTY_CONTACT_FORM);
  const [agreed, setAgreed] = useState(false);
  const [honeypot, setHoneypot] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<ContactFormField>>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const currentValues = () => ({ ...formData, countryCode, consent: agreed });

  const revalidate = (values: ReturnType<typeof currentValues>) => {
    if (!hasAttemptedSubmit) return;
    const result = validateForm(contactFormSchema, values);
    setFieldErrors(result.success ? {} : result.errors);
  };

  const updateField = (field: keyof typeof EMPTY_CONTACT_FORM, value: string) => {
    const next = { ...formData, [field]: value };
    setFormData(next);
    revalidate({ ...next, countryCode, consent: agreed });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);
    setErrorMessage(null);

    const result = validateForm(contactFormSchema, currentValues());
    if (!result.success) {
      setFieldErrors(result.errors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await apiSend(
        "/contact-messages",
        "POST",
        {
          name: result.data.name,
          email: result.data.email,
          phoneCountryCode: result.data.countryCode,
          phone: result.data.phone,
          subject: result.data.subject,
          message: result.data.message,
          consent: result.data.consent,
          honeypot: honeypot || undefined,
        },
        {
          headers: {
            "Idempotency-Key": newIdempotencyKey(),
          },
        },
      );

      setIsSubmitted(true);
      setFormData(EMPTY_CONTACT_FORM);
      setAgreed(false);
      setHoneypot("");
      setHasAttemptedSubmit(false);
    } catch (err: unknown) {
      setFieldErrors(apiFieldErrors(err, CONTACT_API_FIELDS));
      setErrorMessage(toUserMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full pt-8 lg:pt-16 bg-white">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 bg-white rounded-md border border-gray-200/90 shadow-xs p-6 sm:p-7 flex flex-col justify-between h-full">
            <div>
              <div className="mb-6">
                <h3 className="text-xl sm:text-2xl font-semibold text-[#00285C] tracking-tight">
                  Send Us a Message
                </h3>
              </div>

              {isSubmitted ? (
                <div className="p-8 rounded-md bg-blue-50/70 border border-blue-200 text-center animate-in fade-in">
                  <div className="w-12 h-12 rounded-full bg-[#00285C] text-white flex items-center justify-center mx-auto mb-3.5">
                    <CheckCircle2 className="w-6 h-6 text-[#03ADFF]" />
                  </div>
                  <h4 className="text-base font-semibold text-[#00285C]">
                    Message Sent Successfully!
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1.5 max-w-md mx-auto">
                    Thank you for reaching out to KrikoTrip. Our travel advisor will
                    contact you via phone ({countryCode}) or email shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsSubmitted(false)}
                    className="mt-4 inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#00285C] hover:bg-[#1877F2] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div style={{ display: "none" }} aria-hidden="true">
                    <input
                      type="text"
                      name="site_feedback_verification"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {errorMessage && (
                    <div className="p-3 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-name" className="block text-xs font-semibold text-gray-800 uppercase tracking-wider mb-1.5">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          id="contact-name"
                          value={formData.name}
                          onChange={(e) => updateField("name", e.target.value)}
                          aria-invalid={Boolean(fieldErrors.name)}
                          aria-describedby="contact-name-error"
                          placeholder="Enter your name"
                          className={`w-full pl-10 pr-3.5 py-3 rounded-md border bg-gray-50/50 text-sm text-gray-900 placeholder:text-gray-400 placeholder:font-normal outline-none focus:outline-none focus:bg-white transition-colors font-normal ${inputBorderClass(Boolean(fieldErrors.name))}`}
                        />
                      </div>
                      <FieldError id="contact-name-error" message={fieldErrors.name} />
                    </div>

                    <div>
                      <label htmlFor="contact-email" className="block text-xs font-semibold text-gray-800 uppercase tracking-wider mb-1.5">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <Mail className="w-4 h-4" />
                        </div>
                        <input
                          type="email"
                          required
                          id="contact-email"
                          value={formData.email}
                          onChange={(e) => updateField("email", e.target.value)}
                          aria-invalid={Boolean(fieldErrors.email)}
                          aria-describedby="contact-email-error"
                          placeholder="Enter your email"
                          className={`w-full pl-10 pr-3.5 py-3 rounded-md border bg-gray-50/50 text-sm text-gray-900 placeholder:text-gray-400 placeholder:font-normal outline-none focus:outline-none focus:bg-white transition-colors font-normal ${inputBorderClass(Boolean(fieldErrors.email))}`}
                        />
                      </div>
                      <FieldError id="contact-email-error" message={fieldErrors.email} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="contact-phone" className="block text-xs font-semibold text-gray-800 uppercase tracking-wider mb-1.5">
                        Phone Number <span className="text-red-500">*</span>
                      </label>
                      <div className={`relative flex items-center rounded-md border bg-gray-50/50 focus-within:bg-white transition-colors ${fieldErrors.phone ? "border-rose-400" : "border-gray-200 focus-within:border-[#03ADFF]"}`}>
                        <CountryPhoneSelect
                          value={countryCode}
                          onChange={(code) => {
                            setCountryCode(code);
                            revalidate({ ...formData, countryCode: code, consent: agreed });
                          }}
                          buttonClassName="rounded-l-md"
                        />

                        <input
                          type="tel"
                          required
                          id="contact-phone"
                          inputMode="tel"
                          autoComplete="tel-national"
                          value={formData.phone}
                          onChange={(e) => updateField("phone", e.target.value)}
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby="contact-phone-error"
                          placeholder="Enter your phone number"
                          className="w-full px-3 py-3 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 placeholder:font-normal outline-none focus:outline-none font-normal border-0 min-w-0"
                        />
                      </div>
                      <FieldError id="contact-phone-error" message={fieldErrors.phone} />
                    </div>

                    <div>
                      <label htmlFor="contact-subject" className="block text-xs font-semibold text-gray-800 uppercase tracking-wider mb-1.5">
                        Subject <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                          <FileText className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          required
                          id="contact-subject"
                          value={formData.subject}
                          onChange={(e) => updateField("subject", e.target.value)}
                          aria-invalid={Boolean(fieldErrors.subject)}
                          aria-describedby="contact-subject-error"
                          placeholder="Enter subject"
                          className={`w-full pl-10 pr-3.5 py-3 rounded-md border bg-gray-50/50 text-sm text-gray-900 placeholder:text-gray-400 placeholder:font-normal outline-none focus:outline-none focus:bg-white transition-colors font-normal ${inputBorderClass(Boolean(fieldErrors.subject))}`}
                        />
                      </div>
                      <FieldError id="contact-subject-error" message={fieldErrors.subject} />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-gray-800 uppercase tracking-wider mb-1.5">
                      Your Requirements / Message <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute top-3 left-3.5 pointer-events-none text-gray-400">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <textarea
                        required
                        rows={4}
                        id="contact-message"
                        value={formData.message}
                        onChange={(e) => updateField("message", e.target.value)}
                        aria-invalid={Boolean(fieldErrors.message)}
                        aria-describedby="contact-message-error"
                        placeholder="Enter your message..."
                        className={`w-full pl-10 pr-3.5 py-3 rounded-md border bg-gray-50/50 text-sm text-gray-900 placeholder:text-gray-400 placeholder:font-normal outline-none focus:outline-none focus:bg-white transition-colors font-normal resize-none ${inputBorderClass(Boolean(fieldErrors.message))}`}
                      />
                    </div>
                    <FieldError id="contact-message-error" message={fieldErrors.message} />
                  </div>

                  <div className="pt-1 flex items-start sm:items-center justify-start gap-2.5">
                    <input
                      type="checkbox"
                      id="consentCheckbox"
                      required
                      checked={agreed}
                      onChange={(e) => {
                        setAgreed(e.target.checked);
                        revalidate({ ...formData, countryCode, consent: e.target.checked });
                      }}
                      aria-invalid={Boolean(fieldErrors.consent)}
                      aria-describedby="contact-consent-error"
                      className="w-4 h-4 mt-0.5 sm:mt-0 rounded border-gray-300 text-[#00285C] accent-[#00285C] focus:ring-0 outline-none cursor-pointer shrink-0"
                    />
                    <label
                      htmlFor="consentCheckbox"
                      className="text-xs text-gray-600 select-none cursor-pointer leading-tight"
                    >
                      I agree to the{" "}
                      <Link href="/terms-of-service" className="underline text-[#1877F2] hover:text-[#00285C]">
                        terms
                      </Link>{" "}
                      &amp;{" "}
                      <Link href="/privacy-policy" className="underline text-[#1877F2] hover:text-[#00285C]">
                        privacy policy
                      </Link>{" "}
                      and consent to be contacted regarding this inquiry.
                    </label>
                  </div>
                  <FieldError id="contact-consent-error" message={fieldErrors.consent} />

                  <div className="pt-3 flex justify-center">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-water-fill w-full sm:w-auto inline-flex items-center justify-center px-10 py-3 rounded-full bg-[#00285C] active:scale-98 text-white text-sm font-semibold transition-all shadow-xs cursor-pointer disabled:opacity-70"
                      style={{
                        ["--water-fill" as string]:
                          "linear-gradient(135deg, #1877F2 0%, #03ADFF 100%)",
                      }}
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2 relative z-10">
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Sending...</span>
                        </span>
                      ) : (
                        <span className="relative z-10">Send Message</span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-md border border-gray-200/90 shadow-xs overflow-hidden flex flex-col h-full">
            <div className="px-4 py-3 border-b border-gray-150 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#03ADFF]" />
                <span className="text-sm font-semibold text-[#00285C]">
                  KrikoTrip Office Location
                </span>
              </div>
              <a
                href={openMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-[#1877F2] hover:underline inline-flex items-center gap-1"
              >
                <span>Open Map</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="w-full flex-1 min-h-[380px] sm:min-h-[420px] bg-gray-100 flex flex-col">
              <iframe
                title="KrikoTrip Location Map"
                src={mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: "380px" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full flex-1 min-h-[380px] sm:min-h-[420px] block filter grayscale-[10%] contrast-[105%]"
              />
            </div>

            <div className="p-3.5 bg-gray-50/60 text-xs text-gray-600 flex items-center justify-between border-t border-gray-100 shrink-0">
              <span className="truncate">{addressStreet}</span>
              {addressLocality && (
                <span className="font-semibold text-gray-800 shrink-0 ml-2">{addressLocality}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
