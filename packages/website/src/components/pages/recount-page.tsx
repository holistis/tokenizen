import { useEffect } from "react";

import { CinemaPage } from "@/components/home/cinema";
import { CONTACT_EMAIL } from "@/data/home-copy";
import { useLocale } from "@/i18n/context";

// The recount page: what we offer a team that publishes receipts, signed decisions or test vectors for AI agent payments.
// It says what you get, how it goes and what it is not. There is no price on this page on purpose: we talk about terms when someone asks.

export const PAGE_TITLE = "A recount of your records | tokenizen";
export const PAGE_DESCRIPTION = "We recount a slice of your receipts, decisions or test vectors from your own documentation, with our own code, and hand you the totals, the scripts and what the recount does not show.";
export const ASK = "Which part of showing that your records are right costs you the most time or doubt today?";
export const PAID_LINE = "Commissioned and paid by [name]";
const NOTE_NL = "Deze pagina staat voorlopig alleen in het Engels. Het gaat over een hertelling van de records van een team, met onze eigen code, zonder prijs op deze pagina.";
const SUBJECT = "A recount of our records";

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

function A({ href, children }: { href: string; children: string }) {
  return (
    <a className="underline underline-offset-2 hover:text-primary" href={href} target="_blank" rel="noreferrer noopener">
      {children}
    </a>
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

const GET = [
  "The totals: how many of your records a stranger can recompute from public data, and how many rest on your own word.",
  "Every difference we found, with the line of your documentation it comes from.",
  "The scripts we used, so you or anyone else can run the recount again.",
  "A plain list of what the recount does not show.",
];

const STEPS = [
  "You choose a slice and a date: a day of receipts, a batch of decisions, one release.",
  "We write the recount from your public documentation, and the result says whether we ran your own checker or not.",
  "You see the result before anything goes anywhere.",
  "If you agree, only the totals are published, with the slice and the date next to them and a link to the exact version of our code that we ran.",
];

export function RecountPage() {
  const { locale } = useLocale();
  useMeta(PAGE_TITLE, PAGE_DESCRIPTION);

  return (
    <CinemaPage image="weegschaal" chip="recount" title="A recount of your records" lead="You give us a slice of what your software already produces: receipts, signed decisions, test vectors. We recount it from your own documentation, with our own code, and hand you the totals, the scripts and what the recount does not show.">
      <div className="max-w-3xl">
        {locale === "nl" ? <p className="mb-6 text-sm text-muted-foreground">{NOTE_NL}</p> : null}

        <Section title="Who this is for">
          <p className="mt-3 text-sm leading-relaxed">
            Teams that publish receipts, signed decisions or test vectors for AI agent payments, and that are asked by a partner or a customer to show that the records mean what the documentation says.
          </p>
        </Section>

        <Section title="What you get">
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            {GET.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </Section>

        <Section title="How it goes">
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
            {STEPS.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </Section>

        <Section title="What it is not">
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
            <li>It is an outside check by one party, and that party is us. We do not call it neutral or certified.</li>
            <li>It does not show that your software is safe or correct. It shows what recounts from public data and what does not.</li>
            <li>
              Any paid report starts with the line &ldquo;{PAID_LINE}&rdquo;. There are no paid reports yet.
            </li>
          </ul>
        </Section>

        <Section title="What it looks like">
          <p className="mt-3 text-sm leading-relaxed">
            Our public readings, with what each one does not show, are on the <a className="underline underline-offset-2 hover:text-primary" href="/track-record">track record page</a>. Two examples of the same method: <A href="https://github.com/holistis/w3c-pq-check">a recount of six signed test vectors of a W3C group</A> and <A href="https://github.com/holistis/oxdeai-go-verifier">a verifier written from a specification alone</A>.
          </p>
        </Section>

        <Section title="Start with a question">
          <p className="mt-3 text-sm leading-relaxed">
            We would like to know one thing first: {ASK} Write to{" "}
            <a className="underline underline-offset-2 hover:text-primary" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(SUBJECT)}`}>
              {CONTACT_EMAIL}
            </a>
            . We answer with what we can recount, what we cannot, and what it would take.
          </p>
        </Section>
      </div>
    </CinemaPage>
  );
}
