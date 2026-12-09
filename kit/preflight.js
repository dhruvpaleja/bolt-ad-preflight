// Ad -> page pre-flight for a UK online weight-loss service.
// Checks whether a paid-social ad's promise lands on the first screen, whether the page answers
// the doubt the ad raises right where it shows up, and flags wording UK health-ad rules make risky.
// Page copy below is Bolt Pharmacy's first screen as read on boltpharmacy.co.uk, 10 Dec 2026.

export const READ_ON = "10 Dec 2026";

export const BOLT = {
  h1: "Affordable, clinician-led weight loss care.",
  sub: "Clinician-led weight-loss treatment, built around you. Excellent service at fair, transparent prices.",
  cta: "Check Eligibility",
  rating: "4.7 · 10,375 reviews",
  proof: [
    { id: "speed", title: "Fast, discreet delivery", text: "Every order ships in 1-2 days after clinician approval." },
    { id: "support", title: "24/7 support", text: "Message the team any day and get a reply within 4 hours." },
    { id: "hassle", title: "No in-person appointments", text: "Check if you're eligible with a short 3-minute consultation." },
    { id: "trust", title: "UK-licensed pharmacy", text: "GPhC-registered with UK licensed clinicians." },
  ],
};

// The doubts a weight-loss ad can raise, the words that raise them, and which proof answers each.
export const DOUBTS = [
  { id: "trust", label: "Is this safe and legitimate?", words: ["safe", "clinician", "doctor", "pharmacist", "pharmacy", "licensed", "registered", "legit", "trust", "regulated", "nhs"], proof: ["trust"], also: ["rating"] },
  { id: "hassle", label: "Do I have to see someone?", words: ["appointment", "appointments", "waiting", "wait", "waiting room", "online", "from home", "minutes", "minute", "quick", "consultation", "gp"], proof: ["hassle"] },
  { id: "speed", label: "How fast will it arrive?", words: ["fast", "delivery", "delivered", "ships", "days", "tomorrow", "discreet", "parcel"], proof: ["speed"] },
  { id: "price", label: "What will it cost me?", words: ["price", "prices", "cost", "affordable", "cheap", "£", "fair", "transparent", "budget", "expensive"], proof: [], page: "sub" },
  { id: "support", label: "Will anyone help me after?", words: ["support", "help", "team", "message", "chat", "24/7", "anytime", "alone"], proof: ["support"] },
];

// Wording UK rules make risky for an ad to the public. These are flags to check, not legal advice.
export const FLAGS = [
  { id: "pom", level: "stop", re: /\b(mounjaro|wegovy|ozempic|saxenda|zepbound|tirzepatide|semaglutide|liraglutide|glp-?1s?)\b/i,
    why: "Names a prescription-only medicine. CAP Code rule 12.12: prescription-only medicines can't be advertised to the public." },
  { id: "jab", level: "stop", re: /\b(jabs?|injections?|injectables?|pens?)\b/i,
    why: "Points at an injectable treatment. The ASA treats \"weight-loss jabs/injections\" wording as likely to promote a prescription-only medicine." },
  { id: "amount", level: "warn", re: /\b(lose|drop|shed|lost)\b[^.]{0,24}\b(\d+(\.\d+)?\s?(kg|kgs|kilos?|lbs?|pounds|st|stone|dress sizes?)|a stone|two stone|three stone)\b|\b\d+\s?(kg|lbs?|stone)\s+in\s+\d+\s+(days?|weeks?|months?)\b/i,
    why: "Promises a specific amount of weight loss. Check it against CAP Code section 13 (weight control) before it runs." },
  { id: "guarantee", level: "warn", re: /\b(guarantee[ds]?|guaranteed|100%|miracle|effortless|without (diet|exercise)|no effort)\b/i,
    why: "Sounds like a guaranteed or effortless result. Medical efficacy claims need evidence and can't be absolute." },
  { id: "beforeafter", level: "warn", re: /\bbefore\s*(and|&|\/)\s*after\b/i,
    why: "Before-and-after framing needs care in weight-loss ads; check it against CAP Code section 13." },
  { id: "urgency", level: "note", re: /\b(today only|ends tonight|last chance|limited spots|only \d+ left|by summer)\b/i,
    why: "Time pressure on a medical decision reads badly to clinicians and regulators. Use it lightly, if at all." },
];

const STOP = new Set("a an and are as at be but by can do for from get has have how i if in into is it its just like me more my no not now of on or our so than that the their them then there these they this to too up us was we what when who why will with you your yours you're it's i'm don't can't".split(" "));

export const words = (s) => (s.toLowerCase().replace(/[‑–—]/g, "-").match(/£|24\/7|[a-z0-9]+(?:-[a-z0-9]+)*/g) || []);
const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");

export function promiseTerms(ad) {
  const seen = new Set();
  for (const w of words(`${ad.hook} ${ad.headline}`)) if (!STOP.has(w) && w.length > 2 && !/^\d+$/.test(w)) seen.add(stem(w));
  return [...seen];
}

export function doubtsIn(ad) {
  const text = ` ${words(`${ad.hook} ${ad.primary} ${ad.headline}`).join(" ")} `;
  const at = (d) => Math.min(...d.words.map((w) => text.indexOf(` ${w} `)).filter((k) => k >= 0), Infinity);
  return DOUBTS.map((d) => ({ d, i: at(d) })).filter((x) => x.i < Infinity).sort((a, b) => a.i - b.i).map((x) => x.d);
}

export function flagsIn(ad) {
  const text = [ad.hook, ad.primary, ad.headline, ad.cta].join(" \n ");
  const out = [];
  for (const f of FLAGS) { const m = text.match(f.re); if (m) out.push({ ...f, match: m[0] }); }
  return out;
}

// Order the page's proof so the doubts this ad raises are answered first, in the order the ad raises them.
export function proofOrder(ad, page = BOLT) {
  const ds = doubtsIn(ad);
  const want = ds.flatMap((d) => d.proof);
  const first = want.filter((id, i) => want.indexOf(id) === i).map((id) => page.proof.find((p) => p.id === id)).filter(Boolean);
  return [...first, ...page.proof.filter((p) => !first.includes(p))];
}

export function preflight(ad, page = BOLT) {
  const checks = [];
  const flags = flagsIn(ad);

  // 1. The promise: do the ad's key words reach the first screen?
  const terms = promiseTerms(ad);
  const fold = words(`${page.h1} ${page.sub}`).map(stem);
  const hit = terms.filter((t) => fold.includes(t));
  const share = terms.length ? hit.length / terms.length : 0;
  checks.push({
    id: "promise", label: "The ad's promise is on the first screen",
    status: share >= 0.5 ? "pass" : share >= 0.25 ? "warn" : "fail",
    detail: terms.length ? `${hit.length} of ${terms.length} key words from the hook and headline appear in the page's headline or subhead${hit.length ? ` (${hit.join(", ")})` : ""}.` : "The ad has no hook or headline yet.",
    fix: share >= 0.5 ? "" : `Echo the ad in the subhead: someone who clicked "${ad.hook || ad.headline}" should see the same words before they scroll.`,
  });

  // 2. The click: does the ad's button match the page's?
  const cta = (s) => words(s).filter((w) => !STOP.has(w)).map(stem);
  const same = cta(ad.cta).some((w) => cta(page.cta).includes(w));
  checks.push({
    id: "cta", label: "The button says the same thing twice",
    status: !ad.cta ? "warn" : same ? "pass" : "warn",
    detail: ad.cta ? `Ad: "${ad.cta}". Page: "${page.cta}".` : "The ad has no call to action.",
    fix: same ? "" : `Use "${page.cta}" in the ad too, so the next step is the one they expect.`,
  });

  // 3. Proof where the doubt shows up.
  const ds = doubtsIn(ad);
  const order = proofOrder(ad, page);
  const firstShown = page.proof[0];
  const answered = ds.map((d) => {
    if (d.page === "sub") return { d, where: /fair|transparent|afford/i.test(`${page.h1} ${page.sub}`) ? "the headline and subhead" : null };
    const i = page.proof.findIndex((p) => d.proof.includes(p.id));
    return { d, where: i < 0 ? null : i === 0 ? "the first proof point" : `proof point ${i + 1} of ${page.proof.length}` };
  });
  const lead = answered.find((a) => a.d.proof.length);
  const buried = lead && lead.where && lead.where.startsWith("proof point") ? [lead] : [];
  const missing = answered.filter((a) => !a.where);
  checks.push({
    id: "proof", label: "Proof sits where the ad raises the doubt",
    status: !ds.length ? "warn" : missing.length ? "fail" : buried.length ? "warn" : "pass",
    detail: ds.length ? answered.map((a) => `"${a.d.label}" is answered ${a.where ? `in ${a.where}` : "nowhere on the first screen"}.`).join(" ") : "The ad raises no doubt the page can answer. That's usually a sign the hook is too vague.",
    fix: !ds.length ? "Give the hook a reason to doubt and a reason to believe." : missing.length ? `Add proof for: ${missing.map((a) => a.d.label.toLowerCase()).join(" ")}` : buried.length ? `This ad opens on "${lead.d.label}", so for its traffic lead the proof row with "${order[0].title}" instead of "${firstShown.title}".` : "",
  });

  // 4. Wording that UK health-ad rules make risky.
  const stops = flags.filter((f) => f.level === "stop"), warns = flags.filter((f) => f.level === "warn");
  checks.push({
    id: "rules", label: "Nothing a UK health-ad review would stop",
    status: stops.length ? "fail" : warns.length ? "warn" : "pass",
    detail: flags.length ? flags.map((f) => `"${f.match}": ${f.why}`).join(" ") : "No prescription-only medicine names, injectable wording, weight-loss amounts, guarantees or before/after framing.",
    fix: flags.length ? "Sell the service (clinician-led care, a 3-minute eligibility check, fast discreet delivery), never the medicine or the number on the scale." : "",
  });

  const score = Math.round(checks.reduce((s, c) => s + (c.status === "pass" ? 25 : c.status === "warn" ? 12 : 0), 0));
  return { checks, flags, doubts: ds, order, score, runnable: !stops.length };
}

export const SAMPLES = [
  {
    id: "match", name: "A matched ad",
    ad: { hook: "Fast, discreet, clinician-led weight loss care.", primary: "Check if you're eligible online in 3 minutes. Fair, transparent prices, and orders ship in 1-2 days after clinician approval.", headline: "Affordable, clinician-led care", cta: "Check eligibility" },
  },
  {
    id: "gp", name: "A GP-wait hook",
    ad: { hook: "Still waiting for a GP appointment?", primary: "Skip the waiting room and get started from home today. It takes a few minutes.", headline: "Start online, from home", cta: "Get started" },
  },
  {
    id: "risky", name: "A draft to catch",
    ad: { hook: "Mounjaro jabs, delivered fast. Lose 2 stone by summer, guaranteed.", primary: "The weight-loss injection everyone's talking about. Order today and it ships tomorrow.", headline: "Weight-loss jabs, fast", cta: "Order now" },
  },
];
