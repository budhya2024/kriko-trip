"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { apiSend } from "@/lib/api/http";
import { toUserMessage } from "@/lib/api/errors";

const UNSUBSCRIBE_TOKEN_PATTERN = /^[a-f0-9]{48}$/;

type UnsubscribeState = "idle" | "submitting" | "done";

export default function UnsubscribeConfirm() {
  const token = useSearchParams().get("token") ?? "";
  const hasValidToken = UNSUBSCRIBE_TOKEN_PATTERN.test(token);
  const [state, setState] = useState<UnsubscribeState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleUnsubscribe = async () => {
    setErrorMessage(null);
    setState("submitting");
    try {
      await apiSend("/newsletter/unsubscribe", "POST", { token });
      setState("done");
    } catch (error: unknown) {
      setErrorMessage(toUserMessage(error));
      setState("idle");
    }
  };

  if (!hasValidToken) {
    return (
      <div role="alert" className="flex items-start gap-3 text-sm text-gray-700">
        <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" aria-hidden="true" />
        <p>
          This unsubscribe link is incomplete or invalid. Please use the link from the latest email you received
          from us.
        </p>
      </div>
    );
  }

  if (state === "done") {
    return (
      <div role="status" className="text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" aria-hidden="true" />
        <p className="text-base font-semibold text-[#00285C]">You have been unsubscribed.</p>
        <p className="text-sm text-gray-600">You will no longer receive our newsletter emails.</p>
        <Link href="/" className="inline-block text-sm font-semibold text-[#1877F2] hover:underline">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-center">
      <p className="text-sm text-gray-700">
        Click below to stop receiving the KrikoTrip newsletter. You can subscribe again at any time.
      </p>
      {errorMessage && (
        <p role="alert" className="text-sm text-rose-600">
          {errorMessage}
        </p>
      )}
      <button
        type="button"
        onClick={() => void handleUnsubscribe()}
        disabled={state === "submitting"}
        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#00285C] text-white text-sm font-semibold hover:bg-[#1877F2] disabled:opacity-60 transition-colors cursor-pointer"
      >
        {state === "submitting" && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span>Unsubscribe</span>
      </button>
    </div>
  );
}
