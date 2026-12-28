// Answer errors with a short JSON-RPC error instead of Express's default page.
export function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);
  const status = Number(err?.status);
  if (status >= 400 && status < 500) {
    return res.status(status).json({ jsonrpc: "2.0", error: { code: -32700, message: "invalid request body" }, id: null });
  }
  console.error("MCP-fout:", err);
  res.status(500).json({ jsonrpc: "2.0", error: { code: -32603, message: "internal error" }, id: null });
}
