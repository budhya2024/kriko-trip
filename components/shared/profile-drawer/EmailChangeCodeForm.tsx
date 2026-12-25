"use client";

import React, { useState } from "react";
import { ArrowLeft, Mail, RotateCcw, ShieldCheck } from "lucide-react";
import { useAuth } from "../AuthContext";
import OtpCodeInput, { OTP_CODE_LENGTH } from "../OtpCodeInput";
import DrawerNotice from "./DrawerNotice";
import DrawerSubmitButton from "./DrawerSubmitButton";
import { useNotice } from "./useNotice";

const NOTICE_HIDE_AFTER_MS = 3000;

interface EmailChangeCodeFormProps {
  newEmail: string;
  onConfirmed: () => void;
  onEdit: () => void;
}

export default function EmailChangeCodeForm({ newEmail, onConfirmed, onEdit }: EmailChangeCodeFormProps) {
  const { confirmEmailChange, requestEmailChange } = useAuth();
  const { notice, showNotice, clearNotice } = useNotice();
  const [code, setCode] = useState("");
  const [codeAttempt, setCodeAttempt] = useState(0);
  const [isBusy, setIsBusy] = useState(false);

  const handleConfirm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code.length !== OTP_CODE_LENGTH) {
      showNotice({ tone: "error", message: "Please enter the full 6-digit code." });
      return;
    }
    clearNotice();
    setIsBusy(true);
    const result = await confirmEmailChange(newEmail, code);
    setIsBusy(false);
    if (!result.success) {
      showNotice({ tone: "error", message: result.error ?? "The code is incorrect or has expired." });
      return;
    }
    onConfirmed();
  };

  const handleResend = async () => {
    clearNotice();
    setIsBusy(true);
    const result = await requestEmailChange(newEmail);
    setIsBusy(false);
    if (!result.success) {
      showNotice({ tone: "error", message: result.error ?? "We couldn't send a new code. Please try again." });
      return;
    }
    setCode("");
    setCodeAttempt((attempt) => attempt + 1);
    showNotice({ tone: "success", message: `A new code has been sent to ${newEmail}.` }, NOTICE_HIDE_AFTER_MS);
  };

  return (
    <form onSubmit={handleConfirm} className="space-y-3.5 animate-in fade-in duration-200">
      {notice && <DrawerNotice tone={notice.tone} message={notice.message} />}

      <div className="flex items-center justify-between gap-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 text-xs">
        <div className="flex items-center gap-1.5 text-gray-700 font-normal min-w-0">
          <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span className="truncate">{newEmail}</span>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="text-[#1877F2] hover:underline font-normal cursor-pointer text-xs flex items-center gap-1 shrink-0"
        >
          <ArrowLeft className="w-3 h-3" />
          <span>Edit</span>
        </button>
      </div>

      <div>
        <span className="block text-xs font-semibold text-gray-700 mb-1">Enter 6-Digit Code</span>
        <OtpCodeInput key={codeAttempt} onChange={setCode} disabled={isBusy} />
        <p className="text-[11px] text-gray-400 mt-1 font-normal">
          We emailed this code to your new address. Your email changes once it is verified.
        </p>
      </div>

      <div className="flex items-center justify-between text-xs font-normal text-gray-500">
        <button
          type="button"
          disabled={isBusy}
          onClick={handleResend}
          className="text-[#1877F2] hover:underline flex items-center gap-1 cursor-pointer font-normal disabled:opacity-60"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Resend Code</span>
        </button>
        <div className="flex items-center gap-1 text-[11px] text-gray-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Secure Verification</span>
        </div>
      </div>

      <DrawerSubmitButton label="Verify & Update Email" isBusy={isBusy} />
    </form>
  );
}
