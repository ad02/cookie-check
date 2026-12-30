import puppeteer from "puppeteer";
import { findBanner } from "./banner.mjs";
import { cookieOwner, tracker } from "./trackers.mjs";
import { verdict } from "./verdict.mjs";
import { WORDS } from "./words.mjs";
const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
export const open = () => puppeteer.launch({ headless: true, ...(process.env.CHROME_PATH && { executablePath: process.env.CHROME_PATH }) });

// Looks in the page and its frames, for as long as `ms`, because many questions appear late.
async function look(page, ms) {
  const end = Date.now() + ms; let best = null;
  do {
    for (const frame of page.frames()) { const r = await frame.evaluate(findBanner, WORDS).catch(() => null); if (r?.reject) return { ...r, frame }; if (r?.banner) best = { ...r, frame }; }
    await sleep(250);
  } while (Date.now() < end);
  return best;
}
// A real mouse click, because some scripts ignore an artificial one.
async function press(frame, which) { const e = (await frame.evaluateHandle((w) => window.__cookieCheck?.[w], which)).asElement(); if (!e) throw new Error("The button disappeared before I could press it."); await e.click(); }
// Many websites wait for the first movement before they load anything.
async function move(page) { await page.mouse.move(200, 200); await page.mouse.move(320, 260); await page.mouse.wheel({ deltaY: 500 }); await sleep(150); await page.mouse.wheel({ deltaY: -500 }); }

export async function check(browser, address, { settle = 5000, find = 6000, shot, stub } = {}) {
  const url = new URL(/^https?:\/\//i.test(address) ? address : `https://${address}`), room = await browser.createBrowserContext();
  try {
    const page = await room.newPage(), seen = { url: url.href, banner: false, reject: null, extra: false, before: [], leaving: [], after: null, cookies: [], returned: false }; let now = seen.before;
    await page.setViewport({ width: 1366, height: 850 });
    if (stub) { await page.setRequestInterception(true); page.on("request", (r) => { const a = stub(r.url()); (a ? r.respond(a) : r.continue()).catch(() => {}); }); }
    page.on("request", (r) => { const t = tracker(r.url()); if (t) now.push(t); });
    const arrive = async (go) => { const r = await go({ waitUntil: "load", timeout: 30_000 }).catch((e) => { if (e.name === "TimeoutError") return null; throw new Error(`I couldn't open ${url.host}. ${e.message.split("\n")[0]}`); }); if (r && r.status() >= 400) throw new Error(`${url.host} answered with ${r.status()}. It may not let automatic visitors in.`); await move(page); await sleep(settle); };
    await arrive((o) => page.goto(url.href, o));
    let q = await look(page, find); seen.banner = !!q; if (shot) await page.screenshot({ path: shot });
    if (q && !q.reject && q.more) { await press(q.frame, "more").catch(() => {}); const deep = await look(page, Math.min(find, 3000)); if (deep?.reject) { q = deep; seen.extra = true; } }
    if (q?.reject) {
      seen.reject = q.reject; now = seen.leaving; await press(q.frame, "no"); await sleep(Math.min(settle, 2000));
      now = seen.after = []; await arrive((o) => page.goto(url.href, o)); // the same page again, wherever the click led
      seen.returned = !!(await look(page, Math.min(find, 1500)));
      seen.cookies = [...new Set((await room.cookies()).map((c) => cookieOwner(c.name)).filter(Boolean))];
    }
    return { ...seen, ...verdict(seen) };
  } finally { await room.close().catch(() => {}); }
}
