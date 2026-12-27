// http-server.test.ts — the hosted server takes one JSON-RPC message per request.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import type { Server } from "node:http";
import { once } from "node:events";
import { createApp } from "./http-server.js";

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("expected a real port");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

function postMcp(body: unknown): Promise<Response> {
  return fetch(`${baseUrl}/mcp`, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify(body),
  });
}

const call = (id: number) => ({
  jsonrpc: "2.0",
  id,
  method: "tools/call",
  params: { name: "check_x402_conformance", arguments: { resourceUrl: "http://127.0.0.1:9/" } },
});

describe("x402-lint http server", () => {
  it("answers a single call", async () => {
    const res = await postMcp(call(1));
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("testedUrl");
  });

  it("refuses a JSON-RPC batch", async () => {
    const res = await postMcp([call(2), call(3)]);
    expect(res.status).toBe(400);
    expect(await res.text()).toContain("Batch requests are not supported");
  });
});
