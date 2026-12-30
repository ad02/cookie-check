// Runs inside the page. Finds the cookie question and its Reject button, also inside web components.
// It never picks a Yes button, and it ignores a "Decline" that isn't about cookies.
export function findBanner(words) {
  const KNOWN = ["#onetrust-reject-all-handler", "#CybotCookiebotDialogBodyButtonDecline", "[data-testid=uc-deny-all-button]", ".cky-btn-reject", ".cmplz-deny", "#didomi-notice-disagree-button", ".osano-cm-denyAll", "#truste-consent-required", ".iubenda-cs-reject-btn", ".cc-deny", "[data-tid=banner-decline]", ".fc-cta-do-not-consent", "#axeptio_btn_dismiss", ".klaro .cn-decline", "[data-cookiefirst-action=reject]", ".moove-gdpr-infobar-reject-btn"];
  const [NO, YES, MORE, ABOUT, PAY] = ["NO", "YES", "MORE", "ABOUT", "PAY"].map((k) => new RegExp(words[k], "i"));
  const meaning = (t) => (!t || t.length > 48 || PAY.test(t) ? null : NO.test(t) ? "no" : MORE.test(t) ? "more" : YES.test(t) ? "yes" : null);
  const all = (root) => [...root.querySelectorAll("*")].flatMap((e) => (e.shadowRoot ? [e, ...all(e.shadowRoot)] : [e]));
  const up = (e) => e.parentElement ?? (e.getRootNode() instanceof ShadowRoot ? e.getRootNode().host : null);
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 4 && r.height > 4 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.1 && r.bottom > 0 && r.top < innerHeight; };
  const label = (e) => (e.innerText || e.value || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
  const read = (e) => (e.shadowRoot ? [...e.shadowRoot.children].map((c) => c.innerText || "").join(" ") : "") + " " + (e.innerText || "");
  // The box around the button must talk about cookies, and be a box rather than the whole page.
  const box = (e) => {
    for (let x = up(e), n = 0; x && n < 12 && x !== document.body && x !== document.documentElement; x = up(x), n++) { const t = read(x); if (t.length > 6000) return null; if (ABOUT.test(t) && t.trim().length > 25) return x; }
    return window !== top && document.body.innerText.length < 9000 && ABOUT.test(document.body.innerText) ? document.body : null;
  };
  // Does it lie on top of the page, like a question does, and not in the text or the footer?
  const floats = (e) => { if (window !== top) return true; for (let x = e; x; x = up(x)) if (getComputedStyle(x).position === "fixed" || x.matches("dialog,[role=dialog],[role=alertdialog],[aria-modal=true]")) return true; return false; };
  const every = all(document), press = every.filter((e) => (e.matches("button,a,[role=button],input[type=button],input[type=submit]") || e.tagName.endsWith("-BUTTON")) && shown(e)).map((e) => ({ e, text: label(e) })).map((b) => ({ ...b, says: meaning(b.text) }));
  const known = every.find((e) => KNOWN.some((k) => e.matches(k)) && shown(e) && !PAY.test(label(e))), first = (says) => press.find((b) => b.says === says && box(b.e))?.e, no = known ?? first("no"), yes = first("yes"), more = first("more");
  // Buttons I can't read, on a box about cookies. Saying "no question" here would be a wrong all-clear.
  const unclear = !no && !yes && press.some((b) => { const x = b.e.matches("button,[role=button]") && box(b.e); return x && floats(x) && /cookie|consent/i.test(read(x)); });
  window.__cookieCheck = { no, more: yes || unclear ? more : undefined };
  return { banner: !!(no || yes || unclear), reject: no ? label(no) || "Reject" : null, more: !!((yes || unclear) && more) };
}
