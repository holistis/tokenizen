import { Stage } from "@/components/home/stage";
import { useEffect } from "react";

import { Hero, ProofTeaser, TalkScene, VerifiedFindsScene, WhatWeDo } from "@/components/home/home-sections";
import { useLocale } from "@/i18n/context";
import { localePath } from "@/lib/locale-paths";

// The sections of the old homepage now live on the tools page. A link from outside to one of them (tokenizen.nl/#hoe-het-werkt) would land on
// the top of the new homepage; this sends it to the same section on the tools page.
const LEGACY_ANCHORS = ["probleem", "waarom-nu", "product", "controle", "hoe-het-werkt", "ontwerpgrenzen", "open-source", "status"];

export function legacyAnchorTarget(hash: string, locale: "en" | "nl"): string | null {
  const id = hash.replace(/^#/, "");
  if (!LEGACY_ANCHORS.includes(id)) return null;
  return `${localePath(locale, "/tools")}#${id}`;
}

// The sections that used to sit on the homepage and now have a page of their own. An old link to one of these anchors lands on the page that holds
// the content now (with the anchor where the new page has one).
const MOVED_ANCHORS: Record<string, string> = {
  betrouwbaarheid: "/proof",
  onbekend: "/proof#onbekend",
  beveiliging: "/security",
  missie: "/about#missie",
  nagaan: "/cra-check",
};

export function movedAnchorTarget(hash: string, locale: "en" | "nl"): string | null {
  const target = MOVED_ANCHORS[hash.replace(/^#/, "")];
  if (!target) return null;
  const [path, anchor] = target.split("#");
  return `${localePath(locale, path)}${anchor ? `#${anchor}` : ""}`;
}

/** The homepage, one screen at a time: what we do, who checked our work and the numbers you can check, the coins of the confirmed findings, and who to talk to. The rest is one click away. */
export function HomePage() {
  const { locale } = useLocale();
  const loc = locale === "nl" ? "nl" : "en";

  useEffect(() => {
    const target = legacyAnchorTarget(window.location.hash, loc) ?? movedAnchorTarget(window.location.hash, loc);
    if (target) window.location.replace(target);
  }, [loc]);

  return (
    <div className="cinema">
      <Hero locale={loc} />
      <div className="container pt-12 md:pt-16">
        <Stage moving name="bord" alt={loc === "nl" ? "Een bord met vier kolommen: gemaakt, nagekeken, getekend, bevestigd. Een kaart wordt afgekeurd, hersteld en komt er dan door." : "A board with four columns: made, checked, signed, verified. One card is rejected, fixed and then gets through."} />
      </div>
      <WhatWeDo locale={loc} />
      <ProofTeaser locale={loc} />
      <VerifiedFindsScene locale={loc} />
      <TalkScene locale={loc} />
    </div>
  );
}
