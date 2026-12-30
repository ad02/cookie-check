// Recognises trackers by their address. "hit" means it sent something about the visit. "script" means only its code was loaded.
const LIST = [ // name, purpose, address of a hit, address of the code
  ["Google Analytics", "analytics", /(google-analytics\.com|analytics\.google\.com)\/.*collect|\/g\/collect\?.*\btid=G-/, /google-analytics\.com\/(analytics|ga)\.js|googletagmanager\.com\/gtag\/js\?.*id=G-/],
  ["Google Ads", "ads", /doubleclick\.net\/|googleadservices\.com\/pagead\/conversion\/|google\.[a-z.]+\/(pagead\/|ccm\/|rmkt\/|ads\/ga-audiences)/, /googletagmanager\.com\/gtag\/js\?.*id=AW-|googlesyndication\.com\/|googleadservices\.com\//],
  ["Meta (Facebook)", "ads", /facebook\.com\/tr\b/, /connect\.facebook\.net\/.*(fbevents|signals)/],
  ["TikTok", "ads", /analytics\.tiktok\.com\/api\//, /analytics\.tiktok\.com\//],
  ["Microsoft Ads", "ads", /bat\.bing\.(com|net)\/action/, /bat\.bing\.(com|net)\//],
  ["Microsoft Clarity", "recording", /clarity\.ms\/collect/, /clarity\.ms\//],
  ["Hotjar", "recording", /(^|\.)(in|insights|vc|ws\d*|content|metrics)\.hotjar\.(com|io)\//, /hotjar\.(com|io)\//],
  ["LinkedIn", "ads", /px\d*\.ads\.linkedin\.com\//, /snap\.licdn\.com\//],
  ["Pinterest", "ads", /ct\.pinterest\.com\//, /s\.pinimg\.com\/ct\//],
  ["Snapchat", "ads", /tr\.snapchat\.com\//, /sc-static\.net\/scevent/],
  ["X (Twitter)", "ads", /analytics\.twitter\.com\/|t\.co\/(1\/)?i\/adsct/, /static\.ads-twitter\.com\//],
  ["Reddit", "ads", /alb\.reddit\.com\//, /redditstatic\.com\/ads\//],
  ["HubSpot", "analytics", /track\.hubspot\.com\//, /js\.hs-analytics\.net\//],
  ["Adobe", "analytics", /\.(omtrdc|2o7|demdex)\.net\/|\/b\/ss\/.+\/1\//, null],
  ["Criteo", "ads", /\.criteo\.com\/(event|sync|sid)/, /\.criteo\.(com|net)\//],
  ["Taboola", "ads", /trc(-events)?\.taboola\.com\//, /cdn\.taboola\.com\//],
  ["Yandex Metrica", "recording", /mc\.yandex\.(ru|com)\/(watch|webvisor|clmap)/, /mc\.yandex\.(ru|com)\//],
  ["comScore", "analytics", /scorecardresearch\.com\/[bp]\d?\?/, /scorecardresearch\.com\//],
  ["Matomo", "analytics", /\/(matomo|piwik)\.php\?/, /\/(matomo|piwik)\.js/],
];
const COOKIES = [[/^(_ga|_gid|_gat|__utm)/, "Google Analytics"], [/^(_gcl_|IDE$|test_cookie$|NID$|DSID$)/, "Google Ads"], [/^(_fbp|_fbc|fr)$/, "Meta (Facebook)"], [/^(_ttp|_tt_|ttclid)/, "TikTok"], [/^(_uet|MUID$)/, "Microsoft Ads"], [/^(_clck|_clsk|CLID)$/, "Microsoft Clarity"], [/^_hj/, "Hotjar"], [/^(li_sugr|bcookie|UserMatchHistory|AnalyticsSyncHistory|li_fat_id)$/, "LinkedIn"], [/^(_pin_unauth|_pinterest_)/, "Pinterest"], [/^_scid/, "Snapchat"], [/^(__hstc|hubspotutk|__hssc)$/, "HubSpot"], [/^(s_vi|AMCV_|demdex$)/, "Adobe"], [/^(_ym_|yandexuid$)/, "Yandex Metrica"], [/^_pk_/, "Matomo"], [/^_rdt_uuid$/, "Reddit"]];

export function tracker(address) {
  let u; try { u = new URL(address); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const plain = u.hostname + u.pathname + u.search;
  for (const [name, kind, hit, script] of LIST) {
    const sent = hit.test(plain); if (!sent && !script?.test(plain)) continue;
    // Google's tags write the visitor's answer in "gcs": G1, then ads, then analytics. 0 means no.
    const said = /^G1([01-])([01-])/.exec(u.searchParams.get("gcs") || ""), limited = !!said && (kind === "analytics" ? said[2] : said[1]) === "0";
    return { name, kind, sent, limited: sent && limited };
  }
  return null;
}
export const cookieOwner = (name) => COOKIES.find(([r]) => r.test(name))?.[1] ?? null;
