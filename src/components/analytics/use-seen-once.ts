"use client";

import { useEffect, useRef } from "react";

/**
 * Calls `onSeen` the first time half of the element is on screen. `active`
 * says the element is rendered; observing starts when it turns true.
 */
export function useSeenOnce<T extends Element>(
  onSeen: () => void,
  active: boolean,
) {
  const ref = useRef<T>(null);
  const latest = useRef(onSeen);
  const seen = useRef(false);
  useEffect(() => {
    latest.current = onSeen;
  });
  useEffect(() => {
    const node = ref.current;
    if (!active || !node || seen.current) return;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (seen.current || !entries.some((entry) => entry.isIntersecting))
          return;
        seen.current = true;
        observer.disconnect();
        latest.current();
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [active]);
  return ref;
}
