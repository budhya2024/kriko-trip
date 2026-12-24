import React from "react";
import { CheckCircle2, Mail, User, Users } from "lucide-react";
import CountryPhoneSelect from "@/components/shared/CountryPhoneSelect";
import BankingDatePicker from "@/components/shared/DateTimePicker";
import FieldError from "@/components/shared/FieldError";
import type { EnquiryFormField } from "@/lib/validation/forms";
import type { FieldErrors } from "@/lib/validation/field-errors";
import { isValidPhoneForCountry, requiredEmailRule } from "@/lib/validation/rules";

export type ContactTextField = "name" | "email" | "travelDate";

export interface ContactValues {
  name: string;
  phone: string;
  email: string;
  travelDate: string;
}

interface BookingContactStepProps {
  values: ContactValues;
  guests: number;
  countryCode: string;
  phoneMaxLength: number;
  errors: FieldErrors<EnquiryFormField>;
  onChangeField: (field: ContactTextField, value: string) => void;
  onChangePhone: (value: string) => void;
  onChangeCountryCode: (code: string) => void;
  onChangeGuests: (guests: number) => void;
}

const INPUT_CLASS =
  "w-full text-xs sm:text-sm text-gray-800 outline-none focus:outline-none border-none bg-transparent placeholder:text-gray-400 font-normal min-w-0";

const LABEL_CLASS = "block text-xs font-medium text-gray-700 mb-1";

const ERROR_CLASS = "text-[11px] text-red-500";

const preventEnterSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === "Enter") e.preventDefault();
};

function FieldShell({ hasError, children }: { hasError: boolean; children: React.ReactNode }) {
  return (
    <div
      className={`flex items-center gap-2 px-3 h-[46px] rounded-lg border bg-white transition-colors ${
        hasError ? "border-rose-400" : "border-gray-300 focus-within:border-[#1877F2]"
      }`}
    >
      {children}
    </div>
  );
}

function ValidMark() {
  return <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 animate-in zoom-in-75 duration-200" />;
}

function RequiredMark() {
  return <span className="text-red-500">*</span>;
}

export default function BookingContactStep({
  values,
  guests,
  countryCode,
  phoneMaxLength,
  errors,
  onChangeField,
  onChangePhone,
  onChangeCountryCode,
  onChangeGuests,
}: BookingContactStepProps) {
  const isPhoneValid = isValidPhoneForCountry(countryCode, values.phone);
  const isEmailValid = requiredEmailRule.safeParse(values.email).success;

  return (
    <div className="space-y-3">
      <div>
        <label htmlFor="enquiry-name" className={LABEL_CLASS}>
          Your Name <RequiredMark />
        </label>
        <FieldShell hasError={Boolean(errors.name)}>
          <User className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="text"
            id="enquiry-name"
            autoComplete="name"
            placeholder="e.g. Rahul Sharma"
            value={values.name}
            onChange={(e) => onChangeField("name", e.target.value)}
            onKeyDown={preventEnterSubmit}
            aria-invalid={Boolean(errors.name)}
            aria-describedby="enquiry-name-error"
            className={INPUT_CLASS}
          />
        </FieldShell>
        <FieldError id="enquiry-name-error" message={errors.name} className={ERROR_CLASS} />
      </div>

      <div>
        <label htmlFor="enquiry-phone" className={LABEL_CLASS}>
          Phone Number <RequiredMark />
        </label>
        <FieldShell hasError={Boolean(errors.phone)}>
          <CountryPhoneSelect value={countryCode} onChange={onChangeCountryCode} />
          <div className="h-5 w-px bg-gray-200 shrink-0" />
          <input
            type="tel"
            inputMode="numeric"
            id="enquiry-phone"
            autoComplete="tel-national"
            maxLength={phoneMaxLength}
            placeholder="9876543210"
            value={values.phone}
            onChange={(e) => onChangePhone(e.target.value)}
            onKeyDown={preventEnterSubmit}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby="enquiry-phone-error"
            className={INPUT_CLASS}
          />
          {isPhoneValid && <ValidMark />}
        </FieldShell>
        <FieldError id="enquiry-phone-error" message={errors.phone} className={ERROR_CLASS} />
      </div>

      <div>
        <label htmlFor="enquiry-email" className={LABEL_CLASS}>
          Email Address <RequiredMark />
        </label>
        <FieldShell hasError={Boolean(errors.email)}>
          <Mail className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            type="email"
            id="enquiry-email"
            autoComplete="email"
            placeholder="you@example.com"
            value={values.email}
            onChange={(e) => onChangeField("email", e.target.value)}
            onKeyDown={preventEnterSubmit}
            aria-invalid={Boolean(errors.email)}
            aria-describedby="enquiry-email-error"
            className={INPUT_CLASS}
          />
          {isEmailValid && <ValidMark />}
        </FieldShell>
        <FieldError id="enquiry-email-error" message={errors.email} className={ERROR_CLASS} />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="min-w-0">
          <span className={`${LABEL_CLASS} truncate`}>
            Travel Date <RequiredMark />
          </span>
          <BankingDatePicker
            value={values.travelDate}
            onChange={(dateStr) => onChangeField("travelDate", dateStr)}
            placeholder="Select Date"
            className="w-full"
            align="center"
            centerModal
          />
          <FieldError id="enquiry-travelDate-error" message={errors.travelDate} className={ERROR_CLASS} />
        </div>

        <div className="min-w-0">
          <label htmlFor="enquiry-guests" className={`${LABEL_CLASS} truncate`}>
            Guests <RequiredMark />
          </label>
          <FieldShell hasError={Boolean(errors.travellers)}>
            <Users className="w-4 h-4 text-gray-400 shrink-0" />
            <input
              type="number"
              min="1"
              max="50"
              id="enquiry-guests"
              placeholder="e.g. 2"
              value={guests || ""}
              onChange={(e) => onChangeGuests(Number.parseInt(e.target.value, 10) || 0)}
              onKeyDown={preventEnterSubmit}
              aria-invalid={Boolean(errors.travellers)}
              aria-describedby="enquiry-travellers-error"
              className={INPUT_CLASS}
            />
          </FieldShell>
          <FieldError id="enquiry-travellers-error" message={errors.travellers} className={ERROR_CLASS} />
        </div>
      </div>
    </div>
  );
}
