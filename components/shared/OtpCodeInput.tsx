"use client";

import React, { useRef, useState } from "react";

export const OTP_CODE_LENGTH = 6;

const emptyDigits = (): string[] => Array.from({ length: OTP_CODE_LENGTH }, () => "");

const keepDigits = (text: string): string => text.replace(/\D/g, "");

const DEFAULT_CONTAINER_CLASS = "grid grid-cols-6 gap-2";

const DEFAULT_DIGIT_CLASS =
  "w-full aspect-square text-center text-sm sm:text-base font-medium rounded-lg border border-gray-300 focus:border-[#1877F2] outline-none text-gray-900 bg-white transition-colors disabled:opacity-60";

interface OtpCodeInputProps {
  onChange: (code: string) => void;
  disabled?: boolean;
  containerClassName?: string;
  digitClassName?: string;
}

export default function OtpCodeInput({
  onChange,
  disabled = false,
  containerClassName = DEFAULT_CONTAINER_CLASS,
  digitClassName = DEFAULT_DIGIT_CLASS,
}: OtpCodeInputProps) {
  const [digits, setDigits] = useState<string[]>(emptyDigits);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const applyDigits = (nextDigits: string[], focusIndex: number) => {
    setDigits(nextDigits);
    onChange(nextDigits.join(""));
    inputRefs.current[focusIndex]?.focus();
  };

  const handleChange = (index: number, text: string) => {
    const digit = keepDigits(text).slice(-1);
    const nextDigits = digits.map((current, position) => (position === index ? digit : current));
    applyDigits(nextDigits, digit ? Math.min(index + 1, OTP_CODE_LENGTH - 1) : index);
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault();
    const pasted = keepDigits(event.clipboardData.getData("text")).slice(0, OTP_CODE_LENGTH);
    if (!pasted) return;
    const nextDigits = emptyDigits().map((_, position) => pasted[position] ?? "");
    applyDigits(nextDigits, Math.min(pasted.length, OTP_CODE_LENGTH - 1));
  };

  return (
    <div className={containerClassName} onPaste={handlePaste}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputRefs.current[index] = element;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          maxLength={1}
          value={digit}
          disabled={disabled}
          autoFocus={index === 0}
          aria-label={`Digit ${index + 1} of ${OTP_CODE_LENGTH}`}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          className={digitClassName}
        />
      ))}
    </div>
  );
}
