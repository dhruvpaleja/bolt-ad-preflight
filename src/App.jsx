import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { SmoothScroll, Reveal, Arrow, easeOut } from "./motion";
import { BOLT, SAMPLES, READ_ON, preflight, promiseTerms, words } from "../kit/preflight.js";

const REPO = "https://github.com/dhruvpaleja/bolt-ad-preflight";
const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TONE = { pass: ["#0a8f5a", "Pass"], warn: ["#b45309", "Check"], fail: ["#c0262d", "Fix"] };

const word = (w, i, cls = "") => (
  <motion.span key={i} className={`inline-block mr-[0.22em] ${cls}`} initial={{ opacity: 0, y: "0.45em", filter: "blur(10px)" }}
    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, delay: 0.15 + i * 0.07, ease: easeOut }}>{w}</motion.span>
);

function Mark({ s }) {
  const [c, l] = TONE[s];
  return <span className="inline-flex items-center gap-1.5 mono text-[11px] uppercase" style={{ color: c }}><span className="w-2 h-2 rounded-full" style={{ background: c }} />{l}</span>;
}

function LiveCheck() {
  const [i, setI] = useState(0);
  useEffect(() => { if (reduce()) return; const id = setInterval(() => setI((x) => (x + 1) % SAMPLES.length), 3600); return () => clearInterval(id); }, []);
  const s = SAMPLES[i], r = preflight(s.ad);
  return (
    <div className="w-[min(88vw,400px)] rounded-[18px] bg-white text-navy shadow-[0_40px_90px_-40px_rgba(0,28,84,.55)] ring-1 ring-[#001c54]/10 overflow-hidden">
      <div className="px-5 pt-5 pb-4 border-b border-line">
        <p className="mono text-[11px] uppercase text-mute">Ad in · {s.name}</p>
        <AnimatePresence mode="wait">
          <motion.p key={s.id} className="mt-2 text-[17px] font-semibold leading-snug tracking-[-0.02em] min-h-[48px]" initial={{ opacity: 0, filter: "blur(8px)", y: 8 }} animate={{ opacity: 1, filter: "blur(0px)", y: 0 }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: .5 }}>"{s.ad.hook}"</motion.p>
        </AnimatePresence>
      </div>
      <ul className="px-5 py-2">
        {r.checks.map((c, k) => (
          <motion.li key={s.id + c.id} className="flex items-center justify-between gap-3 py-2.5 border-b last:border-b-0 border-line text-[14px]" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .25 + k * .18 }}>
            <span className="truncate">{c.label}</span><Mark s={c.status} />
          </motion.li>
        ))}
      </ul>
      <div className={`px-5 py-3.5 flex items-center justify-between ${r.runnable ? "bg-[#eafff1]" : "bg-[#fff1f1]"}`}>
        <span className="text-[14px] font-semibold">{r.runnable ? "Can run" : "Hold: stop-level wording"}</span>
        <span className="mono text-[13px]">{r.score}/100</span>
      </div>
    </div>
  );
}

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -60]);
  return (
    <section ref={ref} className="relative overflow-hidden bg-[linear-gradient(160deg,#001c54_0%,#003a9e_55%,#005ee3_100%)] text-white">
      <motion.div style={{ y: y1 }} className="pointer-events-none absolute -bottom-40 -left-24 w-[560px] h-[560px] rounded-full bg-[#58ff8a]/15 blur-[90px]" />
      <motion.div style={{ y: y1 }} className="pointer-events-none absolute -top-32 right-[-10%] w-[520px] h-[520px] rounded-full bg-[#005ee3]/60 blur-[100px]" />
      <div className="relative max-w-[1320px] mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-20 md:pb-24 grid grid-cols-1 lg:grid-cols-[1.2fr_.8fr] gap-12 items-center">
        <div>
          <motion.p className="mono text-[12px] uppercase text-[#58ff8a]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: .8 }}>For AIOS: Web Designer, Growth · Video Editor</motion.p>
          <h1 className="kin mt-5 text-[clamp(46px,7vw,104px)]">
            {"Check the ad".split(" ").map((w, k) => word(w, k))}
            <br />
            {"before it spends.".split(" ").map((w, k) => word(w, k + 3, "text-[#58ff8a]"))}
          </h1>
          <motion.p className="mt-7 text-[18px] md:text-[20px] text-white/80 max-w-[54ch] leading-relaxed" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .7, ease: easeOut }}>
            A pre-flight for Bolt's paid traffic. Paste an ad and it checks four things: the ad's promise reaches the first screen, the button says the same thing twice, proof sits where the ad raises the doubt, and nothing in it would stop a UK health-ad review. Then it re-orders Bolt's first screen for that ad.
          </motion.p>
          <motion.div className="mt-9 flex flex-wrap gap-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .85, ease: easeOut }}>
            <a href="#tool" className="btn btn-w">Try it on an ad <Arrow className="w-4 h-4" /></a>
            <a href="#me" className="btn btn-line">About me</a>
          </motion.div>
        </div>
        <motion.div style={{ y: y2 }} className="mx-auto" initial={{ opacity: 0, y: 30, filter: "blur(12px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: .4, ease: easeOut }}>
          <LiveCheck />
          <p className="mt-3 mono text-[11px] text-white/60 text-center">Live: three ads running through the checks</p>
        </motion.div>
      </div>
    </section>
  );
}

const SHOTS = [["b1", "boltpharmacy.co.uk"], ["b2", "First screen, proof row"], ["b3", "Eligibility check"], ["b4", "Reviews"], ["b5", "Clinicians"], ["b6", "AIOS on Ashby"]];
function Marquee() {
  const row = [...SHOTS, ...SHOTS];
  return (
    <section className="border-b border-line py-10 overflow-hidden">
      <p className="max-w-[1320px] mx-auto px-5 md:px-8 mono text-[12px] uppercase text-mute">The page copy the tool checks against comes from these screens, read {READ_ON}</p>
      <div className="mt-6 flex w-max gap-5 marq">
        {row.map(([f, l], k) => (
          <figure key={k} className="w-[300px] md:w-[420px] shrink-0">
            <img src={`./img/${f}.jpg`} alt={k < SHOTS.length ? `Screenshot: ${l}` : ""} loading="lazy" className="w-full aspect-[16/10] object-cover object-top rounded-lg border border-line" />
            <figcaption className="mt-2 text-[13px] text-mute">{l}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function Hl({ text, terms }) {
  const set = new Set(terms);
  const stem = (w) => w.replace(/(ing|ed|es|s)$/, "");
  return text.split(/(\s+)/).map((t, k) => {
    const w = words(t)[0];
    return w && set.has(stem(w)) ? <mark key={k} className="bg-[#58ff8a]/60 text-inherit rounded-[3px] px-0.5">{t}</mark> : <span key={k}>{t}</span>;
  });
}

function Field({ label, value, onChange, rows = 1, hint }) {
  const C = rows > 1 ? "textarea" : "input";
  return (
    <label className="block">
      <span className="flex justify-between text-[13px] text-mute"><span>{label}</span>{hint && <span className="mono text-[11px]">{hint}</span>}</span>
      <C value={value} rows={rows} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full rounded-[10px] border border-line bg-white px-3.5 py-2.5 text-[15px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#005ee3]/40 resize-none" />
    </label>
  );
}

function Tool() {
  const [sid, setSid] = useState("gp");
  const [ad, setAd] = useState(SAMPLES.find((s) => s.id === "gp").ad);
  const r = useMemo(() => preflight(ad), [ad]);
  const terms = useMemo(() => promiseTerms(ad), [ad]);
  const pick = (s) => { setSid(s.id); setAd(s.ad); };
  const set = (k) => (v) => { setSid(null); setAd((a) => ({ ...a, [k]: v })); };
  return (
    <section id="tool" className="border-b border-line">
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-blue">The tool</p>
          <h2 className="kin mt-4 text-[clamp(36px,5.2vw,70px)] text-navy max-w-[17ch]">One ad in. Bolt's first screen, re-ordered for it.</h2>
          <p className="mt-5 text-[17px] text-mute max-w-[64ch] leading-relaxed">Load a sample or write your own. The green words are the ad's promise as it lands on the page. The proof row moves so the doubt this ad opens on is answered first. Everything runs in your browser.</p>
        </Reveal>

        <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[14px]" role="tablist">
          {SAMPLES.map((s) => (
            <button key={s.id} role="tab" aria-selected={sid === s.id} onClick={() => pick(s)} className={`pb-1 border-b-2 ${sid === s.id ? "border-blue font-semibold" : "border-transparent text-mute hover:text-ink"}`}>{s.name}</button>
          ))}
          {sid == null && <span className="pb-1 border-b-2 border-blue font-semibold">Your ad</span>}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[.8fr_1.2fr] gap-8 lg:gap-12 items-start">
          <div className="space-y-4">
            <Field label="Hook (first line on screen)" value={ad.hook} onChange={set("hook")} rows={2} hint={`${ad.hook.length} chars`} />
            <Field label="Primary text" value={ad.primary} onChange={set("primary")} rows={3} hint={`${ad.primary.length}/125`} />
            <Field label="Headline" value={ad.headline} onChange={set("headline")} hint={`${ad.headline.length}/40`} />
            <Field label="Button" value={ad.cta} onChange={set("cta")} />
            <div className={`rounded-[12px] px-4 py-3.5 flex items-center justify-between ${r.runnable ? "bg-[#eafff1]" : "bg-[#fff1f1]"}`}>
              <span className="text-[15px] font-semibold">{r.runnable ? "Can run" : "Hold before it spends"}</span>
              <span className="mono text-[14px]">{r.score}/100</span>
            </div>
          </div>

          <div className="min-w-0">
            <div className="rounded-[16px] border border-line overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 h-9 border-b border-line bg-[#f6f8fc]"><span className="w-2.5 h-2.5 rounded-full bg-[#e3e6ee]" /><span className="w-2.5 h-2.5 rounded-full bg-[#e3e6ee]" /><span className="w-2.5 h-2.5 rounded-full bg-[#e3e6ee]" /><span className="ml-3 mono text-[11px] text-mute truncate">Bolt first screen, rebuilt from boltpharmacy.co.uk · order set by this ad</span></div>
              <div className="p-6 md:p-8 bg-white">
                <h3 className="text-[clamp(26px,3.4vw,40px)] font-bold tracking-[-0.04em] leading-[1.05] text-navy"><Hl text={BOLT.h1} terms={terms} /></h3>
                <p className="mt-3 text-[15px] text-mute max-w-[52ch] leading-relaxed"><Hl text={BOLT.sub} terms={terms} /></p>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <span className="inline-flex rounded-[10px] bg-[#005ee3] text-white text-[14px] font-semibold px-4 py-2.5">{BOLT.cta} →</span>
                  <span className="text-[13px] text-mute">★ {BOLT.rating}</span>
                </div>
                <motion.ol layout className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-px bg-line rounded-[12px] overflow-hidden border border-line">
                  {r.order.map((p, k) => (
                    <motion.li layout key={p.id} transition={{ duration: reduce() ? 0 : .5, ease: easeOut }} className={`p-4 ${k === 0 && r.doubts.length ? "bg-[#eafff1]" : "bg-white"}`}>
                      <span className="mono text-[11px] text-mute">0{k + 1}{k === 0 && r.doubts.length ? " · answers this ad first" : ""}</span>
                      <p className="mt-1 text-[15px] font-semibold text-navy">{p.title}</p>
                      <p className="mt-0.5 text-[13px] text-mute leading-snug">{p.text}</p>
                    </motion.li>
                  ))}
                </motion.ol>
              </div>
            </div>

            <ul className="mt-6 border-t border-line">
              {r.checks.map((c) => (
                <li key={c.id} className="py-4 border-b border-line">
                  <div className="flex items-baseline justify-between gap-3"><h4 className="text-[16px] font-semibold">{c.label}</h4><Mark s={c.status} /></div>
                  <p className="mt-1 text-[14px] text-mute leading-relaxed">{c.detail}</p>
                  {c.fix && <p className="mt-1.5 text-[14px] text-navy leading-relaxed"><span className="font-semibold">Fix: </span>{c.fix}</p>}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[12.5px] text-mute">The rule flags are prompts for a compliance review, not legal advice.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

const HOW = [
  ["The promise", "Key words from the hook and headline are matched against Bolt's headline and subhead. If fewer than half arrive, the person who clicked is reading a different pitch from the one they clicked on."],
  ["The click", "The ad's button and the page's button should name the same next step. \"Check eligibility\" on both is one decision, not two."],
  ["Proof at the doubt", "Each ad opens on a doubt: is it legit, do I need an appointment, how fast, what does it cost, will anyone help. The proof that answers the first one should lead the row."],
  ["The rules", "It flags prescription-only medicine names (CAP Code rule 12.12), injectable wording, specific weight-loss amounts and guarantees (CAP Code section 13), before-and-after framing and pressure on a medical decision."],
];
function How() {
  return (
    <section className="border-b border-line bg-[#f4f7fd]">
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 md:py-24">
        <Reveal><h2 className="kin text-[clamp(34px,4.6vw,60px)] text-navy max-w-[18ch]">What it checks, and why.</h2></Reveal>
        <ol className="mt-10 border-t border-line">
          {HOW.map(([h, t], k) => (
            <Reveal key={h} delay={k * .04}>
              <li className="grid grid-cols-[44px_1fr] md:grid-cols-[80px_320px_1fr] gap-x-4 gap-y-1 py-6 border-b border-line">
                <span className="mono text-[13px] text-blue pt-1">0{k + 1}</span>
                <h3 className="text-[19px] font-semibold tracking-[-0.02em]">{h}</h3>
                <p className="col-start-2 md:col-start-3 text-[16px] text-mute leading-relaxed">{t}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

const ROLE = [
  ["Pages that convert", "Five years of building for the web in React and Next.js. I write the headline, build the page and test it, so the ad's promise and the page's first screen come from one person."],
  ["Ads that hold spend", "I run Meta and Google ads hands-on and make AI UGC ads with Google Flow. My editing portfolio is at yatrimedia.com."],
  ["Proof where the doubt is", "I learned objection handling in sales at Go Shoonya from 15 and across 20,000+ one-to-one consultations. I built the Jyotish app at Soul Yatri, now used by 5,000 astrologers."],
  ["UK hours, now", "I'm 20, in Mumbai, happy on UK hours, and I can join immediately. This page and the checker behind it are mine."],
];
function Role() {
  return (
    <section id="me" className="border-b border-line">
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 py-20 md:py-28">
        <Reveal>
          <p className="mono text-[12px] uppercase text-blue">Why me</p>
          <h2 className="kin mt-4 text-[clamp(36px,5.2vw,70px)] text-navy max-w-[17ch]">The ad and the page, made by one person.</h2>
        </Reveal>
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
          {ROLE.map(([h, t], k) => (
            <Reveal key={h} delay={k * .05} className="rounded-[14px] border border-line bg-white p-6 md:p-8">
              <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{h}</h3>
              <p className="mt-2 text-[16px] text-mute leading-relaxed">{t}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Final() {
  return (
    <section className="relative overflow-hidden bg-navy text-white">
      <div className="pointer-events-none absolute -bottom-32 right-[-6%] w-[520px] h-[520px] rounded-full bg-[#58ff8a]/12 blur-[100px]" />
      <div className="relative max-w-[1320px] mx-auto px-5 md:px-8 py-24 md:py-32">
        <Reveal>
          <h2 className="kin text-[clamp(46px,7.6vw,112px)] max-w-[14ch]">Let me build Bolt's next pages.</h2>
          <p className="mt-6 text-[18px] text-white/80 max-w-[60ch]">I'm Dhruv Paleja, 20, from Mumbai. I applied on Ashby for the remote Web Designer, Growth and Video Editor roles at AIOS. I'm happy on UK hours and can join immediately.</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="mailto:chindhru@gmail.com?subject=AIOS%20growth%20pages" className="btn btn-w">chindhru@gmail.com <Arrow className="w-4 h-4" /></a>
            <a href={REPO} className="btn btn-line">The code</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <SmoothScroll />
      <div className="bg-[#58ff8a] text-navy text-[13px] text-center px-4 py-2.5 mono">Not Bolt's or AIOS's website. A job sample by Dhruv Paleja for AIOS's growth roles.</div>
      <div className="sticky top-0 z-30 bg-white/85 backdrop-blur border-b border-line">
        <div className="max-w-[1320px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap">Ad pre-flight <span className="hidden sm:inline text-mute font-normal">for Bolt</span></span>
          <nav className="flex items-center gap-5 text-[14px]">
            <a href="#tool" className="hidden sm:inline text-mute hover:text-ink">The tool</a>
            <a href="#me" className="btn btn-p !py-2 whitespace-nowrap">About me</a>
          </nav>
        </div>
      </div>
      <main>
        <Hero />
        <Marquee />
        <Tool />
        <How />
        <Role />
        <Final />
      </main>
      <footer className="max-w-[1320px] mx-auto px-5 md:px-8 py-8 mono text-[12px] text-mute">Made by Dhruv Paleja as a job sample. Not affiliated with AIOS or Bolt Pharmacy. Page copy and screenshots are from boltpharmacy.co.uk, read {READ_ON}. Rule flags are prompts for review, not legal advice.</footer>
    </>
  );
}
