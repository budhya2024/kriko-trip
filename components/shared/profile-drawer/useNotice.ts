"use client";

import { useCallback, useState } from "react";
import type { NoticeTone } from "./DrawerNotice";

export interface Notice {
  tone: NoticeTone;
  message: string;
}

export function useNotice() {
  const [notice, setNotice] = useState<Notice | null>(null);

  const showNotice = useCallback((next: Notice, hideAfterMs?: number) => {
    setNotice(next);
    if (hideAfterMs !== undefined) {
      window.setTimeout(() => setNotice((current) => (current === next ? null : current)), hideAfterMs);
    }
  }, []);

  const clearNotice = useCallback(() => setNotice(null), []);

  return { notice, showNotice, clearNotice };
}
