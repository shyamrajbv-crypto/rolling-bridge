// HERO OBJECT: Heatherwick Studio's Rolling Bridge (Paddington Basin, London, 2004).
// Exact real-world ratios: 12.0m long x 1.46m wide, 8 triangular S355 steel segments (1 fixed + 7 moving),
// hardwood slatted iroko timber deck, stainless steel hinge pins, 14 hydraulic rams concealed in top joints/balustrades.
// Mathematically exact octagon kinematics: curl = 0 (flat 12m walkway) -> curl = 1 (closed 6m-circumference-style octagon resting on West bank!).
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { deckWoodTex } from './textures';

export const SEG_COUNT = 8;
export const SEG_LEN = 1.50;
export const BRIDGE_W = 1.48;
export const TRUSS_H = 1.24;
// Bank edge anchor: fixed bay spans x in [-6.10, -4.60]; hinge 1 at x = -4.60, y = 1.20!
export const BRIDGE_ROOT_X = -6.10;
export const BRIDGE_ROOT_Y = 1.20;
// Top side post leans inward toward each bay center by ~22.5 deg so at curl=1 (45 deg joint fold) adjacent posts meet flush!
const INSET_X = TRUSS_H * Math.tan(Math.PI / 8); // ~0.514 m inset from each end pin

// Compute joint positions & segment orientation for exact pin-to-pin hydraulic linkages in XY plane
export type SegFrame = {
  x0: number; y0: number;
  ang: number;
  x1: number; y1: number;
  tl: [number, number]; // top-left corner of bay (world XY relative to root)
  tr: [number, number]; // top-right corner of bay
};

export const computeBridgeKinematics = (curl: number): SegFrame[] => {
  const c = Math.max(0, Math.min(1, curl));
  const fold = c * (Math.PI / 4); // 0 -> 45 deg per movable joint!
  const frames: SegFrame[] = [];
  let cx = 0, cy = 0, ang = 0;
  for (let i = 0; i < SEG_COUNT; i++) {
    if (i > 0) ang += fold;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const x1 = cx + ca * SEG_LEN;
    const y1 = cy + sa * SEG_LEN;
    // Local coords -> world relative to root
    const toW = (lx: number, ly: number): [number, number] => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    frames.push({
      x0: cx, y0: cy, ang, x1, y1,
      tl: toW(INSET_X, TRUSS_H),
      tr: toW(SEG_LEN - INSET_X, TRUSS_H),
    });
    cx = x1; cy = y1;
  }
  return frames;
};

// Reusable cylinder oriented between two 2D points at given z
const RodBetween: React.FC<{
  a: [number, number]; b: [number, number]; z: number; r: number;
  mat: THREE.Material; castShadow?: boolean;
}> = ({ a, b, z, r, mat, castShadow = true }) => {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.max(0.001, Math.hypot(dx, dy));
  const ang = Math.atan2(dy, dx) - Math.PI / 2;
  return (
    <mesh position={[(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, z]} rotation={[0, 0, ang]} material={mat} castShadow={castShadow} receiveShadow>
      <cylinderGeometry args={[r, r, len, 10]} />
    </mesh>
  );
};

// Single segment steel truss, timber deck slats, handrails, bolts, pivot pins
const BridgeSegment: React.FC<{
  idx: number;
  frame: SegFrame;
  mats: BridgeMats;
  xray?: boolean;
}> = ({ idx, frame, mats, xray = false }) => {
  const hw = BRIDGE_W * 0.5;
  const slatCount = 7;
  const slatStep = (SEG_LEN - 0.14) / slatCount;

  return (
    <group position={[frame.x0, frame.y0, 0]} rotation={[0, 0, frame.ang]}>
      {/* Main lower longitudinal box girders (left & right rails under deck) */}
      {[-hw + 0.06, hw - 0.06].map((z, si) => (
        <group key={'g' + si}>
          <mesh position={[SEG_LEN * 0.5, 0.07, z]} material={mats.steel} castShadow={!xray} receiveShadow>
            <boxGeometry args={[SEG_LEN - 0.04, 0.14, 0.10]} />
          </mesh>
          {/* Steel flange bottom lip */}
          <mesh position={[SEG_LEN * 0.5, -0.005, z]} material={mats.steelDark} castShadow={!xray}>
            <boxGeometry args={[SEG_LEN - 0.06, 0.03, 0.13]} />
          </mesh>
          {/* Subtle yellow/black edge warning stripe on leading nose segment */}
          {idx === SEG_COUNT - 1 && !xray && (
            <mesh position={[SEG_LEN - 0.06, 0.08, z + (si === 0 ? -0.055 : 0.055)]} material={mats.hazard}>
              <boxGeometry args={[0.12, 0.10, 0.01]} />
            </mesh>
          )}
        </group>
      ))}

      {/* Transverse deck cross-beams underneath */}
      {[0.18, SEG_LEN * 0.5, SEG_LEN - 0.18].map((bx, bi) => (
        <mesh key={'cb' + bi} position={[bx, 0.05, 0]} material={mats.steelDark} castShadow={!xray}>
          <boxGeometry args={[0.07, 0.09, BRIDGE_W - 0.16]} />
        </mesh>
      ))}

      {/* Individual slatted oiled hardwood timber deck planks */}
      {Array.from({ length: slatCount }).map((_, si) => (
        <mesh
          key={'sl' + si}
          position={[0.07 + slatStep * (si + 0.5), 0.145, 0]}
          material={mats.wood}
          castShadow={!xray}
          receiveShadow
        >
          <boxGeometry args={[slatStep * 0.86, 0.042, BRIDGE_W - 0.18]} />
        </mesh>
      ))}

      {/* Edge stainless steel anti-slip trim strips */}
      {[-hw + 0.11, hw - 0.11].map((z, si) => (
        <mesh key={'tr' + si} position={[SEG_LEN * 0.5, 0.168, z]} material={mats.chrome}>
          <boxGeometry args={[SEG_LEN - 0.08, 0.014, 0.035]} />
        </mesh>
      ))}

      {/* Side Triangular Warren-Truss Steel Frames + Handrails (both sides!) */}
      {[-hw + 0.06, hw - 0.06].map((z, side) => {
        const a: [number, number] = [0.06, 0.14];
        const b: [number, number] = [INSET_X, TRUSS_H];
        const c: [number, number] = [SEG_LEN - INSET_X, TRUSS_H];
        const d: [number, number] = [SEG_LEN - 0.06, 0.14];
        return (
          <group key={'side' + side}>
            {/* Diagonal outer struts (hollow S355 steel tubes) */}
            <RodBetween a={a} b={b} z={z} r={0.042} mat={mats.steel} castShadow={!xray} />
            <RodBetween a={d} b={c} z={z} r={0.042} mat={mats.steel} castShadow={!xray} />
            {/* Internal diagonal Warren brace forming exact Heatherwick triangular look */}
            <RodBetween a={[SEG_LEN * 0.5, 0.14]} b={b} z={z} r={0.026} mat={mats.steelDark} castShadow={!xray} />
            <RodBetween a={[SEG_LEN * 0.5, 0.14]} b={c} z={z} r={0.026} mat={mats.steelDark} castShadow={!xray} />
            {/* Top rigid chord bar */}
            <RodBetween a={b} b={c} z={z} r={0.044} mat={mats.steel} castShadow={!xray} />
            {/* Brushed stainless top handrail offset slightly inboard */}
            <RodBetween a={[b[0], TRUSS_H + 0.045]} b={[c[0], TRUSS_H + 0.045]} z={z} r={0.022} mat={mats.chrome} castShadow={false} />
            {/* Concealed vertical hydraulic housing tube inside bay */}
            <RodBetween a={[b[0] + 0.03, 0.16]} b={[b[0] + 0.03, TRUSS_H - 0.06]} z={z} r={0.030} mat={xray ? mats.ramBodyX : mats.steelDark} castShadow={!xray} />
            <RodBetween a={[c[0] - 0.03, 0.16]} b={[c[0] - 0.03, TRUSS_H - 0.06]} z={z} r={0.030} mat={xray ? mats.ramBodyX : mats.steelDark} castShadow={!xray} />
            {/* Tension handrail wire cables */}
            {[0.46, 0.72, 0.98].map((hy, hi) => {
              const frac = (hy - 0.14) / (TRUSS_H - 0.14);
              const xl = 0.06 + frac * (INSET_X - 0.06);
              const xr = SEG_LEN - xl;
              return (
                <RodBetween key={'cw' + hi} a={[xl, hy]} b={[xr, hy]} z={z} r={0.008} mat={mats.chrome} castShadow={false} />
              );
            })}
            {/* Welded corner gusset plates */}
            {[b, c].map((pt, pi) => (
              <mesh key={'gp' + pi} position={[pt[0], pt[1], z]} rotation={[Math.PI / 2, 0, 0]} material={mats.steelDark}>
                <cylinderGeometry args={[0.062, 0.062, 0.11, 14]} />
              </mesh>
            ))}
            {/* Heavy stainless pivot knuckle at right hinge (except nose) */}
            {idx < SEG_COUNT - 1 && (
              <group position={[SEG_LEN, 0.06, z]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.steelDark} castShadow={!xray}>
                  <cylinderGeometry args={[0.088, 0.088, 0.14, 16]} />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
                  <cylinderGeometry args={[0.044, 0.044, 0.19, 14]} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}

      {/* Small recessed warm LED walkway markers */}
      {!xray && [-hw + 0.06, hw - 0.06].map((z, si) => (
        <mesh key={'led' + si} position={[SEG_LEN * 0.5, 0.19, z]} material={mats.led}>
          <boxGeometry args={[0.14, 0.018, 0.024]} />
        </mesh>
      ))}
    </group>
  );
};

// Pin-to-pin hydraulic actuator linking segment k's top-right corner to segment k+1's top-left corner (14 rams total = 7 joints x 2 sides!)
const HydraulicJoint: React.FC<{
  a: [number, number]; b: [number, number]; mats: BridgeMats; xray: boolean;
}> = ({ a, b, mats, xray }) => {
  const hw = BRIDGE_W * 0.5;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const dist = Math.max(0.05, Math.hypot(dx, dy));
  const ang = Math.atan2(dy, dx) - Math.PI / 2;
  const midX = (a[0] + b[0]) * 0.5;
  const midY = (a[1] + b[1]) * 0.5;
  // Barrel is fixed half length, chrome piston rod slides cleanly inside as dist changes!
  const barrelLen = Math.min(dist * 0.58, 0.46);
  const ux = dx / dist, uy = dy / dist;
  const barrelMid: [number, number] = [a[0] + ux * (barrelLen * 0.5), a[1] + uy * (barrelLen * 0.5)];
  const rodStart: [number, number] = [a[0] + ux * (barrelLen * 0.3), a[1] + uy * (barrelLen * 0.3)];

  return (
    <group>
      {[-hw + 0.06, hw - 0.06].map((z, si) => (
        <group key={'ram' + si}>
          {/* Hydraulic outer cylinder barrel */}
          <mesh position={[barrelMid[0], barrelMid[1], z]} rotation={[0, 0, ang]} material={xray ? mats.ramBodyX : mats.ramBody} castShadow={!xray}>
            <cylinderGeometry args={[0.044, 0.044, barrelLen, 14]} />
          </mesh>
          {/* Gleaming chrome extending piston rod */}
          <RodBetween a={rodStart} b={b} z={z} r={0.025} mat={xray ? mats.fluidGold : mats.chrome} castShadow={!xray} />
          {/* Top folding collar / brass hydraulic coupling */}
          <mesh position={[a[0] + ux * barrelLen, a[1] + uy * barrelLen, z]} rotation={[0, 0, ang]} material={mats.brass}>
            <cylinderGeometry args={[0.052, 0.052, 0.045, 12]} />
          </mesh>
          {/* End pin caps */}
          {[a, b].map((pt, pi) => (
            <mesh key={'pn' + pi} position={[pt[0], pt[1], z]} rotation={[Math.PI / 2, 0, 0]} material={mats.chrome}>
              <cylinderGeometry args={[0.028, 0.028, 0.14, 12]} />
            </mesh>
          ))}
          {/* X-ray golden pressurized oil feed glow */}
          {xray && (
            <mesh position={[midX, midY + 0.05, z]}>
              <sphereGeometry args={[0.036, 10, 10]} />
              <primitive object={mats.fluidGold} attach="material" />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

type BridgeMats = {
  steel: THREE.Material;
  steelDark: THREE.Material;
  chrome: THREE.Material;
  brass: THREE.Material;
  wood: THREE.Material;
  hazard: THREE.Material;
  led: THREE.Material;
  ramBody: THREE.Material;
  ramBodyX: THREE.Material;
  fluidGold: THREE.Material;
};

const useBridgeMats = (xray: boolean): BridgeMats => {
  return useMemo(() => {
    const wt = deckWoodTex(1, 1);
    if (xray) {
      return {
        steel: new THREE.MeshStandardMaterial({ color: '#56C2D7', emissive: '#2287A8', emissiveIntensity: 1.4, transparent: true, opacity: 0.42, roughness: 0.25, metalness: 0.5 }),
        steelDark: new THREE.MeshStandardMaterial({ color: '#39A7C2', emissive: '#166078', emissiveIntensity: 1.1, transparent: true, opacity: 0.55, wireframe: true }),
        chrome: new THREE.MeshStandardMaterial({ color: '#E8FAFF', emissive: '#7CE4FF', emissiveIntensity: 1.3, roughness: 0.15, metalness: 0.9 }),
        brass: new THREE.MeshStandardMaterial({ color: '#F6C84C', emissive: '#F6C84C', emissiveIntensity: 2.2, roughness: 0.2 }),
        wood: new THREE.MeshStandardMaterial({ color: '#276A82', emissive: '#184A5E', emissiveIntensity: 0.6, transparent: true, opacity: 0.35 }),
        hazard: new THREE.MeshStandardMaterial({ color: '#F95D4D', emissive: '#F95D4D', emissiveIntensity: 1.6 }),
        led: new THREE.MeshStandardMaterial({ color: '#63D584', emissive: '#63D584', emissiveIntensity: 3.0 }),
        ramBody: new THREE.MeshStandardMaterial({ color: '#1F3A4D', roughness: 0.3, metalness: 0.7 }),
        ramBodyX: new THREE.MeshStandardMaterial({ color: '#F95D4D', emissive: '#F95D4D', emissiveIntensity: 2.0, roughness: 0.2 }),
        fluidGold: new THREE.MeshStandardMaterial({ color: '#FFE066', emissive: '#FFBE2E', emissiveIntensity: 3.2, roughness: 0.15 }),
      };
    }
    return {
      steel: new THREE.MeshStandardMaterial({ color: '#5D6673', roughness: 0.38, metalness: 0.78 }),
      steelDark: new THREE.MeshStandardMaterial({ color: '#2F3640', roughness: 0.44, metalness: 0.72 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#E3E9F0', roughness: 0.14, metalness: 0.95 }),
      brass: new THREE.MeshStandardMaterial({ color: '#D4A53B', roughness: 0.26, metalness: 0.88 }),
      wood: new THREE.MeshStandardMaterial({ map: wt.map, bumpMap: wt.bump, bumpScale: 0.025, roughness: 0.68, metalness: 0.05 }),
      hazard: new THREE.MeshStandardMaterial({ color: '#E0A822', roughness: 0.55 }),
      led: new THREE.MeshStandardMaterial({ color: '#FFE2A6', emissive: '#FFB850', emissiveIntensity: 3.2 }),
      ramBody: new THREE.MeshStandardMaterial({ color: '#222A34', roughness: 0.32, metalness: 0.82 }),
      ramBodyX: new THREE.MeshStandardMaterial({ color: '#222A34', roughness: 0.32, metalness: 0.82 }),
      fluidGold: new THREE.MeshStandardMaterial({ color: '#F6C84C', emissive: '#F6C84C', emissiveIntensity: 2.0 }),
    };
  }, [xray]);
};

// Concrete abutment anchor pads on both sides of the canal inlet
export const BridgeAbutments: React.FC = () => {
  return (
    <group>
      {/* West fixed steel anchor plate & concrete plinth */}
      <group position={[-5.35, 1.16, 0]}>
        <mesh material={new THREE.MeshStandardMaterial({ color: '#8A8D91', roughness: 0.85 })} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.12, BRIDGE_W + 0.56]} />
        </mesh>
        {/* Anchor bolts */}
        {[-0.82, 0.82].map((bx) => [-0.84, 0.84].map((bz) => (
          <mesh key={`abw_${bx}_${bz}`} position={[bx, 0.08, bz]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 8]} />
            <meshStandardMaterial color="#3A3F47" metalness={0.85} roughness={0.3} />
          </mesh>
        )))}
      </group>
      {/* East landing apron & yellow-black rubber bumpers */}
      <group position={[5.35, 1.16, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.10, BRIDGE_W + 0.48]} />
          <meshStandardMaterial color="#7C8086" roughness={0.88} />
        </mesh>
        <mesh position={[-0.72, 0.055, 0]}>
          <boxGeometry args={[0.16, 0.03, BRIDGE_W + 0.3]} />
          <meshStandardMaterial color="#D9A828" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};

// Force arrow helper for X-ray cutaway
const ForceArrow: React.FC<{ pos: [number, number, number]; rotZ?: number; color: string; scale?: number }> = ({
  pos, rotZ = 0, color, scale = 1,
}) => (
  <group position={pos} rotation={[0, 0, rotZ]} scale={scale}>
    <mesh position={[0, -0.35, 0]}>
      <cylinderGeometry args={[0.065, 0.065, 0.72, 12]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.4} roughness={0.2} />
    </mesh>
    <mesh position={[0, 0.12, 0]}>
      <coneGeometry args={[0.18, 0.34, 14]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={2.6} roughness={0.2} />
    </mesh>
  </group>
);

export const RollingBridge: React.FC<{
  curl: number;
  xray?: boolean;
  pos?: [number, number, number];
  scale?: number;
}> = ({ curl, xray = false, pos = [BRIDGE_ROOT_X, BRIDGE_ROOT_Y, 0], scale = 1 }) => {
  const mats = useBridgeMats(xray);
  const frames = computeBridgeKinematics(curl);

  return (
    <group position={pos} scale={scale}>
      {frames.map((f, idx) => (
        <BridgeSegment key={'seg' + idx} idx={idx} frame={f} mats={mats} xray={xray} />
      ))}
      {/* 7 articulated hydraulic ram pairs = 14 rams linking consecutive top corners pin-to-pin! */}
      {frames.slice(0, -1).map((f, idx) => (
        <HydraulicJoint
          key={'hj' + idx}
          a={f.tr}
          b={frames[idx + 1].tl}
          mats={mats}
          xray={xray}
        />
      ))}
      {/* X-Ray Force Vector Arrows explaining how closing top joints lifts the deck */}
      {xray && (
        <group>
          <ForceArrow pos={[2.2, 3.25, 1.15]} rotZ={Math.PI * 0.45} color="#63D584" scale={1.15} />
          <ForceArrow pos={[4.3, 3.85, 1.15]} rotZ={Math.PI * 0.72} color="#63D584" scale={1.15} />
          <ForceArrow pos={[1.5, -0.55, 1.15]} rotZ={0} color="#F95D4D" scale={0.95} />
          <ForceArrow pos={[3.5, 0.55, 1.15]} rotZ={0.35} color="#F95D4D" scale={0.95} />
        </group>
      )}
    </group>
  );
};
