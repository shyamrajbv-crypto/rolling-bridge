// High-resolution procedural PBR texture plates + bump/roughness maps for London's Paddington Basin.
// Cached globally so every building & prop shares GPU textures cleanly without leaking memory.
import * as THREE from 'three';
import { clonePbr } from './assets';

const seeded = (s: number) => {
  let v = s % 2147483647;
  if (v <= 0) v += 2147483646;
  return () => { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; };
};

export type TexPair = { map: THREE.CanvasTexture; bump: THREE.CanvasTexture };
const CACHE = new Map<string, TexPair | THREE.CanvasTexture>();

const finish = (c: HTMLCanvasElement, rx = 1, ry = 1, srgb = true) => {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return t;
};

// 1. Flemish-bond Brick (Victorian Red Oxblood OR London Yellow Stock Brick)
export const brickTex = (variant: 'red' | 'yellow' | 'soot', rx = 2, ry = 2): TexPair => {
  const realKey = variant === 'yellow' ? 'brick_yellow' : 'brick_red';
  const real = clonePbr(realKey, rx, ry);
  if (real) return { map: real.map as THREE.CanvasTexture, bump: real.bump as THREE.CanvasTexture };
  const key = `brick_${variant}_${rx}_${ry}`;
  if (CACHE.has(key)) return CACHE.get(key) as TexPair;
  const W = 512, H = 512;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d')!, gb = b.getContext('2d')!;
  const rand = seeded(variant === 'red' ? 101 : variant === 'yellow' ? 202 : 303);

  // Mortar bed
  const mortar = variant === 'red' ? '#8C8175' : variant === 'yellow' ? '#9B9280' : '#6A625B';
  g.fillStyle = mortar; g.fillRect(0, 0, W, H);
  gb.fillStyle = '#2A2A2A'; gb.fillRect(0, 0, W, H);

  const rows = 16, rowH = H / rows, mort = 3;
  const palette = variant === 'red'
    ? ['#8E3B30', '#7E3128', '#9B4536', '#6F2A22', '#86382C', '#A14D3A']
    : variant === 'yellow'
      ? ['#C4A76E', '#B8985D', '#CCB37D', '#A78A54', '#BCA26B', '#9D8352']
      : ['#5D4942', '#6C544B', '#4F3E38', '#775B4F', '#55433D'];

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    let x = (r % 2) * -32;
    let flip = r % 2 === 0;
    while (x < W) {
      // Flemish bond alternates stretcher (64px) and header (32px)
      const bw = flip ? 64 : 32;
      flip = !flip;
      const baseCol = palette[Math.floor(rand() * palette.length)];
      const col = new THREE.Color(baseCol);
      col.offsetHSL((rand() - 0.5) * 0.02, (rand() - 0.5) * 0.08, (rand() - 0.5) * 0.07);
      const bx = x + mort * 0.5, by = y + mort * 0.5, w = bw - mort, h = rowH - mort;

      g.fillStyle = `#${col.getHexString()}`;
      g.fillRect(bx, by, w, h);

      // Subtle firing blotches & top edge highlight
      g.fillStyle = 'rgba(255,245,220,0.08)';
      g.fillRect(bx, by, w, 2);
      g.fillStyle = 'rgba(20,12,10,0.12)';
      g.fillRect(bx, by + h - 2, w, 2);
      for (let s = 0; s < 5; s++) {
        g.fillStyle = rand() > 0.5 ? 'rgba(0,0,0,0.09)' : 'rgba(255,230,200,0.06)';
        g.fillRect(bx + rand() * (w - 6), by + rand() * (h - 4), 4 + rand() * 8, 3 + rand() * 5);
      }

      const bv = Math.floor(175 + rand() * 65);
      gb.fillStyle = `rgb(${bv},${bv},${bv})`;
      gb.fillRect(bx + 1, by + 1, w - 2, h - 2);
      x += bw;
    }
  }
  // Subtle vertical rain weathering gradient
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(25,20,25,0.18)');
  grad.addColorStop(0.2, 'rgba(0,0,0,0)');
  grad.addColorStop(0.85, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(20,25,20,0.22)');
  g.fillStyle = grad; g.fillRect(0, 0, W, H);

  const pair = { map: finish(c, rx, ry, true), bump: finish(b, rx, ry, false) };
  CACHE.set(key, pair);
  return pair;
};

// 2. London Granite / Yorkstone Cobblestones
export const cobbleTex = (rx = 5, ry = 5): TexPair => {
  const real = clonePbr('cobble', rx, ry);
  if (real) return { map: real.map as THREE.CanvasTexture, bump: real.bump as THREE.CanvasTexture };
  const key = `cobble_${rx}_${ry}`;
  if (CACHE.has(key)) return CACHE.get(key) as TexPair;
  const W = 512, H = 512;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d')!, gb = b.getContext('2d')!;
  const rand = seeded(404);
  g.fillStyle = '#38383E'; g.fillRect(0, 0, W, H);
  gb.fillStyle = '#181818'; gb.fillRect(0, 0, W, H);

  const rows = 12, rowH = H / rows;
  const shades = ['#6E6C70', '#63626A', '#7A7673', '#5A5B62', '#827B74', '#69666E'];
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -28;
    const y = r * rowH;
    while (x < W) {
      const cw = 36 + Math.floor(rand() * 24);
      const col = new THREE.Color(shades[Math.floor(rand() * shades.length)]);
      col.offsetHSL((rand() - 0.5) * 0.03, (rand() - 0.5) * 0.05, (rand() - 0.5) * 0.08);
      const pad = 2.5;
      g.fillStyle = `#${col.getHexString()}`;
      g.beginPath(); g.roundRect(x + pad, y + pad, cw - pad * 2, rowH - pad * 2, 6); g.fill();
      g.fillStyle = 'rgba(255,250,240,0.12)';
      g.fillRect(x + pad + 4, y + pad + 2, cw - pad * 2 - 8, 4);

      const bv = Math.floor(170 + rand() * 75);
      gb.fillStyle = `rgb(${bv},${bv},${bv})`;
      gb.beginPath(); gb.roundRect(x + pad + 1, y + pad + 1, cw - pad * 2 - 2, rowH - pad * 2 - 2, 6); gb.fill();
      x += cw;
    }
  }
  const pair = { map: finish(c, rx, ry, true), bump: finish(b, rx, ry, false) };
  CACHE.set(key, pair);
  return pair;
};

// 3. Dressed Ashlar Canal Quay Stone (with optional dark mossy waterline band)
export const quayStoneTex = (rx = 6, ry = 1): TexPair => {
  const real = clonePbr('quay_stone', rx, ry);
  if (real) return { map: real.map as THREE.CanvasTexture, bump: real.bump as THREE.CanvasTexture };
  const key = `quay_${rx}_${ry}`;
  if (CACHE.has(key)) return CACHE.get(key) as TexPair;
  const W = 512, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d')!, gb = b.getContext('2d')!;
  const rand = seeded(505);
  g.fillStyle = '#3B3D38'; g.fillRect(0, 0, W, H);
  gb.fillStyle = '#202020'; gb.fillRect(0, 0, W, H);
  const rows = 5, rowH = H / rows;
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -48;
    while (x < W) {
      const bw = 72 + Math.floor(rand() * 44);
      const col = new THREE.Color(rand() > 0.5 ? '#7E7A70' : '#6F6D66');
      col.offsetHSL(0, 0, (rand() - 0.5) * 0.1);
      g.fillStyle = `#${col.getHexString()}`;
      g.fillRect(x + 2, r * rowH + 2, bw - 4, rowH - 4);
      gb.fillStyle = '#C8C8C8';
      gb.fillRect(x + 2, r * rowH + 2, bw - 4, rowH - 4);
      x += bw;
    }
  }
  // Wet green-black mossy tide mark along bottom half
  const moss = g.createLinearGradient(0, H * 0.42, 0, H);
  moss.addColorStop(0, 'rgba(38,52,32,0)');
  moss.addColorStop(0.45, 'rgba(38,56,30,0.48)');
  moss.addColorStop(1, 'rgba(18,28,20,0.86)');
  g.fillStyle = moss; g.fillRect(0, 0, W, H);
  const pair = { map: finish(c, rx, ry, true), bump: finish(b, rx, ry, false) };
  CACHE.set(key, pair);
  return pair;
};

// 4. Welsh Slate Roof Tiles
export const slateTex = (rx = 4, ry = 3): TexPair => {
  const real = clonePbr('slate', rx, ry);
  if (real) return { map: real.map as THREE.CanvasTexture, bump: real.bump as THREE.CanvasTexture };
  const key = `slate_${rx}_${ry}`;
  if (CACHE.has(key)) return CACHE.get(key) as TexPair;
  const W = 512, H = 512;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d')!, gb = b.getContext('2d')!;
  const rand = seeded(606);
  g.fillStyle = '#2A2F38'; g.fillRect(0, 0, W, H);
  gb.fillStyle = '#303030'; gb.fillRect(0, 0, W, H);
  const rows = 12, cols = 10, rh = H / rows, cw = W / cols;
  for (let r = 0; r < rows; r++) {
    const ox = (r % 2) * (cw * 0.5);
    for (let i = -1; i <= cols; i++) {
      const col = new THREE.Color(rand() > 0.3 ? '#3A4252' : '#464F5E');
      col.offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.08);
      g.fillStyle = `#${col.getHexString()}`;
      g.fillRect(i * cw + ox + 1, r * rh + 1, cw - 2, rh - 2);
      g.fillStyle = 'rgba(0,0,0,0.35)';
      g.fillRect(i * cw + ox, r * rh + rh - 4, cw, 4);
      const bv = Math.floor(145 + rand() * 80);
      gb.fillStyle = `rgb(${bv},${bv},${bv})`;
      gb.fillRect(i * cw + ox + 2, r * rh + 2, cw - 4, rh - 6);
    }
  }
  const pair = { map: finish(c, rx, ry, true), bump: finish(b, rx, ry, false) };
  CACHE.set(key, pair);
  return pair;
};

// 5. Oiled Hardwood Iroko Timber Decking (Rolling Bridge + benches)
export const deckWoodTex = (rx = 1, ry = 1): TexPair => {
  const real = clonePbr('deck_wood', rx, ry);
  if (real) return { map: real.map as THREE.CanvasTexture, bump: real.bump as THREE.CanvasTexture };
  const key = `deck_${rx}_${ry}`;
  if (CACHE.has(key)) return CACHE.get(key) as TexPair;
  const W = 512, H = 512;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d')!, gb = b.getContext('2d')!;
  const rand = seeded(707);
  g.fillStyle = '#382213'; g.fillRect(0, 0, W, H);
  gb.fillStyle = '#202020'; gb.fillRect(0, 0, W, H);
  const planks = 8, ph = H / planks;
  for (let p = 0; p < planks; p++) {
    const col = new THREE.Color(['#9B6435', '#A96F3B', '#8E5A2F', '#B27943'][p % 4]);
    col.offsetHSL(0, 0, (rand() - 0.5) * 0.08);
    g.fillStyle = `#${col.getHexString()}`;
    g.fillRect(0, p * ph + 3, W, ph - 6);
    gb.fillStyle = '#C8C8C8';
    gb.fillRect(0, p * ph + 3, W, ph - 6);
    // Grain streaks
    for (let s = 0; s < 16; s++) {
      g.fillStyle = rand() > 0.5 ? 'rgba(55,28,12,0.16)' : 'rgba(255,220,175,0.10)';
      g.fillRect(0, p * ph + 5 + rand() * (ph - 12), W, 2 + rand() * 3);
    }
    // Recessed bolt heads along plank ends
    for (const bx of [26, W - 26]) {
      g.fillStyle = '#302A26';
      g.beginPath(); g.arc(bx, p * ph + ph * 0.5, 4, 0, Math.PI * 2); g.fill();
    }
  }
  const pair = { map: finish(c, rx, ry, true), bump: finish(b, rx, ry, false) };
  CACHE.set(key, pair);
  return pair;
};

// 6. Modern Architectural Glass Curtain Wall (lit/dark office bays + blinds + mullions)
export const glassFacadeTex = (rx = 2, ry = 4, warmGlow = true): TexPair => {
  const key = `glass_${rx}_${ry}_${warmGlow}`;
  if (CACHE.has(key)) return CACHE.get(key) as TexPair;
  const W = 512, H = 512;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d')!, gb = b.getContext('2d')!;
  const rand = seeded(808);
  g.fillStyle = '#253140'; g.fillRect(0, 0, W, H);
  gb.fillStyle = '#FFFFFF'; gb.fillRect(0, 0, W, H);
  const cols = 6, rows = 4, cw = W / cols, rh = H / rows;
  for (let r = 0; r < rows; r++) {
    for (let i = 0; i < cols; i++) {
      const lit = rand() > 0.62;
      const grad = g.createLinearGradient(i * cw, r * rh, i * cw + cw, r * rh + rh);
      if (lit && warmGlow) {
        grad.addColorStop(0, '#F5D89B');
        grad.addColorStop(0.55, '#CFA86E');
        grad.addColorStop(1, '#58677E');
      } else {
        grad.addColorStop(0, rand() > 0.5 ? '#5E84A8' : '#4B6F91');
        grad.addColorStop(0.6, '#2F4863');
        grad.addColorStop(1, '#1E2D3F');
      }
      g.fillStyle = grad;
      g.fillRect(i * cw + 5, r * rh + 9, cw - 10, rh - 18);
      // Horizontal interior blinds suggestion
      if (rand() > 0.55) {
        g.fillStyle = 'rgba(20,30,45,0.28)';
        g.fillRect(i * cw + 5, r * rh + 9, cw - 10, (rh - 18) * (0.25 + rand() * 0.3));
      }
      // Subtle diagonal sky reflection glint
      g.fillStyle = 'rgba(220,240,255,0.12)';
      g.beginPath();
      g.moveTo(i * cw + 8, r * rh + rh - 12);
      g.lineTo(i * cw + cw * 0.55, r * rh + 12);
      g.lineTo(i * cw + cw * 0.72, r * rh + 12);
      g.lineTo(i * cw + cw * 0.25, r * rh + rh - 12);
      g.closePath(); g.fill();
      // Floor slab spandrel band
      g.fillStyle = '#364354';
      g.fillRect(i * cw, r * rh, cw, 10);
      g.fillRect(i * cw, r * rh + rh - 6, cw, 6);
      // Mullion recess in bump
      gb.fillStyle = '#606060';
      gb.fillRect(i * cw + 5, r * rh + 9, cw - 10, rh - 18);
    }
  }
  const pair = { map: finish(c, rx, ry, true), bump: finish(b, rx, ry, false) };
  CACHE.set(key, pair);
  return pair;
};

// 7. Striped Café Awning Canvas
export const awningTex = (stripeA = '#7E222B', stripeB = '#F4ECDC', rx = 4): THREE.CanvasTexture => {
  const key = `awning_${stripeA}_${stripeB}_${rx}`;
  if (CACHE.has(key)) return CACHE.get(key) as THREE.CanvasTexture;
  const W = 256, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const stripes = 8, sw = W / stripes;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 === 0 ? stripeA : stripeB;
    g.fillRect(i * sw, 0, sw, H);
  }
  // Subtle canvas weave darkening at hem
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, 'rgba(0,0,0,0.12)');
  gr.addColorStop(0.5, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,0.22)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const t = finish(c, rx, 1, true);
  CACHE.set(key, t);
  return t;
};

// 8. Glossy Checkered Ceramic Floor (Workshop Analogy S5A)
export const checkerTileTex = (rx = 4, ry = 4): TexPair => {
  const key = `checker_${rx}_${ry}`;
  if (CACHE.has(key)) return CACHE.get(key) as TexPair;
  const W = 512, H = 512;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d')!, gb = b.getContext('2d')!;
  const N = 4, s = W / N;
  g.fillStyle = '#383A40'; g.fillRect(0, 0, W, H);
  gb.fillStyle = '#303030'; gb.fillRect(0, 0, W, H);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      g.fillStyle = (x + y) % 2 === 0 ? '#ECE4D4' : '#404A59';
      g.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
      gb.fillStyle = '#E0E0E0';
      gb.fillRect(x * s + 4, y * s + 4, s - 8, s - 8);
    }
  }
  const pair = { map: finish(c, rx, ry, true), bump: finish(b, rx, ry, false) };
  CACHE.set(key, pair);
  return pair;
};

// 9. Painted Vintage Signage Canvas Generator (for authentic warehouse/pub signs!)
export const signTex = (
  title: string,
  subtitle = '',
  bg = '#1D2936',
  fg = '#F2DCA6',
  border = '#D6AE5C',
  w = 512,
  h = 128,
): THREE.CanvasTexture => {
  const key = `sign_${title}_${subtitle}_${bg}_${fg}_${w}_${h}`;
  if (CACHE.has(key)) return CACHE.get(key) as THREE.CanvasTexture;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = border; g.lineWidth = 8;
  g.strokeRect(10, 10, w - 20, h - 20);
  g.lineWidth = 2; g.strokeRect(20, 20, w - 40, h - 40);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${subtitle ? 44 : 52}px Georgia, serif`;
  g.fillText(title, w / 2, subtitle ? h * 0.41 : h * 0.52);
  if (subtitle) {
    g.font = '700 22px sans-serif';
    g.fillStyle = border;
    g.fillText(subtitle, w / 2, h * 0.72);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  CACHE.set(key, t);
  return t;
};

// 10. Subway Wall Tile (Workshop Analogy S5A)
export const subwayTileTex = (rx = 4, ry = 2): TexPair => {
  const key = `subway_${rx}_${ry}`;
  if (CACHE.has(key)) return CACHE.get(key) as TexPair;
  const W = 512, H = 256;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d')!, gb = b.getContext('2d')!;
  g.fillStyle = '#B8BDBB'; g.fillRect(0, 0, W, H);
  gb.fillStyle = '#303030'; gb.fillRect(0, 0, W, H);
  const rows = 6, cols = 6, rh = H / rows, cw = W / cols;
  for (let r = 0; r < rows; r++) {
    const ox = (r % 2) * (cw / 2);
    for (let i = -1; i <= cols; i++) {
      g.fillStyle = '#F3F1E8';
      g.fillRect(i * cw + ox + 2, r * rh + 2, cw - 4, rh - 4);
      gb.fillStyle = '#E5E5E5';
      gb.fillRect(i * cw + ox + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }
  const pair = { map: finish(c, rx, ry, true), bump: finish(b, rx, ry, false) };
  CACHE.set(key, pair);
  return pair;
};
