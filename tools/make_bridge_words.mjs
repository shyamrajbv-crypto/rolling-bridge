// Generate placeholder word timings at ~235 WPM (3.92 WPS) for rolling-bridge.
// Replace src/words.json after recording your real ElevenLabs take + running transcribe.py / words.py.
import fs from 'node:fs';

const script = [
  "London built a twelve-meter footbridge that literally rolls itself off the river like a caterpillar.",
  "You see, a canal boat needed to get through this tight brick basin in Paddington, but there was zero room for a giant drawbridge.",
  "A swing bridge blocks the quay.",
  "A tall lift bridge ruins the historic skyline.",
  "So the locals assumed this boring steel path was just stuck forever.",
  "Every day a skipper would pull up, glare at the tiny crossing, and watch a swan glide right under it while he stayed parked.",
  "Then, at noon, an engineer steps up to a hidden steel box and presses ONE button.",
  "Suddenly, the whole walkway lifts off the bank, bends joint by joint, and curls into a perfect six-meter octagon, clearing the canal completely.",
  "Think of it like a wooden caterpillar hooked to a syringe: pump the fluid in, pull the top hinges together, and the bottom deck has to curve upward.",
  "Inside those skinny handrail posts hide fourteen chrome hydraulic rams.",
  "Extending the top edge of eight triangular steel frames forces the whole bridge into a wheel.",
  "Real thing: Paddington Basin, two thousand four—four point five tonnes of hardwood and steel, rolling smooth in three minutes flat.",
  "The boat sails right through the empty water.",
  "Nobody had to break the bridge—they just taught it how to do a somersault."
];

// Normalize em-dash pauses cleanly into tokens
const tokens = [];
for (const sentence of script) {
  const cleaned = sentence.replace(/—/g, '— ');
  for (const raw of cleaned.split(/\s+/).filter(Boolean)) {
    tokens.push(raw);
  }
}

// Target ~56.8s of active speech across ~224 words (~236 WPM) starting at 0.15s
const START = 0.15;
const TOTAL_SPEECH = 56.85;
const weights = tokens.map((w) => {
  const base = Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length);
  const pause = /[.!?]$/.test(w) ? 4.2 : /[,;:—]$/.test(w) ? 2.4 : 0;
  return 0.65 + base * 0.14 + pause * 0.35;
});
const sumW = weights.reduce((a, b) => a + b, 0);

let t = START;
const out = [];
for (let i = 0; i < tokens.length; i++) {
  const w = tokens[i];
  const slot = (weights[i] / sumW) * TOTAL_SPEECH;
  const pauseTail = /[.!?]$/.test(w) ? 0.14 : /[,;:—]$/.test(w) ? 0.08 : 0.02;
  const dur = Math.max(0.08, slot - pauseTail);
  out.push({ w, s: +t.toFixed(3), e: +(t + dur).toFixed(3) });
  t += slot;
}

fs.writeFileSync('src/words.json', JSON.stringify(out, null, 2));
console.log(`Wrote ${out.length} words spanning ${START.toFixed(2)}s -> ${t.toFixed(2)}s (${((out.length / (t - START)) * 60).toFixed(1)} WPM)`);
