import { useEffect } from "react";

import { CinemaPage } from "@/components/home/cinema";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import record from "@/data/track-record.json";
import { useLocale } from "@/i18n/context";

// The track record page. Every row is backed by public places listed next to it, and scripts/track-record-check.mjs re-reads each of them from GitHub.
// The words of the rows are in data/track-record.json. The page is English only for now; a Dutch reader gets a short Dutch note above the English text.

export const PAGE_TITLE = "Track record | tokenizen";
export const PAGE_DESCRIPTION = "What we checked, what the makers said about it in public, where we were wrong, and the rule we work under. Every row links to something you can open and recount.";
export const PAID_LINE = "Commissioned and paid by [name]";
const NOTE_NL = "Deze pagina staat voorlopig alleen in het Engels. Elke regel verwijst naar openbare bronnen die je zelf kunt openen.";
const MERGED_SEARCH = "https://github.com/search?q=author%3Aholistis%20type%3Apr%20is%3Amerged%20-user%3Aholistis&type=pullrequests";

function useMeta(title: string, description: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title;
    const tag = document.head.querySelector('meta[name="description"]');
    const prev = tag?.getAttribute("content") ?? null;
    tag?.setAttribute("content", description);
    return () => {
      document.title = prevTitle;
      if (prev !== null) tag?.setAttribute("content", prev);
    };
  }, [title, description]);
}

interface Quote {
  by: string;
  on: string;
  text: string;
  href: string;
}

function A({ href, children }: { href: string; children: string }) {
  return (
    <a className="underline underline-offset-2 hover:text-primary" href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
  );
}

function QuoteLine({ q }: { q: Quote }) {
  return (
    <blockquote className="mt-3 border-l-2 border-border pl-3 text-sm leading-relaxed">
      <p>
        &ldquo;{q.text}&rdquo;
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {q.by}
        {q.on ? `, ${q.on}` : ""}, <A href={q.href}>the source</A>
      </p>
    </blockquote>
  );
}

function Links({ links }: { links: { label: string; href: string }[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {links.map((l) => (
        <li key={l.href}>
          <A href={l.href}>{l.label}</A>
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-semibold leading-snug">{title}</h2>
      {children}
    </section>
  );
}

export function TrackRecordPage() {
  const { locale } = useLocale();
  useMeta(PAGE_TITLE, PAGE_DESCRIPTION);

  return (
    <CinemaPage image="weegschaal" chip="public" title="Track record" lead="What we checked, what the makers said about it in public, where we were wrong, and the rule we work under. Every row links to something you can open and recount.">
      <div className="max-w-3xl">
        {locale === "nl" ? <p className="mb-6 text-sm text-muted-foreground">{NOTE_NL}</p> : null}
        <p className="font-mono text-xs text-muted-foreground">Last updated {record.updated}.</p>

        <Section title="How we work">
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>A reading recomputes or reads a published claim from public files, with our own code, and says next to the result what kind of work it was, what we ran and what it does not show.</li>
            <li>We call our own checks outside checks by one party. We do not call them independent, neutral or certified.</li>
            <li>We correct our mistakes in public, with the date, and list them below.</li>
            <li>
              Any paid report will start with the line &ldquo;{PAID_LINE}&rdquo;. There are no paid reports yet.
            </li>
          </ul>
        </Section>

        <Section title="Readings">
          <ul className="mt-4 space-y-5">
            {record.readings.map((r) => (
              <li key={r.id} className="rounded-lg border border-border bg-card p-5">
                <p className="font-mono text-xs text-muted-foreground">{r.date}</p>
                <h3 className="mt-1 font-display text-lg font-semibold leading-snug">{r.subject}</h3>
                <p className="mt-2 text-sm leading-relaxed">
                  <span className="font-medium">Kind of work.</span> {r.kind}
                </p>
                <p className="mt-3 text-sm leading-relaxed">
                  <span className="font-medium">What we did.</span> {r.did}
                </p>
                <p className="mt-2 text-sm leading-relaxed">
                  <span className="font-medium">Result.</span> {r.result}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  <span className="font-medium text-foreground">What it does not show.</span> {r.notShown}
                </p>
                {r.quotes.map((q) => (
                  <QuoteLine key={q.href} q={q} />
                ))}
                <Links links={r.links} />
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Fixes the makers made after our reports">
          <ul className="mt-4 space-y-5">
            {record.others.map((o) => (
              <li key={o.id} className="rounded-lg border border-border bg-card p-5">
                <p className="font-mono text-xs text-muted-foreground">{o.date}</p>
                <p className="mt-2 text-sm leading-relaxed">{o.text}</p>
                <QuoteLine q={o.quote} />
                <Links links={o.links} />
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed">
            Pull requests of ours that were merged in other people&apos;s projects: <A href={MERGED_SEARCH}>the search anyone can run</A>.
          </p>
        </Section>

        <Section title="Where we were wrong">
          <ul className="mt-4 space-y-5">
            {record.mistakes.map((m) => (
              <li key={m.id} className="rounded-lg border border-border bg-card p-5">
                <p className="font-mono text-xs text-muted-foreground">{m.date}</p>
                <p className="mt-2 text-sm leading-relaxed">{m.text}</p>
                <Links links={m.links} />
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Limits of this page">
          <Card className="mt-4">
            <CardDescription>What you should keep in mind when you read the rows above.</CardDescription>
            <CardContent>
              <ul className="list-disc space-y-2 pl-5">
                <li>These are our own checks. No outside security review of our code has been done; see SECURITY.md in the repository.</li>
                <li>Work that is under an agreement, or whose maker has not answered yet, is not listed. That statement, and the statement that there are no paid reports yet, are ours; no outside source backs them.</li>
                <li>A row stays on this page when it stops being flattering. The script that re-reads every source is in the repository: scripts/track-record-check.mjs.</li>
              </ul>
            </CardContent>
          </Card>
        </Section>
      </div>
    </CinemaPage>
  );
}
