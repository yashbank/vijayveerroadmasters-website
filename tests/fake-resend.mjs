// Stands in for Resend during tests. Nothing leaves this computer.
import { appendFileSync, mkdirSync } from "node:fs";

mkdirSync("test-results", { recursive: true });
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : (input.url ?? String(input));
  if (!url.startsWith("https://api.resend.com/")) return realFetch(input, init);
  const body = JSON.parse(init.body);
  if (body.reply_to.startsWith("broken@")) return new Response("{}", { status: 500 });
  appendFileSync("test-results/outbox.jsonl", JSON.stringify({ key: init.headers["Idempotency-Key"], ...body }) + "\n");
  return Response.json({ id: "test" });
};
