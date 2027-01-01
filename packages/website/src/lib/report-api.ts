// report-api.ts: the three calls of "mail me this report" (self-check-server, report-mail.ts). The address goes in a POST body only.

const API_BASE: string =
  (import.meta.env.VITE_CHECK_API_URL as string | undefined) ??
  (import.meta.env.PROD ? "https://api.tokenizen.nl" : "http://localhost:8787");

export type ReportAnswer = { ok: true; repo?: string } | { ok: false; error: string };

async function post(path: string, body: unknown): Promise<ReportAnswer> {
  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    const json = (await response.json()) as { ok?: unknown; error?: unknown; repo?: unknown };
    if (response.ok && json.ok === true) return { ok: true, ...(typeof json.repo === "string" ? { repo: json.repo } : {}) };
    return { ok: false, error: typeof json.error === "string" ? json.error : "other" };
  } catch {
    return { ok: false, error: "other" };
  }
}

/** False on any doubt: the form is only shown when the server says it can send mail. */
export async function mailStatus(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/api/report/status`, { signal: AbortSignal.timeout(8_000) });
    return response.ok && ((await response.json()) as { mail?: unknown }).mail === true;
  } catch {
    return false;
  }
}

export const requestReport = (repo: string, email: string, lang: "en" | "nl") => post("/api/report/request", { repo, email, lang });
export const confirmReport = (token: string) => post("/api/report/confirm", { token });
