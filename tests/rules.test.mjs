import { test } from "node:test";
import assert from "node:assert/strict";
import { cookieOwner, tracker } from "../src/trackers.mjs";
import { verdict } from "../src/verdict.mjs";
import { meaning } from "../src/words.mjs";
test("knows a no from a yes in several languages", () => {
  for (const t of ["Reject all", "Weiger", "No, thank you", "No", "Decline All", "Alle ablehnen", "Tout refuser", "Rechazar todas", "Accept only necessary", "Only essential cookies", "Do not accept", "I do not agree", "Continuer sans accepter", "Weiter ohne Zustimmung", "Allow necessary cookies only", "Reject additional cookies", "Nur notwendige Cookies"]) assert.equal(meaning(t), "no", t);
  for (const t of ["Accept", "Accept all cookies", "Consent and continue", "Yes, I accept", "OK", "Got it", "Accepteer", "Alle akzeptieren", "Tout accepter", "Allow all", "I agree"]) assert.equal(meaning(t), "yes", t);
  for (const t of ["Cookie settings", "Manage preferences", "Zelf instellen", "Let me choose"]) assert.equal(meaning(t), "more", t);
  for (const t of ["Subscribe now", "Rifiuta e abbonati", "Reject and subscribe", "Notes", "Norway", "Search", "Add to cart", "", "Okapi facts"]) assert.equal(meaning(t), null, t);
});
const of = (u) => { const t = tracker(u); return t && [t.name, t.sent, t.limited]; };
test("knows a visit from code that was only loaded", () => {
  assert.deepEqual(of("https://region1.google-analytics.com/g/collect?v=2&tid=G-1&gcs=G111"), ["Google Analytics", true, false]);
  assert.deepEqual(of("https://www.googletagmanager.com/gtag/js?id=G-1"), ["Google Analytics", false, false]);
  assert.deepEqual(of("https://connect.facebook.net/en_US/fbevents.js"), ["Meta (Facebook)", false, false]);
  assert.deepEqual(of("https://www.facebook.com/tr/?id=1&ev=PageView"), ["Meta (Facebook)", true, false]);
  assert.deepEqual(of("https://q.clarity.ms/collect"), ["Microsoft Clarity", true, false]);
});
test("reads Google's yes and no for ads and analytics separately", () => {
  assert.equal(tracker("https://www.google-analytics.com/g/collect?tid=G-1&gcs=G100").limited, true);
  assert.equal(tracker("https://www.google-analytics.com/g/collect?tid=G-1&gcs=G101").limited, false);
  assert.equal(tracker("https://googleads.g.doubleclick.net/pagead/viewthroughconversion/1/?gcs=G101").limited, true);
  assert.equal(tracker("https://googleads.g.doubleclick.net/pagead/viewthroughconversion/1/?gcs=G110").limited, false);
});
test("finds analytics that hides behind the website's own address", () => assert.deepEqual(of("https://data.shop.example/g/collect?v=2&tid=G-1"), ["Google Analytics", true, false]));
test("leaves ordinary addresses alone", () => { for (const u of ["https://shop.example/", "https://www.facebook.com/harborpine", "https://www.google.com/maps/embed?pb=1", "https://www.googletagmanager.com/gtm.js?id=GTM-1", "https://fonts.googleapis.com/css2", "https://shop.example/blog/google-analytics.com", "https://www.linkedin.com/company/x", "data:text/plain,x", "nonsense"]) assert.equal(tracker(u), null, u); });
test("knows whose cookie it is", () => { assert.equal(cookieOwner("_ga_ABC"), "Google Analytics"); assert.equal(cookieOwner("_fbp"), "Meta (Facebook)"); assert.equal(cookieOwner("cart"), null); assert.equal(cookieOwner("friend"), null); });
const hit = { name: "Meta (Facebook)", kind: "ads", sent: true, limited: false }, base = { banner: true, reject: "Reject all", before: [], after: [], cookies: [], returned: false };
test("tracking after a no is the worst result, even when it also starts early", () => assert.equal(verdict({ ...base, before: [hit], after: [hit] }).title, "It ignores a no"));
test("no Reject button never counts as a pass", () => { const v = verdict({ ...base, reject: null, after: null }); assert.equal(v.level, "ask"); assert.ok(!v.checks.some((c) => /after a no, nothing/i.test(c.title))); });
