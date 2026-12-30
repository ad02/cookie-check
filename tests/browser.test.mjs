import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { check, open } from "../src/check.mjs";
import { SITES } from "./sites.mjs";
let browser, server, base;
before(async () => { browser = await open(); server = createServer((q, r) => { const s = SITES[q.url.slice(1)]; r.writeHead(s ? 200 : 404, { "content-type": "text/html; charset=utf-8" }); r.end(s ?? ""); }).listen(0, "127.0.0.1"); await new Promise((ok) => server.once("listening", ok)); base = `http://127.0.0.1:${server.address().port}/`; });
after(async () => { await browser?.close(); server?.closeAllConnections(); server?.close(); });
const stub = (u) => (u.startsWith(base) || u.startsWith("data:") ? null : { status: 204, headers: { "access-control-allow-origin": "*" }, body: "" });
const visit = (name) => check(browser, base + name, { settle: 600, find: 1800, stub });
const EXPECT = {
  good: ["It respects a no", "ok"], early: ["It starts too early", "stop"], deaf: ["It ignores a no", "stop"], anyclick: ["It ignores a no", "stop"], unasked: ["It tracks without asking", "stop"], clean: ["Nothing to report", "ok"],
  noreject: ["Look at this first", "ask", "I found no button to say no"], deeper: ["Look at this first", "ask", "There is a button to say no"], forgetful: ["Look at this first", "ask", "It asks again after a no"], pings: ["Look at this first", "ask", "Google still gets a short signal after a no"],
  scroll: ["It ignores a no", "stop"], slow: ["It respects a no", "ok"], dutch: ["It respects a no", "ok"], polite: ["It respects a no", "ok"], policy: ["Nothing to report", "ok"], lastword: ["Look at this first", "ask", "One more message went out while saying no"],
  refusepay: ["It starts too early", "stop", "I found no button to say no"], away: ["Look at this first", "ask", "One more message went out while saying no"],
  payorok: ["Look at this first", "ask", "I found no button to say no"], odd: ["Look at this first", "ask", "I found no button to say no"], german: ["It respects a no", "ok"], component: ["It respects a no", "ok"], frame: ["It respects a no", "ok"], newsletter: ["It respects a no", "ok"],
};
test("practice websites", { concurrency: 6 }, async (t) => {
  await Promise.all(Object.entries(EXPECT).map(([name, [title, level, mention]]) => t.test(name, async () => {
    const r = await visit(name); assert.deepEqual([r.title, r.level], [title, level], JSON.stringify(r, null, 1));
    if (mention) assert.ok(r.checks.some((c) => c.level === "ask" && c.title === mention), JSON.stringify(r.checks));
  })));
});
test("old tracking cookies are reported after a no", async () => { const r = await visit("early"); assert.deepEqual(r.cookies, ["Google Analytics"]); });
test("a page that refuses the visit isn't called clean", async () => { await assert.rejects(visit("missing"), /answered with 404/); });
test("an address that doesn't exist gives a clear message", async () => { await assert.rejects(check(browser, "http://127.0.0.1:9/", { settle: 100 }), /couldn't open/); });
