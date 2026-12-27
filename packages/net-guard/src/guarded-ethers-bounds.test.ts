// guarded-ethers-bounds.test.ts — size and total time limits on RPC answers. guardedFetch is replaced, because what is under test is
// what happens to the body it hands back.
import { describe, it, expect, vi } from "vitest";
import { guardedFetch } from "./guarded-fetch.js";
import { guardedEthersFetchRequest } from "./guarded-ethers.js";

vi.mock("./guarded-fetch.js", () => ({ guardedFetch: vi.fn() }));

const MEGABYTE = 1024 * 1024;

describe("guardedEthersFetchRequest bounds what it reads", () => {
  it("refuses a body over 10 MB and stops reading it", async () => {
    let sent = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        if (sent >= 64) return controller.close();
        sent += 1;
        controller.enqueue(new Uint8Array(MEGABYTE));
      },
    });
    vi.mocked(guardedFetch).mockResolvedValueOnce(new Response(body, { status: 200 }));
    await expect(guardedEthersFetchRequest("https://rpc.example/").send()).rejects.toThrow(/larger than/);
    expect(sent).toBeLessThan(20);
  });

  it("still passes an ordinary answer through unchanged", async () => {
    vi.mocked(guardedFetch).mockResolvedValueOnce(new Response('{"jsonrpc":"2.0","id":1,"result":"0x1"}', { status: 200 }));
    const response = await guardedEthersFetchRequest("https://rpc.example/").send();
    expect(response.bodyText).toBe('{"jsonrpc":"2.0","id":1,"result":"0x1"}');
  });

  it("gives up on an answer that never finishes", async () => {
    vi.mocked(guardedFetch).mockImplementationOnce(async (_url, init) => {
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          init?.signal?.addEventListener("abort", () => controller.error(init.signal?.reason));
        },
      });
      return new Response(body, { status: 200 });
    });
    await expect(guardedEthersFetchRequest("https://rpc.example/", { timeoutMs: 300 }).send()).rejects.toBeTruthy();
  });
});
