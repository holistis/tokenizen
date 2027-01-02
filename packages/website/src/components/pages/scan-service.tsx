// Shown on the pages that sell the deep scan while it cannot be ordered.
import { useEffect, useState } from "react";
import { AlertCircle } from "lucide-react";

import { isServiceUp } from "@/lib/deep-scan-api";

/**
 * The scan server is gone since late 2026 and putting it back costs money every month, so ordering is paused. The pages say so from the
 * first paint, also in the static text that readers without JavaScript get. Set to false once scan.tokenizen.nl answers again: the probe
 * below then guards against a later outage.
 */
export const DEEP_SCAN_PAUSED: boolean = true;

export const SCAN_DOWN = {
  en: "The paid deep scan is temporarily unavailable, so you cannot order it now. The free checks keep working. Did you already pay and miss your report? Mail info@tokenizen.nl.",
  nl: "De betaalde diepe scan is tijdelijk niet beschikbaar, dus bestellen kan nu niet. De gratis checks werken gewoon. Had je al betaald en mis je je rapport? Mail info@tokenizen.nl.",
} as const;

export const SCAN_DOWN_SHORT = { en: "Deep scan temporarily unavailable", nl: "Diepe scan tijdelijk niet beschikbaar" } as const;

/** True while ordering is paused, or once the service has failed to answer. While unknown, the page looks as usual. */
export function useScanServiceDown(): boolean {
  const [down, setDown] = useState(DEEP_SCAN_PAUSED);
  useEffect(() => {
    if (DEEP_SCAN_PAUSED) return;
    let alive = true;
    void isServiceUp().then((up) => {
      if (alive) setDown(!up);
    });
    return () => {
      alive = false;
    };
  }, []);
  return down;
}

export function ScanDownNotice({ locale }: { locale: "en" | "nl" }) {
  return (
    <p role="status" className="flex items-start gap-2 rounded-md border border-amber-400/50 bg-amber-400/10 p-4 text-sm">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {SCAN_DOWN[locale]}
    </p>
  );
}
