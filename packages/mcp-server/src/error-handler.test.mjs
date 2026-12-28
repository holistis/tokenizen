import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import { errorHandler } from "./error-handler.mjs";

test("a broken or oversized body gets a short JSON answer without a stack trace or file path", async () => {
  const app = express();
  app.use(express.json({ limit: "1kb" }));
  app.post("/mcp", (_req, res) => res.json({ ok: true }));
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    for (const [status, body] of [
      [400, "{not json"],
      [413, JSON.stringify({ x: "y".repeat(5000) })],
    ]) {
      const res = await fetch(`http://127.0.0.1:${server.address().port}/mcp`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
      });
      const text = await res.text();
      assert.equal(res.status, status);
      assert.equal(JSON.parse(text).error.message, "invalid request body");
      assert.doesNotMatch(text, /node_modules|\bat \S+\(|SyntaxError/);
    }
  } finally {
    server.close();
  }
});
