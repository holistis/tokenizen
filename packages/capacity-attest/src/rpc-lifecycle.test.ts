// rpc-lifecycle.test.ts — a provider made for one question is destroyed once it is answered. These tests count what an endpoint is still
// asked AFTER the answer went out. The endpoint is a real local server, since a fake contract would not show this. The endpoints pass
// the chain check first and fail after it.
import { describe, it, expect, afterEach } from "vitest";
import { createServer, type Server } from "node:http";
import { once } from "node:events";
import { resolveAgentIdentity } from "./erc8004.js";
import { resolveAuthorizerFromTransaction } from "./eip3009-authorizer-from-tx.js";
import { rpcAttestationReader } from "./eas.js";

const CHAIN_8453 = "0x2105";
const REGISTRY = "eip155:8453:0x8004A169FB4a3325136EB29fA0ceB6D2e539a432";

let server: Server | undefined;

afterEach(async () => {
  server?.closeAllConnections();
  await new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve()));
  server = undefined;
});

/** A JSON-RPC endpoint that answers eth_chainId for the first `healthy` requests and 500 after that. */
async function fakeRpc(healthy: number): Promise<{ url: string; asked: () => number }> {
  let asked = 0;
  server = createServer((req, res) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      asked += 1;
      if (asked > healthy) {
        res.writeHead(500, { "content-type": "text/plain" }).end("no");
        return;
      }
      const body = JSON.parse(raw) as { id: number; method: string } | Array<{ id: number; method: string }>;
      const answer = (q: { id: number }) => ({ jsonrpc: "2.0", id: q.id, result: CHAIN_8453 });
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(Array.isArray(body) ? body.map(answer) : answer(body)));
    });
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("expected a port");
  return { url: `http://127.0.0.1:${address.port}`, asked: () => asked };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** True when nothing more arrives in 2.5 seconds. */
async function goneQuiet(asked: () => number): Promise<boolean> {
  await sleep(200);
  const before = asked();
  await sleep(2_500);
  return asked() === before;
}

describe("a provider on a caller's rpcUrl does not outlive the question", () => {
  it("resolveAgentIdentity, endpoint that passes the chain check and then stops answering", async () => {
    const rpc = await fakeRpc(1);
    const result = await resolveAgentIdentity({ agentRegistryRef: REGISTRY, agentId: "1", rpcUrl: rpc.url });
    expect(result.ok).toBe(false);
    expect(await goneQuiet(rpc.asked)).toBe(true);
  });

  it("resolveAuthorizerFromTransaction, endpoint that passes the chain check and then stops answering", async () => {
    const rpc = await fakeRpc(1);
    const result = await resolveAuthorizerFromTransaction(`0x${"ab".repeat(32)}`, {
      rpcUrl: rpc.url,
      expectedChainId: 8453,
      expectedAsset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      timeoutMs: 1_000,
    });
    expect(result.outcome).toBe("NOT_MEASURED");
    expect(await goneQuiet(rpc.asked)).toBe(true);
  });

  it("rpcAttestationReader, once its owner destroys it", async () => {
    const rpc = await fakeRpc(0);
    const reader = rpcAttestationReader(rpc.url);
    const read = reader.uidsForSeller("0x1111111111111111111111111111111111111111").catch(() => "gave up");
    await Promise.race([read, sleep(1_000)]);
    reader.destroy();
    expect(await goneQuiet(rpc.asked)).toBe(true);
  });
});
