import { useEffect, useEffectEvent } from "react";

const POLLING_INTERVAL_MS = 10_000;

interface PollingOptions {
  enabled: boolean;
  intervalMs?: number;
}

const isDocumentVisible = (): boolean => document.visibilityState === "visible";

export function usePolling(onPoll: () => void, { enabled, intervalMs = POLLING_INTERVAL_MS }: PollingOptions) {
  const poll = useEffectEvent(onPoll);

  useEffect(() => {
    if (!enabled) return;

    let timerId: number | null = null;

    const stopTimer = () => {
      if (timerId === null) return;
      window.clearInterval(timerId);
      timerId = null;
    };

    const startTimer = () => {
      stopTimer();
      timerId = window.setInterval(() => poll(), intervalMs);
    };

    const handleVisibilityChange = () => {
      if (!isDocumentVisible()) {
        stopTimer();
        return;
      }
      poll();
      startTimer();
    };

    if (isDocumentVisible()) startTimer();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopTimer();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled, intervalMs]);
}
