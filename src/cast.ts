// Acting & staging choreography for "The Bridge That Walks Away".
// Every foot sits squarely on its real surface (QUAY_Y = 1.15 on banks; boat deck on ROSE & CROWN).
// Shot numbers included in actor ids so lookmotion never blends across hard cuts.
import { CharSpec } from './draw';
import { ENGINEER, SKIPPER, TOURIST_A, TOURIST_B, TOURIST_C } from './chars';
import { V3, shotNo, boatPose } from './cues';
import { QUAY_Y } from './canal';

export type Actor = {
  id: string;
  spec: CharSpec;
  pos: V3;
  s?: number;
  pivot?: number;
  roll?: number;
  noShadow?: boolean;
  deck?: string;
  ground?: number;
};

const act = (t: number, at: number, wind = 0.28, hit = 0.14) => {
  if (t < at - wind) return 0;
  if (t < at) { const u = (t - (at - wind)) / wind; return -0.18 * (u * u); }
  const u = Math.min(1, (t - at) / hit);
  return 1 - Math.pow(1 - u, 3);
};

export const castAt = (t: number): Actor[] => {
  const n = shotNo(t);
  const boat = boatPose(t);

  // Interior cutaway & X-ray shots have zero cast (pure physical proof!)
  if (n === 6 || n === 7 || n === 8) return [];

  // S1 Hook: Engineer proudly standing on West quay foreground, 3 tourists watching the bridge begin to hint!
  if (n === 1) {
    return [
      {
        id: 'eng_1', pos: [-5.6, QUAY_Y, 3.0], s: 0.96,
        spec: { ...ENGINEER, eyes: 'half', mouth: 'smirk', brow: 0.18, headRot: -0.10, propR: 'scroll', armR: -0.35, armL: 0.32 },
      },
      {
        id: 'ta_1', pos: [-7.0, QUAY_Y, 4.2], s: 0.9,
        spec: { ...TOURIST_A, eyes: 'ring', mouth: 'o', brow: -0.5, headRot: 0.12, armL: -0.45, armR: 0.45 },
      },
      {
        id: 'tb_1', pos: [-5.7, QUAY_Y, 5.2], s: 0.9,
        spec: { ...TOURIST_B, eyes: 'dot', mouth: 'line', brow: -0.25, headRot: -0.06, look: 0.5 },
      },
      {
        id: 'tc_1', pos: [5.2, QUAY_Y, 2.8], s: 0.9,
        spec: { ...TOURIST_C, eyes: 'half', mouth: 'line', brow: 0.2, headRot: 0.08, look: -0.6 },
      },
    ];
  }

  // S2 Establishing: Skipper steering narrowboat up to flat bridge; tourists casually strolling
  if (n === 2) {
    return [
      {
        id: 'skip_2', pos: [boat.x, 1.56, boat.z - 4.15], s: 0.94, deck: 'boat',
        spec: { ...SKIPPER, eyes: 'half', mouth: 'squiggle', brow: 0.48, headRot: 0.08, armL: -0.22, armR: 0.32, propR: 'mug' },
      },
      {
        id: 'eng_2', pos: [-6.4, QUAY_Y, 3.2], s: 0.94,
        spec: { ...ENGINEER, eyes: 'dot', mouth: 'smirk', brow: -0.1, headRot: -0.08, propR: 'scroll' },
      },
      {
        id: 'ta_2', pos: [5.8, QUAY_Y, 2.8], s: 0.9,
        spec: { ...TOURIST_A, eyes: 'dot', mouth: 'line', brow: 0, look: -0.6 },
      },
    ];
  }

  // S3 Skipper glare & Swan gliding casually underneath flat bridge!
  if (n === 3) {
    return [
      {
        id: 'skip_3', pos: [boat.x, 1.56, boat.z + 3.4], s: 0.96, deck: 'boat',
        spec: { ...SKIPPER, eyes: 'half', mouth: 'squiggle', brow: 0.62, headRot: -0.14, look: -0.6, armR: -0.42, propR: 'mug', armL: 0.24 },
      },
      {
        id: 'eng_3', pos: [-5.8, QUAY_Y, 2.8], s: 0.94,
        spec: { ...ENGINEER, eyes: 'half', mouth: 'smirk', brow: 0.2, headRot: 0.1 },
      },
    ];
  }

  // S4A Engineer steps up to Hydraulic Control Kiosk & pulls brass lever on "push of a button"!
  if (n === 4) {
    const pull = act(t, 22.25, 0.35, 0.16);
    return [
      {
        id: 'eng_4', pos: [-6.75, QUAY_Y, -1.65], s: 1.0,
        spec: {
          ...ENGINEER,
          eyes: pull > 0.5 ? 'half' : 'dot',
          mouth: pull > 0.5 ? 'grin' : 'line',
          brow: pull > 0.5 ? 0.28 : -0.15,
          lean: -0.22 * pull,
          armL: -0.95 + 0.55 * pull,
          armR: 0.25,
          headRot: -0.12 * pull,
        },
      },
    ];
  }

  // S4B BIG PAYOFF: Bridge curls into full 6m octagon! Staggered 0.4s crowd shock wave!
  if (n === 5) {
    const shA = t > 24.5;
    const shB = t > 24.9;
    const shC = t > 25.3;
    return [
      {
        id: 'eng_5', pos: [-5.1, QUAY_Y, 2.25], s: 0.96,
        spec: { ...ENGINEER, eyes: 'half', mouth: 'grin', brow: -0.22, headRot: -0.16, propR: 'scroll', armR: -0.55 },
      },
      {
        id: 'ta_5', pos: [-8.0, QUAY_Y, 4.7], s: 0.92,
        spec: shA
          ? { ...TOURIST_A, eyes: 'ring', mouth: 'open', brow: -0.7, headRot: -0.24, armL: -1.45, armR: 1.45, sweat: true }
          : { ...TOURIST_A, eyes: 'dot', mouth: 'line', brow: 0, look: 0.4 },
      },
      {
        id: 'tb_5', pos: [-6.5, QUAY_Y, 5.2], s: 0.92,
        spec: shB
          ? { ...TOURIST_B, eyes: 'ring', mouth: 'open', brow: -0.68, headRot: 0.22, armL: -1.5, armR: 1.5, sweat: true }
          : { ...TOURIST_B, eyes: 'dot', mouth: 'line', brow: 0, look: 0.4 },
      },
      {
        id: 'tc_5', pos: [-5.0, QUAY_Y, 4.8], s: 0.92,
        spec: shC
          ? { ...TOURIST_C, eyes: 'ring', mouth: 'open', brow: -0.65, headRot: -0.20, armL: -1.35, armR: 1.35, sweat: true }
          : { ...TOURIST_C, eyes: 'half', mouth: 'line', brow: 0.2, look: -0.3 },
      },
      {
        id: 'skip_5', pos: [boat.x, 1.56, boat.z + 3.2], s: 0.95, deck: 'boat',
        spec: t > 25.8
          ? { ...SKIPPER, eyes: 'ring', mouth: 'o', brow: -0.7, headRot: 0.18, armL: -1.2, armR: 1.2, sweat: true }
          : { ...SKIPPER, eyes: 'dot', mouth: 'line', brow: 0.2 },
      },
    ];
  }

  // S7 Golden-Hour Sunset Finale: Boat sails through under glowing octagon, crowd cheering!
  return [
    {
      id: 'eng_7', pos: [-5.9, QUAY_Y, 4.1], s: 0.96,
      spec: { ...ENGINEER, eyes: 'arc', mouth: 'grin', brow: -0.25, headRot: -0.14, propR: 'mug', armR: -0.85, armL: 0.25 },
    },
    {
      id: 'ta_7', pos: [-7.6, QUAY_Y, 5.4], s: 0.92,
      spec: { ...TOURIST_A, eyes: 'arc', mouth: 'grin', brow: -0.2, headRot: 0.16, armL: -1.1, armR: 0.4 },
    },
    {
      id: 'tb_7', pos: [-4.9, QUAY_Y, 5.8], s: 0.90,
      spec: { ...TOURIST_B, eyes: 'dot', mouth: 'smile', brow: -0.2, headRot: -0.1 },
    },
    {
      id: 'skip_7', pos: [boat.x, 1.56, boat.z + 3.2], s: 0.95, deck: 'boat',
      spec: { ...SKIPPER, eyes: 'arc', mouth: 'grin', brow: -0.3, headRot: -0.18, armR: -1.3, armL: 0.35 },
    },
  ];
};
