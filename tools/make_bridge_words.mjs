// Generate word timings for the user's exact 157-word Rolling Bridge narration.
// Replace src/words.json after recording your final ElevenLabs take + running transcribe.py / words.py.
import fs from 'node:fs';

const script = [
  "Did you know there's a bridge in London that curls itself into a ball?",
  "Hidden in a tight corner of Paddington Basin, this 12-metre walkway had a weird problem: a boat needed to get through, but there was zero room for a drawbridge, a swing bridge, or a giant lift.",
  "So instead of moving the bridge away from the water, engineers taught it to disappear onto the bank.",
  "At the push of a button, fourteen hydraulic rams hidden right inside the handrails kick in.",
  "They collapse the top links connecting eight hinged steel triangles, pulling the whole deck upward joint by joint— just like a spine curving inward.",
  "In two to three minutes, the flat footpath rolls completely over itself until both ends touch, forming a giant hollow octagon sitting on the edge of the canal.",
  "No broken skyline.",
  "No giant tower.",
  "Just a flat steel bridge that folds itself out of the way— and unfolds right back when it's done."
];

const tokens = script.join(' ').split(/\s+/).filter(Boolean);

// Target 51.35s of active speech matching the real 51.49s ElevenLabs Richard Hall take!
const START = 0.08;
const TOTAL_SPEECH = 51.25;
const weights = tokens.map((w) => {
  const base = Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length);
  const pause = /[.!?]$/.test(w) ? 4.4 : /[,;:—]$/.test(w) ? 2.5 : 0;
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
