"use client";

import { useEffect } from "react";
import { CONSENT_EVENT } from "@/components/CookieConsent";
import { captureAttribution, persistAttribution } from "@/lib/ad-attribution";

export default function AdAttributionTracker() {
  useEffect(() => {
    captureAttribution(window.location.search);
    window.addEventListener(CONSENT_EVENT, persistAttribution);
    return () => window.removeEventListener(CONSENT_EVENT, persistAttribution);
  }, []);
  return null;
}
