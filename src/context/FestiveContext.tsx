import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getFestivePreference, setFestivePreference } from "../utils/festive";

interface FestiveContextValue {
  enabled: boolean;
  reducedMotion: boolean;
  toggle: () => void;
}

const FestiveContext = createContext<FestiveContextValue>({
  enabled: true,
  reducedMotion: false,
  toggle: () => {},
});

export function FestiveProvider({ children }: { children: React.ReactNode }) {
  const [enabled, setEnabled] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    return getFestivePreference(window.localStorage);
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      if (typeof window !== "undefined") {
        setFestivePreference(window.localStorage, next);
      }
      return next;
    });
  }, []);

  return (
    <FestiveContext.Provider value={{ enabled, reducedMotion, toggle }}>
      {children}
    </FestiveContext.Provider>
  );
}

export function useFestive() {
  return useContext(FestiveContext);
}
