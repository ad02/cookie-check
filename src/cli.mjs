#!/usr/bin/env node
import { parseArgs } from "node:util";
import { check, open } from "./check.mjs";
const { values: o, positionals: sites } = parseArgs({ allowPositionals: true, options: { json: { type: "boolean", default: false }, shot: { type: "string" }, wait: { type: "string", default: "5" } } }), wait = Number(o.wait);
if (!sites.length || !(wait > 0 && wait <= 60)) { console.log("cookie-check <website> [more websites] [--json] [--shot picture.png] [--wait seconds]\n\nStops with code 1 if a website tracks visitors who didn't agree, and 2 if it couldn't be checked."); process.exit(2); }
const MARK = { stop: "STOP", ask: "ASK ", ok: "ok  " }, browser = await open(), all = []; let code = 0;
for (const site of sites) {
  try {
    const r = await check(browser, site, { settle: wait * 1000, shot: sites.length === 1 ? o.shot : undefined }); all.push(r); if (r.level === "stop") code = Math.max(code, 1);
    if (!o.json) console.log(`\n${r.url}\n${r.title}\n\n${r.checks.map((c) => `${MARK[c.level]} ${c.title}${c.detail ? "\n     " + c.detail : ""}`).join("\n")}`);
  } catch (e) { code = 2; all.push({ url: site, error: e.message }); if (!o.json) console.log(`\n${site}\nNot checked. ${e.message}`); }
}
if (o.json) console.log(JSON.stringify(all, null, 1));
await browser.close(); process.exit(code);
