// Practice websites. Each one has a different, common mistake. Trackers are never really contacted.
const GA = "https://www.google-analytics.com/g/collect?v=2&tid=G-TEST1", META = "https://www.facebook.com/tr?id=1&ev=PageView";
const page = (body, script = "") => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Practice</title><body style="height:3000px"><h1>Harbor & Pine</h1><p>${"Handmade mugs. ".repeat(260)}</p>${body}<script>
const send=(u)=>fetch(u,{mode:"no-cors"}).catch(()=>{}), track=()=>{document.cookie="_ga=GA1.1.1; path=/";send("${GA}");send("${META}")}, said=localStorage.getItem("choice"), save=(v)=>{localStorage.setItem("choice",v);document.getElementById("q")?.remove()};
${script}</script></body></html>`;
const box = (yes, no, extra = "") => `<div id="q" style="position:fixed;bottom:0;left:0;right:0;background:#fff;padding:20px"><p>We use cookies to understand how you use our shop.</p>${extra}<button id="yes">${yes}</button>${no ? `<button id="no">${no}</button>` : ""}</div>`;
const Q = box("Accept all", "Reject all"), hide = `if(said)document.getElementById("q").remove();`, on = (id, js) => `document.getElementById("${id}").onclick=()=>{${js}};`, yes = on("yes", 'save("yes");track()');

export const SITES = {
  good: page(Q, `${hide}${yes}${on("no", 'save("no")')}if(said==="yes")track();`),
  early: page(Q, `${hide}if(said!=="no")track();${yes}${on("no", 'save("no")')}`),
  deaf: page(Q, `${hide}track();${yes}${on("no", 'save("no")')}`),
  anyclick: page(Q, `${hide}if(said)track();${yes}${on("no", 'save("no");track()')}`),
  unasked: page("", "track()"),
  clean: page(""),
  noreject: page(box("Got it", ""), `${hide}${yes}`),
  deeper: page(box("Accept all", "", '<button id="more">Cookie settings</button>'), `${hide}${yes}document.getElementById("more").onclick=()=>{const b=document.createElement("button");b.textContent="Reject all";b.onclick=()=>save("no");document.getElementById("q").append(b)};`),
  forgetful: page(Q, `${yes}${on("no", 'document.getElementById("q").remove()')}`),
  pings: page(Q, `${hide}send("${GA}&gcs=G100");${yes}${on("no", 'save("no")')}`),
  scroll: page(Q, `${hide}addEventListener("scroll",track,{once:true});${yes}${on("no", 'save("no")')}`),
  slow: page("", `if(!said)setTimeout(()=>{document.body.insertAdjacentHTML("beforeend",${JSON.stringify(Q)});${yes}${on("no", 'save("no")')}},1200);`),
  german: page(box("Alle akzeptieren", "Alle ablehnen"), `${hide}${yes}${on("no", 'save("no")')}`),
  dutch: page(box("Accepteer", "Weiger"), `${hide}${yes}${on("no", 'save("no")')}`),
  polite: page(box("Yes, I accept", "No, thank you"), `${hide}${yes}${on("no", 'save("no")')}`),
  payorok: page(box("Consent and continue", "", "<button>Subscribe now</button>"), `${hide}${yes}`),
  refusepay: page(box("Accetta", "Rifiuta e abbonati"), `${hide}track();${yes}${on("no", 'location.href="/clean"')}`),
  away: page(Q, `${hide}${yes}${on("no", 'save("no");location.href="/unasked"')}`),
  odd: page(box("Yum!", "", "<button>Maybe later</button>"), `${hide}${yes}`),
  policy: page('<footer><p>Read how we use cookies on this page.</p><button>Newsletter</button></footer>'),
  lastword: page(Q, `${hide}${yes}${on("no", 'save("no");track()')}`),
  component: page('<shop-consent id="q"></shop-consent>', `customElements.define("shop-consent",class extends HTMLElement{connectedCallback(){if(said)return this.remove();const s=this.attachShadow({mode:"open"});s.innerHTML='<div style="position:fixed;bottom:0;background:#fff;padding:20px"><p>We use cookies to understand how you use our shop.</p><button>Accept</button><button class="n">Only necessary</button></div>';s.querySelector(".n").onclick=()=>save("no")}});`),
  frame: page('<iframe id="q" src="/inside" style="position:fixed;bottom:0;left:0;width:600px;height:200px;background:#fff"></iframe>', `${hide}addEventListener("message",e=>save(e.data));`),
  inside: `<!doctype html><title>q</title><p>We use cookies to understand how you use our shop.</p><button>Accept all</button><button onclick="parent.postMessage('no','*')">Decline</button>`,
  // The first "Decline" is for a newsletter. Pressing that one would be wrong.
  newsletter: page(`<div style="position:fixed;top:0;right:0;background:#fff;padding:20px"><p>Ten percent off if you join our newsletter today.</p><button onclick="document.title='wrong button'">Decline</button></div>${Q}`, `${hide}${yes}${on("no", 'save("no")')}`),
};
