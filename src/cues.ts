// Master timing, camera choreography, lighting palettes, and kinematic curves for "The Bridge That Walks Away".
// Every cut & action ties straight to src/words.json so swapping in a real ElevenLabs take re-times cleanly.
export type V3 = [number, number, number];

export const FPS = 30;
export const DURATION = 44.0; // 1,320 frames @ 30fps (synced to user's exact 161-word script!)

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const smooth = (v: number) => { const c = clamp(v); return c * c * (3 - 2 * c); };
export const easeInOutCubic = (v: number) => {
  const c = clamp(v);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
};

// Shot boundaries anchored to the user's exact narration (src/words.json, ~225.4 WPM)
export const CUTS = [
  0.00,  // S1: Hook — "Did you know there's a bridge in London that curls itself into a ball?" (0.00 - 3.55)
  3.55,  // S2: Paddington Basin tight corner & drawbridge/swing/lift problem (3.55 - 13.05)
  13.05, // S3: Narrowboat + Swan contrast — "So instead of moving the bridge away..." (13.05 - 17.80)
  17.80, // S4A: Engineer hits button — "At the push of a button," (17.80 - 19.20) -> SteamFlashWipe!
  19.20, // S4B: Full rolling curl payoff on Paddington Basin (19.20 - 25.00)
  25.00, // S5A: Master engineer's workshop cutaway — "pulling the whole deck upward joint by joint— just like a spine" (25.00 - 28.85)
  28.85, // S5B: Holographic CAD Cyan X-Ray — 14 hydraulic rams & 8 hinged steel triangles (28.85 - 36.20)
  36.20, // S6: Archival proof card — "No broken skyline. No giant tower." (36.20 - 38.20)
  38.20, // S7: Golden-hour sunset finale + boat passage + Gen 2 COMMENT ZERO CTA (38.20 - 44.00)
];

export const shotNo = (t: number): number => {
  for (let i = CUTS.length - 1; i >= 0; i--) if (t >= CUTS[i]) return i + 1;
  return 1;
};
export const shotStart = (t: number): number => CUTS[shotNo(t) - 1];

// World time-of-day mood per shot
export type Tod = 'day' | 'overcast' | 'afternoon' | 'workshop' | 'xray' | 'archival' | 'backlit';
export const todOf = (n: number): Tod => {
  if (n === 1) return 'day';
  if (n === 2) return 'overcast';
  if (n === 3) return 'day';
  if (n === 4) return 'afternoon';
  if (n === 5) return 'afternoon';
  if (n === 6) return 'workshop';
  if (n === 7) return 'xray';
  if (n === 8) return 'archival';
  return 'backlit';
};

export type Palette = {
  skyTop: string; skyBot: string; fog: string; fogNear: number; fogFar: number;
  sun: string; sunI: number; hemiTop: string; hemiBot: string; hemi: number;
  amb: string; ambI: number; exp: number; nightGlow: number;
};

export const palette = (t: number): Palette => {
  const n = shotNo(t), tod = todOf(n);
  if (tod === 'overcast') return {
    skyTop: '#567596', skyBot: '#B4C3D2', fog: '#A8B8C8', fogNear: 28, fogFar: 130,
    sun: '#F6EEDF', sunI: 2.1, hemiTop: '#8C9EE8', hemiBot: '#5E5278', hemi: 1.1,
    amb: '#DCE0FF', ambI: 0.52, exp: 1.05, nightGlow: 0.35,
  };
  if (tod === 'afternoon') return {
    skyTop: '#36689E', skyBot: '#E8CBA4', fog: '#C8C0BA', fogNear: 32, fogFar: 135,
    sun: '#FFE6BE', sunI: 2.75, hemiTop: '#8FA2F8', hemiBot: '#624C7A', hemi: 0.95,
    amb: '#E2D8FF', ambI: 0.44, exp: 1.04, nightGlow: 0.65,
  };
  if (tod === 'workshop') return {
    skyTop: '#2D2430', skyBot: '#2D2430', fog: '#2E2532', fogNear: 18, fogFar: 55,
    sun: '#FFE7C2', sunI: 1.5, hemiTop: '#6A70B8', hemiBot: '#463258', hemi: 0.65,
    amb: '#D8CEFF', ambI: 0.35, exp: 1.08, nightGlow: 1.0,
  };
  if (tod === 'xray') return {
    skyTop: '#06121E', skyBot: '#0B2338', fog: '#081828', fogNear: 24, fogFar: 90,
    sun: '#8CE6FF', sunI: 1.6, hemiTop: '#2E6A8F', hemiBot: '#0D2336', hemi: 0.85,
    amb: '#8CE6FF', ambI: 0.3, exp: 1.02, nightGlow: 1.0,
  };
  if (tod === 'archival') return {
    skyTop: '#4A7298', skyBot: '#D6D4CC', fog: '#B6BBC0', fogNear: 30, fogFar: 130,
    sun: '#FFF2DC', sunI: 2.4, hemiTop: '#9AA4B8', hemiBot: '#5A5560', hemi: 0.95,
    amb: '#E2E0DC', ambI: 0.45, exp: 1.02, nightGlow: 0.25,
  };
  if (tod === 'backlit') return {
    skyTop: '#2E3A6C', skyBot: '#F29A52', fog: '#8A6378', fogNear: 28, fogFar: 120,
    sun: '#FFAE5C', sunI: 2.95, hemiTop: '#645AC8', hemiBot: '#3E2852', hemi: 0.72,
    amb: '#C8B4F2', ambI: 0.30, exp: 1.06, nightGlow: 2.2,
  };
  // Crisp London morning daylight (S1, S3) — warm natural hemi fill so Mute Swan stays crisp white!
  return {
    skyTop: '#3E72AA', skyBot: '#D9DFEA', fog: '#B6C6D8', fogNear: 34, fogFar: 140,
    sun: '#FFF4DE', sunI: 2.75, hemiTop: '#B0C8E8', hemiBot: '#6C6074', hemi: 0.92,
    amb: '#E8ECFF', ambI: 0.48, exp: 1.04, nightGlow: 0.3,
  };
};

// Sun direction (points TOWARD sun/moon)
export const sunDir = (t: number): V3 => {
  const n = shotNo(t);
  if (n === 9) return [0.35, 0.22, -0.91]; // Low golden-hour backlit sun behind buildings & octagon!
  if (n === 7) return [0.3, 0.7, 0.65];
  if (n === 6) return [0.15, 0.85, 0.5];
  return [0.68, 0.58, 0.45]; // Side-lit daylight throwing elongated shadows across cobbles!
};

// Hero Rolling Bridge curl state (0 = flat 12m walkway, 1 = closed octagon resting on West bank!)
export const bridgeCurl = (t: number): number => {
  const n = shotNo(t);
  if (n === 1) return 0.08 + smooth((t - 1.2) / 2.2) * 0.16; // Teasing hint of lifting on hook!
  if (n === 2 || n === 3 || n === 4) return 0.0;            // Flat bridge during problem setup
  if (n === 5) return easeInOutCubic((t - 19.35) / 4.4);     // Smooth theatrical curl into full octagon!
  if (n === 6) return 0.18 + easeInOutCubic((t - 25.15) / 3.4) * 0.80; // Syringe pushes model bridge curl!
  if (n === 7) return 0.58 + Math.sin((t - 28.85) * 1.2) * 0.18; // Dynamic X-ray breathing curl!
  if (n === 8) return 1.0;                                   // Complete octagon archival proof!
  // S7: Holds open octagon while boat passes, then gently unfolds slightly on "unfolds right back when it's done"!
  return t < 41.2 ? 1.0 : 1.0 - easeInOutCubic((t - 41.2) / 2.5) * 0.72;
};

// Narrowboat "ROSE & CROWN" position along canal
export const boatPose = (t: number): { x: number; z: number } => {
  const n = shotNo(t);
  if (n === 1) return { x: 1.5, z: -13.5 };
  if (n === 2) return { x: 1.4, z: -12.8 + smooth((t - 3.55) / 9.2) * 4.2 };
  if (n === 3) return { x: 1.4, z: -8.6 };
  if (n === 4 || n === 5) return { x: 1.4, z: -8.4 };
  if (n === 8) return { x: 1.4, z: -4.2 + smooth((t - 36.2) / 2.0) * 1.8 };
  if (n === 9) return { x: 1.3, z: -2.4 + smooth((t - 38.2) / 3.2) * 7.8 }; // Glides right under open canal!
  return { x: 1.4, z: -8.4 };
};

// 3D Canal Swan mascot position
export const swanPose = (t: number): { x: number; z: number } => {
  const n = shotNo(t);
  if (n === 3) return { x: -1.5, z: -2.6 + smooth((t - 13.05) / 4.6) * 5.6 };
  if (n === 9) return { x: -1.4, z: -1.8 + smooth((t - 38.2) / 5.4) * 7.0 };
  return { x: -1.8, z: 3.6 + Math.sin(t * 0.4) * 0.6 };
};

export type Cam = { p: V3; l: V3; f: number; r: number; fd: number; ap: number; near: number };

const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

export const camAt = (t: number): Cam => {
  const n = shotNo(t);
  const dt = t - CUTS[n - 1];
  const dur = (n < CUTS.length ? CUTS[n] : DURATION) - CUTS[n - 1];
  const u = clamp(dt / dur);

  // S1 Hook: Wide crisp hero establishing shot — whole Rolling Bridge, brick wharf, clock tower, engineer & crowd!
  if (n === 1) {
    const k = smooth(u);
    return {
      p: lerp3([6.6, 5.2, 18.2], [4.2, 4.4, 15.8], k),
      l: lerp3([-2.4, 3.2, -1.0], [-2.8, 3.1, -0.6], k),
      f: 54, r: -0.012, fd: 18.5, ap: 4.5, near: 0.2,
    };
  }
  // S2 Establishing cramped basin: wide sweeping dolly showing tall warehouses framing narrow canal & queuing narrowboat
  if (n === 2) {
    const k = smooth(u);
    return {
      p: lerp3([6.8, 6.8, 17.5], [-2.0, 5.0, 14.2], k),
      l: lerp3([-1.2, 3.2, -3.5], [0.2, 2.5, -5.0], k),
      f: 56, r: 0, fd: 18.0, ap: 4.8, near: 0.2,
    };
  }
  // S3 Skipper glare & Swan gliding right underneath flat bridge — angled ABOVE/CLEAR of steel handrail!
  if (n === 3) {
    const k = smooth(u);
    return {
      p: lerp3([0.6, 4.35, 9.2], [0.2, 3.9, 8.2], k),
      l: lerp3([-0.2, 1.55, -2.5], [-0.4, 1.45, -2.0], k),
      f: 52, r: 0, fd: 11.2, ap: 4.6, near: 0.2,
    };
  }
  // S4A Engineer at Hydraulic Control Kiosk pressing ONE button
  if (n === 4) {
    const k = smooth(u);
    return {
      p: lerp3([-4.6, 2.6, 2.8], [-5.9, 2.3, 1.5], k),
      l: lerp3([-7.6, 2.1, -2.1], [-7.6, 1.95, -2.2], k),
      f: 48, r: 0, fd: 4.8, ap: 7.5, near: 0.15,
    };
  }
  // S4B BIG PAYOFF: Full closed 6m octagon + ENGINEER & all 3 shocked tourists unobstructed on cobblestone quay!
  if (n === 5) {
    const k = smooth(u);
    return {
      p: lerp3([6.4, 4.4, 15.6], [4.6, 4.1, 14.0], k),
      l: lerp3([-5.8, 3.2, 2.2], [-6.2, 3.1, 2.6], k),
      f: 56, r: 0, fd: 16.5, ap: 4.4, near: 0.2,
    };
  }
  // S5A Workshop Analogy Cutaway — DRAMATIC 3/4 master-engineer's workbench angle showing depth across ALL real CC0 tools!
  if (n === 6) {
    const k = smooth(u);
    return {
      p: lerp3([57.8, 2.72, 7.6], [58.9, 2.48, 6.8], k),
      l: lerp3([60.05, 1.50, -0.35], [60.20, 1.55, -0.30], k),
      f: 52, r: 0, fd: 7.9, ap: 4.2, near: 0.15,
    };
  }
  // S5B Blueprint Cyan X-Ray Studio — DRAMATIC low 3/4 CAD orbit with holographic canal walls, narrowboat & protractor arc!
  if (n === 7) {
    const k = smooth(u);
    const ang = lerp(-0.56, 0.38, k);
    const dist = 16.4;
    return {
      p: [117.6 + Math.sin(ang) * dist, 4.1, Math.cos(ang) * dist],
      l: [117.4, 3.05, 0.0],
      f: 52, r: 0, fd: 16.8, ap: 3.8, near: 0.2,
    };
  }
  // S6 Archival Proof Card (Paddington Basin 2004 B&W framing)
  if (n === 8) {
    const k = smooth(u);
    return {
      p: lerp3([6.2, 5.2, 16.0], [4.4, 4.4, 13.8], k),
      l: [-4.6, 3.2, 0.2],
      f: 52, r: 0, fd: 16.5, ap: 4.5, near: 0.2,
    };
  }
  // S7 Golden-Hour Sunset Finale: narrowboat sailing triumphantly past curled luminous octagon!
  const k = smooth(u);
  return {
    p: lerp3([6.0, 3.9, 16.4], [3.6, 3.6, 14.6], k),
    l: lerp3([-3.2, 3.2, 0.4], [-3.0, 3.1, 0.8], k),
    f: 54, r: 0, fd: 16.5, ap: 4.5, near: 0.2,
  };
};
