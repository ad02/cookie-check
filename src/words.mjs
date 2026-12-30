// What buttons say. A phrase that means no always wins, so "Do not accept" is never read as a yes.
const NEED = "necessary|essential|required|noodzakelijke?|notwendige?|erforderliche?|nécessaires?|essentiels?|necesarias?|esenciales|necessari|essenziali|necessários|nödvändiga|nødvendige|niezbędne";
export const NO = new RegExp([
  "\\b(reject|decline|deny|refuse|disagree|weiger|afwijzen|ablehnen|refuser|rechazar|rifiuta|rejeitar|recusar|avvisa|afvis|avslå)", "odrzuć|odmítnout|отклонить|拒绝|拒否|거부", "^no\\W*(thanks|thank you|i do not|i don'?t)?\\W*$",
  "\\b(only|just|alleen|nur|uniquement|solo|sólo|somente|endast|kun|tylko)\\b.*\\b(" + NEED + ")", "\\b(" + NEED + ")\\b.*\\bonly\\b", "\\b(do not|don'?t|not) (accept|agree|allow|consent)", "\\b(without|sans|ohne|zonder|sin|senza)\\b.*(accept|agree|consent|zustimm|akzept)",
].join("|"), "i");
export const YES = /\b(accept|agree|allow|consent|i understand|got it|akzept|zustimm|zulassen|einverstanden|akkoord|toestaan|autoriser|acepta|permitir|accett|aceit|godkänn|godta|tillad|akcept)|^(ok|okay|yes|sure|ja|oui|sí)\b|同意|принять/i;
export const MORE = /(manage|cookie|privacy|customi[sz]e|more|let me|show) ?(settings|options|preferences|choices|cookies|choose|purposes)|^(settings|preferences|customi[sz]e|einstellungen|zelf instellen|paramétrer|personnaliser|configurar|personalizza)\W*$/i;
export const ABOUT = /cookies?\b|consent|tracking|personali[sz]ed ads|datenschutz|your privacy/i;
export const PAY = /subscri|abbona|abonn|suscri|\babo\b|\bpay\b|\bpur\b|premium/i; // "Refuse and subscribe" isn't a free no
export const meaning = (text) => (!text || text.length > 48 || PAY.test(text) ? null : NO.test(text) ? "no" : MORE.test(text) ? "more" : YES.test(text) ? "yes" : null);
export const WORDS = Object.fromEntries(Object.entries({ NO, YES, MORE, ABOUT, PAY }).map(([k, r]) => [k, r.source])); // text, so it can travel into the page
