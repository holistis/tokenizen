// @x402/mcp only settles a payment when the tool result is not an error. These tests run the real payment wrapper against a
// counting stand-in for the facilitator, so "the customer is charged only for a check that ran" is measured, not assumed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createPaymentWrapper, x402ResourceServer } from "@x402/mcp";
import { ExactEvmScheme } from "@x402/evm/exact/server";
import { runOwnershipCheck } from "./check-ownership.mjs";

const NETWORK = "eip155:8453";
const URL_OF_FREE_CHECK = "http://127.0.0.1:8787/api/verify-ownership";

async function paidTool(fetchImpl, options = {}) {
  let settled = 0;
  const resourceServer = new x402ResourceServer({
    getSupported: async () => ({ kinds: [{ x402Version: 2, scheme: "exact", network: NETWORK }], extensions: [], signers: {} }),
    verify: async () => ({ isValid: true, payer: "0x000000000000000000000000000000000000bEEF" }),
    settle: async () => {
      settled += 1;
      return { success: true, transaction: "0xabc", network: NETWORK };
    },
  });
  resourceServer.register(NETWORK, new ExactEvmScheme());
  await resourceServer.initialize();
  const accepts = await resourceServer.buildPaymentRequirements({
    scheme: "exact",
    network: NETWORK,
    payTo: "0x000000000000000000000000000000000000dEaD",
    price: "$0.001",
  });
  const tool = createPaymentWrapper(resourceServer, { accepts })((args) =>
    runOwnershipCheck(args, { url: URL_OF_FREE_CHECK, fetchImpl, ...options }),
  );
  const payment = { x402Version: 2, accepted: accepts[0], payload: { signature: "0x00", authorization: {} } };
  return {
    call: () => tool({ endpoint: "https://example.com" }, { _meta: { "x402/payment": payment } }),
    settled: () => settled,
  };
}

const answer = (status, body) => async () => new Response(body, { status });

test("a check that ran is charged, also when the answer is 'not verified'", { timeout: 10_000 }, async () => {
  for (const verified of [true, false]) {
    const tool = await paidTool(answer(200, JSON.stringify({ verified })));
    const result = await tool.call();
    assert.notEqual(result.isError, true);
    assert.equal(tool.settled(), 1);
    assert.match(result.content[0].text, new RegExp(`"verified":${verified}`));
  }
});

for (const [name, status, body] of [
  ["the free route's rate limit", 429, JSON.stringify({ error: "rate limit exceeded" })],
  ["invalid input", 400, JSON.stringify({ error: "invalid endpoint" })],
  ["a server error with an HTML page", 500, "<html>Internal Server Error</html>"],
  ["an answer that is not JSON", 200, "not json"],
]) {
  test(`no charge for ${name}`, { timeout: 10_000 }, async () => {
    const tool = await paidTool(answer(status, body));
    const result = await tool.call();
    assert.equal(tool.settled(), 0);
    assert.equal(result.isError, true);
  });
}

test("no charge when the free check cannot be reached, and the internal address stays private", { timeout: 10_000 }, async () => {
  const tool = await paidTool(async () => {
    throw new TypeError(`fetch failed: connect ECONNREFUSED ${URL_OF_FREE_CHECK}`);
  });
  const result = await tool.call();
  assert.equal(result.isError, true);
  assert.equal(tool.settled(), 0);
  assert.doesNotMatch(result.content[0].text, /127\.0\.0\.1|ECONNREFUSED/);
});

test("no charge when the free check never answers", { timeout: 10_000 }, async (t) => {
  // A real request holds a socket open; this stand-in holds nothing, and the abort timer alone does not keep Node 20 running.
  const socket = setInterval(() => {}, 1000);
  t.after(() => clearInterval(socket));
  const tool = await paidTool(
    (_url, init) =>
      new Promise((_resolve, reject) => {
        init.signal?.addEventListener("abort", () => reject(init.signal.reason));
      }),
    { timeoutMs: 300 },
  );
  const result = await tool.call();
  assert.equal(result.isError, true);
  assert.equal(tool.settled(), 0);
});
