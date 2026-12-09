# Ad pre-flight for Bolt

A job sample by Dhruv Paleja for AIOS's remote Web Designer, Growth and Video Editor roles. Not Bolt's or AIOS's website, and not affiliated with either.

Paste a paid-social ad and it checks it against Bolt Pharmacy's first screen (copy read from boltpharmacy.co.uk on 10 Dec 2026):

1. The promise: do the hook's and headline's key words reach the page's headline or subhead?
2. The click: does the ad's button name the same next step as the page's?
3. Proof at the doubt: which doubt does the ad open on, and is the proof that answers it first in the row? The rebuilt first screen re-orders itself for the ad.
4. The rules: flags prescription-only medicine names (CAP Code rule 12.12), injectable wording, specific weight-loss amounts and guarantees (CAP Code section 13), before/after framing and pressure. These are prompts for review, not legal advice.

`kit/preflight.js` is the whole engine; `npm test` runs it against three sample ads.

```
npm install
npm test
npm run dev
```
