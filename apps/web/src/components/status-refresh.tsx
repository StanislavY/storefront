"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

export function StatusRefresh({
  enabled,
  pollAfterSec,
  maxRefreshes = 5
}: {
  enabled: boolean;
  pollAfterSec?: number | null;
  maxRefreshes?: number;
}) {
  const router = useRouter();
  const refreshCounter = useRef(0);

  useEffect(() => {
    if (!enabled || !pollAfterSec || refreshCounter.current >= maxRefreshes) {
      return;
    }
    const timer = window.setTimeout(() => {
      refreshCounter.current += 1;
      router.refresh();
    }, pollAfterSec * 1000);
    return () => window.clearTimeout(timer);
  }, [enabled, maxRefreshes, pollAfterSec, router]);

  return null;
}
