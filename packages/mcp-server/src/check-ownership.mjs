// The work behind the paid tool, kept apart from server.mjs (which needs a facilitator at start) so it can be tested.
//
// @x402/mcp settles a payment only for a result that is not an error, so a check that did not run (the free route refused it, failed,
// or could not be reached) comes back as an error. A "not verified" answer is a real answer: the check ran.

const TIMEOUT_MS = 30_000;

function failure(message) {
  return { content: [{ type: "text", text: `Error: ${message}. No payment was taken.` }], isError: true };
}

export async function runOwnershipCheck(args, { url, fetchImpl = fetch, timeoutMs = TIMEOUT_MS }) {
  let res;
  let text;
  try {
    res = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(timeoutMs),
    });
    text = await res.text();
  } catch {
    // The reason stays here: it can name the internal address.
    return failure("the ownership check could not be reached");
  }
  // The free route's own error text is what any anonymous caller gets from it, so it is safe to pass on.
  if (!res.ok) return failure(`the ownership check did not run (HTTP ${res.status}): ${text.slice(0, 500)}`);
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return failure("the ownership check gave an unreadable answer");
  }
  return { content: [{ type: "text", text: JSON.stringify(body) }] };
}
