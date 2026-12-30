// Turns what the browser saw into sentences. No browser in here, so it can also run on a web page.
// seen: { banner, reject, extra, before: [], leaving: [], after: [] or null, cookies: [names of owners], returned }
const names = (list) => { const n = [...new Set(list.map((x) => x.name))]; return n.length < 2 ? n.join("") : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`; };

function traffic(list, when) {
  const full = list.filter((x) => x.sent && !x.limited), pings = list.filter((x) => x.limited), code = list.filter((x) => !x.sent);
  if (full.length) return { level: "stop", who: names(full) };
  if (pings.length) return { level: "ask", title: `Google still gets a short signal ${when}`, detail: `${names(pings)} received a message that says "this visitor said no". It's Google's consent mode, and some privacy rules may not allow it. Decide if you want it.` };
  if (code.length) return { level: "ask", title: `Tracker code is loaded ${when}`, detail: `${names(code)} sent nothing about the visit that I could see. But their server was contacted, so it knows the visitor's internet address.` };
  return { level: "ok" };
}

export function verdict(seen) {
  const checks = [], add = (level, title, detail = "") => checks.push({ level, title, detail }), b = traffic(seen.before, "before the visitor answers"), tracks = seen.before.length > 0;
  if (!seen.banner) {
    if (b.level === "stop") add("stop", "It tracks visitors without asking", `${b.who} received data, and I found no cookie question. Some websites ask only visitors from certain countries, so check from there too.`);
    else if (tracks) add(b.level, b.title, b.detail + " I found no cookie question."); else add("ok", "No known trackers, and no cookie question", "If your own browser does show a question, this tool missed it. Take a picture with --shot.");
  } else {
    if (b.level === "stop") add("stop", "Tracking starts before the visitor answers", `${b.who} received data while the question was still open.`);
    else add(b.level, b.title ?? "Nothing is sent before the visitor answers", b.detail);
    if (!seen.reject) add("ask", "I found no button to say no", "The question has no clear Reject on its first screen, so I couldn't test what happens after a no.");
    else {
      add("ok", "There is a button to say no", seen.extra ? "But it takes an extra step. Saying yes is easier." : `It says "${seen.reject}".`); if (seen.extra) checks.at(-1).level = "ask";
      const a = traffic(seen.after ?? [], "after a no");
      if (a.level === "stop") add("stop", "Saying no doesn't stop the tracking", `${a.who} received data after the visitor said no.`); else add(a.level, a.title ?? "After a no, nothing is sent", a.detail);
      const last = traffic(seen.leaving ?? [], "");
      if (last.level === "stop" && a.level !== "stop") add("ask", "One more message went out while saying no", `${last.who} received data just after the click. On the next page it was quiet.`);
      if (seen.cookies.length) add(a.level === "stop" ? "stop" : "ask", "Tracking cookies are still in the browser", `They belong to ${names(seen.cookies.map((name) => ({ name })))}. After a no they should be deleted.`);
      if (seen.returned) add("ask", "It asks again after a no", "The answer isn't remembered, so visitors see the question on every page.");
    }
  }
  const stop = checks.filter((c) => c.level === "stop"), has = (t) => stop.some((c) => c.title.startsWith(t));
  const title = has("Saying no") ? "It ignores a no" : has("Tracking starts") ? "It starts too early" : stop.length ? "It tracks without asking" : checks.some((c) => c.level === "ask") ? "Look at this first" : !seen.banner ? "Nothing to report" : "It respects a no";
  return { title, level: stop.length ? "stop" : checks.some((c) => c.level === "ask") ? "ask" : "ok", checks };
}
