// Brand-new cast for "The Bridge That Walks Away" (London's Rolling Bridge).
// Ricks Clips 2D-in-3D billboard plan: flat ivory heads, #211C1E ink, crisp silhouettes, one hero marker!
import { CharSpec } from './draw';

const BASE = {
  eyes: 'half', mouth: 'line', brow: 0,
  armL: 0.28, armR: 0.28, legL: 0.05, legR: -0.05, bendL: 18, bendR: 18,
} as const;

// HERO: Bridge Engineer — ONLY character wearing the bright amber-gold safety cap!
export const ENGINEER: CharSpec = {
  ...BASE,
  coat: '#1E2A44',
  trousers: '#232833',
  accent: '#F0AE2D',
  outfit: 'uniform',
  hat: 'workcap',
  hatCol: '#F0AE2D',
  boots: true,
  headShape: 'egg',
  headTilt: 0.04,
  bodyShape: 'barrel',
  mustache: true,
  beard: '#3A2C22',
  beardStyle: 'stache',
};

// NARROWBOAT SKIPPER — Bottle-green fisherman coat & peaked captain cap
export const SKIPPER: CharSpec = {
  ...BASE,
  coat: '#234B3C',
  trousers: '#2A2E38',
  accent: '#D6A43A',
  outfit: 'oilskin',
  hat: 'peaked',
  hatCol: '#1A2633',
  boots: true,
  headShape: 'squircle',
  headTilt: -0.04,
  bodyShape: 'stout',
  mustache: true,
  beard: '#8C8B84',
  beardStyle: 'stache',
};

// CANAL CROWD TOURISTS (distinct saturated coats for staggered 0.4s jaw-drop wave!)
export const TOURIST_A: CharSpec = {
  ...BASE,
  coat: '#8A2B3C',
  trousers: '#2B303A',
  accent: '#E9D4B5',
  outfit: 'tweed',
  hat: 'bowler',
  hatCol: '#242229',
  boots: true,
  headShape: 'bean',
  headTilt: 0.03,
  bodyShape: 'bean',
};

export const TOURIST_B: CharSpec = {
  ...BASE,
  coat: '#28616E',
  trousers: '#262C36',
  accent: '#F39C38',
  outfit: 'tweed',
  hat: 'beanie',
  hatCol: '#D95D39',
  boots: true,
  headShape: 'egg',
  headTilt: -0.03,
  bodyShape: 'bean',
};

export const TOURIST_C: CharSpec = {
  ...BASE,
  coat: '#55663C',
  trousers: '#302F2C',
  accent: '#D9B675',
  outfit: 'tweed',
  hat: 'cap',
  hatCol: '#6E5A3E',
  boots: true,
  headShape: 'squircle',
  headTilt: 0.04,
  bodyShape: 'barrel',
};
