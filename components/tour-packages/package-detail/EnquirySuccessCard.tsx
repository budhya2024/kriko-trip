import React from "react";
import { RotateCcw } from "lucide-react";
import { MdVerifiedUser } from "react-icons/md";
import type { SubmittedEnquiry } from "../types";
import { durationLabel, itineraryStyleTitle, travelModeLabel } from "./booking-wizard-options";

interface EnquirySuccessCardProps {
  enquiry: SubmittedEnquiry;
  countryCode: string;
  onReset: () => void;
}

const firstName = (fullName: string) => fullName.trim().split(" ")[0] || "Traveler";

export default function EnquirySuccessCard({ enquiry, countryCode, onReset }: EnquirySuccessCardProps) {
  const summaryRows = [
    { label: "Reference", value: enquiry.reference, mono: true },
    { label: "Travel Date", value: enquiry.travelDate || "Flexible", mono: false },
    {
      label: "Guests",
      value: `${enquiry.travellers} ${enquiry.travellers === 1 ? "Guest" : "Guests"}`,
      mono: false,
    },
    { label: "Duration", value: durationLabel(enquiry.preferences.duration), mono: false },
    { label: "Travel Mode", value: travelModeLabel(enquiry.preferences.travelMode), mono: false },
    { label: "Itinerary Style", value: itineraryStyleTitle(enquiry.preferences.itineraryStyle), mono: false },
  ];

  return (
    <div
      role="status"
      className="py-2 text-center flex flex-col justify-between h-[420px] max-h-[420px] animate-in fade-in duration-300"
    >
      <div>
        <div className="w-10 h-10 text-emerald-600 flex items-center justify-center mx-auto mb-1">
          <MdVerifiedUser className="w-8 h-8 text-emerald-600" />
        </div>
        <h3 className="text-base font-bold text-gray-900">Awesome {firstName(enquiry.name)}!</h3>
        <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
          Your personalized booking request has been received.
        </p>
      </div>

      <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 text-left space-y-1.5 text-xs sm:text-sm text-gray-700">
        {summaryRows.map((row, idx) => (
          <div
            key={row.label}
            className={`flex justify-between gap-3 py-0.5 ${
              idx < summaryRows.length - 1 ? "border-b border-gray-200/60" : ""
            }`}
          >
            <span className="text-gray-500">{row.label}:</span>
            <span className={`font-semibold text-gray-900 ${row.mono ? "font-mono" : ""}`}>{row.value}</span>
          </div>
        ))}
      </div>

      <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-2.5 text-left flex items-start gap-2">
        <MdVerifiedUser className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
        <p className="text-xs text-emerald-950 leading-relaxed">
          Our <strong>Verified Holiday Specialist</strong> will call you on{" "}
          <strong>
            {countryCode} {enquiry.phone}
          </strong>{" "}
          within 15 minutes.
        </p>
      </div>

      <button
        type="button"
        onClick={onReset}
        className="w-full py-2.5 rounded-lg border border-gray-300 hover:border-gray-400 bg-white hover:bg-gray-50 text-gray-700 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer outline-none focus:outline-none"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Book Another Date / Edit</span>
      </button>
    </div>
  );
}
