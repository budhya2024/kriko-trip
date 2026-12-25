"use client";

import { useEffect, useRef } from "react";
import { XCircle } from "lucide-react";

interface BookingErrorAlertProps {
  message: string;
}

export default function BookingErrorAlert({ message }: BookingErrorAlertProps) {
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (message) alertRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [message]);

  if (!message) return null;
  return (
    <div
      ref={alertRef}
      role="alert"
      className="mt-3 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2"
    >
      <XCircle className="w-4 h-4 shrink-0 text-red-600" />
      <span>{message}</span>
    </div>
  );
}
