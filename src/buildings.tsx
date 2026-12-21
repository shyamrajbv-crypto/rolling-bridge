// ULTRA-DETAILED MULTI-PART LONDON PADDINGTON BASIN ARCHITECTURE (ZERO plain boxes!).
// Every building features recessed multi-pane windows, stone sills/keystones, pilasters, cornices,
// slate roofs with ridge caps & dormers, terracotta chimney pots, drainpipes, hoist beams, awnings, signage & lanterns.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { brickTex, slateTex, glassFacadeTex, awningTex, signTex } from './textures';

// Reusable recessed arched Victorian window with stone sill, keystone arch, cast-iron mullions & warm/cool pane
const ArchedWindow: React.FC<{
  pos: [number, number, number];
  rotY?: number;
  w?: number;
  h?: number;
  lit?: boolean;
  nightGlow?: number;
}> = ({ pos, rotY = 0, w = 1.32, h = 2.05, lit = false, nightGlow = 0 }) => {
  const glow = lit ? Math.max(0.95, 1.8 * nightGlow) : nightGlow * 0.65;
  const glassCol = lit ? '#F7D28B' : '#3C546E';
  const glassEm = lit ? '#F2B254' : '#26384E';
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* Dark recessed backing */}
      <mesh position={[0, 0, -0.08]}>
        <boxGeometry args={[w, h, 0.14]} />
        <meshStandardMaterial color="#232229" roughness={0.9} />
      </mesh>
      {/* Glazing pane */}
      <mesh position={[0, -0.06, -0.01]}>
        <planeGeometry args={[w - 0.12, h - 0.16]} />
        <meshStandardMaterial
          color={glassCol}
          emissive={glassEm}
          emissiveIntensity={glow}
          roughness={0.14}
          metalness={0.45}
        />
      </mesh>
      {/* Cast-iron outer frame & cross mullions */}
      {[-w * 0.5 + 0.05, 0, w * 0.5 - 0.05].map((mx, i) => (
        <mesh key={'vm' + i} position={[mx, -0.04, 0.025]}>
          <boxGeometry args={[0.06, h - 0.08, 0.06]} />
          <meshStandardMaterial color="#2A2D33" roughness={0.5} metalness={0.6} />
        </mesh>
      ))}
      {[-h * 0.25, h * 0.12, h * 0.42].map((my, i) => (
        <mesh key={'hm' + i} position={[0, my, 0.025]}>
          <boxGeometry args={[w - 0.04, 0.055, 0.06]} />
          <meshStandardMaterial color="#2A2D33" roughness={0.5} metalness={0.6} />
        </mesh>
      ))}
      {/* Projecting dressed stone sill */}
      <mesh position={[0, -h * 0.5 - 0.06, 0.09]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.22, 0.14, 0.24]} />
        <meshStandardMaterial color="#BEB5A4" roughness={0.85} />
      </mesh>
      {/* Segmental brick/stone lintel arch + center keystone */}
      <mesh position={[0, h * 0.5 + 0.07, 0.07]} castShadow>
        <boxGeometry args={[w + 0.18, 0.22, 0.18]} />
        <meshStandardMaterial color="#C8BFA9" roughness={0.82} />
      </mesh>
      <mesh position={[0, h * 0.5 + 0.13, 0.12]}>
        <boxGeometry args={[0.24, 0.30, 0.14]} />
        <meshStandardMaterial color="#D8CEBA" roughness={0.78} />
      </mesh>
    </group>
  );
};

// Reusable Victorian multi-pot brick chimney stack
const ChimneyStack: React.FC<{ pos: [number, number, number]; pots?: number; h?: number }> = ({
  pos, pots = 3, h = 2.4,
}) => (
  <group position={pos}>
    <mesh position={[0, h * 0.5, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.92, h, 0.58 + pots * 0.44]} />
      <meshStandardMaterial color="#7C342B" roughness={0.88} />
    </mesh>
    {/* Corbelled stone cap */}
    <mesh position={[0, h + 0.12, 0]} castShadow>
      <boxGeometry args={[1.10, 0.24, 0.72 + pots * 0.44]} />
      <meshStandardMaterial color="#B5AA99" roughness={0.82} />
    </mesh>
    {/* Terracotta chimney pots */}
    {Array.from({ length: pots }).map((_, i) => {
      const pz = (i - (pots - 1) * 0.5) * 0.50;
      return (
        <group key={'pot' + i} position={[0, h + 0.52, pz]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.12, 0.16, 0.62, 10]} />
            <meshStandardMaterial color="#A84C35" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <cylinderGeometry args={[0.145, 0.145, 0.08, 10]} />
            <meshStandardMaterial color="#8A3D29" roughness={0.82} />
          </mesh>
        </group>
      );
    })}
  </group>
);

// Reusable dormer skylight roof window
const RoofDormer: React.FC<{ pos: [number, number, number]; rotY?: number; nightGlow?: number }> = ({
  pos, rotY = 0, nightGlow = 0,
}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh castShadow>
      <boxGeometry args={[1.38, 1.35, 1.45]} />
      <meshStandardMaterial color="#383E4A" roughness={0.75} />
    </mesh>
    {/* Pitched dormer mini-roof */}
    <mesh position={[0, 0.85, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[1.16, 0.72, 4]} />
      <meshStandardMaterial color="#2D333E" roughness={0.7} />
    </mesh>
    {/* Dormer front sash */}
    <mesh position={[0, -0.05, 0.735]}>
      <planeGeometry args={[0.92, 0.96]} />
      <meshStandardMaterial
        color="#F0CA82"
        emissive="#E8A944"
        emissiveIntensity={0.45 + nightGlow * 1.4}
        roughness={0.2}
      />
    </mesh>
    <mesh position={[0, -0.05, 0.76]}>
      <boxGeometry args={[0.05, 0.98, 0.04]} />
      <meshStandardMaterial color="#ECE6DA" roughness={0.5} />
    </mesh>
    <mesh position={[0, -0.05, 0.76]}>
      <boxGeometry args={[0.96, 0.05, 0.04]} />
      <meshStandardMaterial color="#ECE6DA" roughness={0.5} />
    </mesh>
  </group>
);

// Wall-mounted glowing Victorian coach lantern
export const WallLantern: React.FC<{ pos: [number, number, number]; rotY?: number; glow?: number }> = ({
  pos, rotY = 0, glow = 1.6,
}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {/* Wrought iron scroll bracket */}
    <mesh position={[0, 0, 0.18]}>
      <boxGeometry args={[0.05, 0.06, 0.40]} />
      <meshStandardMaterial color="#1F2229" metalness={0.8} roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.16, 0.05]}>
      <boxGeometry args={[0.14, 0.36, 0.05]} />
      <meshStandardMaterial color="#1F2229" metalness={0.8} roughness={0.38} />
    </mesh>
    {/* Lantern glass body */}
    <mesh position={[0, -0.08, 0.36]}>
      <cylinderGeometry args={[0.13, 0.09, 0.28, 6]} />
      <meshStandardMaterial color="#FFE6A8" emissive="#FFA63B" emissiveIntensity={glow * 2.4} roughness={0.1} />
    </mesh>
    {/* Lantern cap */}
    <mesh position={[0, 0.12, 0.36]}>
      <coneGeometry args={[0.16, 0.16, 6]} />
      <meshStandardMaterial color="#1A1D24" metalness={0.85} roughness={0.35} />
    </mesh>
  </group>
);

// Cast-iron rainwater downpipe with hopper head
const Downpipe: React.FC<{ pos: [number, number, number]; h: number }> = ({ pos, h }) => (
  <group position={pos}>
    <mesh position={[0, h * 0.5, 0]}>
      <cylinderGeometry args={[0.065, 0.065, h, 8]} />
      <meshStandardMaterial color="#252930" metalness={0.78} roughness={0.45} />
    </mesh>
    {/* Top funnel hopper */}
    <mesh position={[0, h - 0.18, 0]}>
      <cylinderGeometry args={[0.18, 0.09, 0.32, 6]} />
      <meshStandardMaterial color="#1E2128" metalness={0.82} roughness={0.4} />
    </mesh>
    {/* Wall collar straps */}
    {[0.2, 0.45, 0.72].map((frac, i) => (
      <mesh key={i} position={[0, h * frac, 0]}>
        <boxGeometry args={[0.18, 0.07, 0.16]} />
        <meshStandardMaterial color="#1D2026" metalness={0.8} roughness={0.4} />
      </mesh>
    ))}
  </group>
);

// 1. HERO VICTORIAN RED-BRICK CANAL WAREHOUSE ("GRAND UNION WHARF · 1884")
export const BrickWarehouse: React.FC<{
  pos: [number, number, number];
  rotY?: number;
  variant?: 'red' | 'yellow';
  signTitle?: string;
  signSub?: string;
  w?: number;
  d?: number;
  floors?: number;
  nightGlow?: number;
}> = ({
  pos,
  rotY = 0,
  variant = 'red',
  signTitle = 'GRAND UNION WHARF',
  signSub = 'ESTABLISHED 1884 · PADDINGTON',
  w = 18.0,
  d = 10.5,
  floors = 4,
  nightGlow = 0.5,
}) => {
  const { br, sl, sg } = useMemo(() => ({
    br: brickTex(variant, Math.round(w / 4.2), Math.round(floors * 0.9)),
    sl: slateTex(Math.round(w / 3.5), 2),
    sg: signTex(signTitle, signSub, variant === 'red' ? '#1C2634' : '#2E3B2B', '#F2DAA2', '#D4A84D', 640, 128),
  }), [variant, w, floors, signTitle, signSub]);

  const floorH = 3.25;
  const H = 1.0 + floors * floorH;
  const winCols = Math.max(4, Math.floor(w / 3.0));
  const winStep = (w - 2.4) / (winCols - 1);

  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* Chamfered dressed granite plinth base */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.34, 1.1, d + 0.34]} />
        <meshStandardMaterial color="#8A857C" roughness={0.86} />
      </mesh>
      {/* Main Flemish-bond brick masonry mass */}
      <mesh position={[0, 1.0 + (floors * floorH) * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, floors * floorH, d]} />
        <meshStandardMaterial map={br.map} bumpMap={br.bump} bumpScale={0.04} roughness={0.88} />
      </mesh>

      {/* Horizontal stone stringcourses between floors */}
      {[1, 2, floors].map((fl) => (
        <mesh key={'sc' + fl} position={[0, 1.0 + fl * floorH - 0.14, d * 0.5 + 0.08]} castShadow>
          <boxGeometry args={[w + 0.28, 0.24, 0.24]} />
          <meshStandardMaterial color="#C6BDA9" roughness={0.82} />
        </mesh>
      ))}
      {/* Projecting dentil cornice frieze along roofline */}
      <mesh position={[0, H + 0.22, 0]} castShadow>
        <boxGeometry args={[w + 0.58, 0.44, d + 0.58]} />
        <meshStandardMaterial color="#B5AC98" roughness={0.82} />
      </mesh>
      {/* Corner stone quoins */}
      {[-w * 0.5, w * 0.5].map((qx, qi) => (
        <group key={'q' + qi} position={[qx, 1.0, d * 0.5]}>
          {Array.from({ length: Math.floor(floors * 3.2) }).map((_, bi) => (
            <mesh key={bi} position={[0, bi * 0.96 + 0.45, 0.06]}>
              <boxGeometry args={[bi % 2 === 0 ? 0.52 : 0.34, 0.44, 0.18]} />
              <meshStandardMaterial color="#C0B6A2" roughness={0.84} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Vertical brick pilasters framing center hoist bay */}
      {[-1.55, 1.55].map((px, i) => (
        <mesh key={'pil' + i} position={[px, H * 0.5, d * 0.5 + 0.09]} castShadow>
          <boxGeometry args={[0.38, H - 0.6, 0.22]} />
          <meshStandardMaterial map={br.map} roughness={0.88} />
        </mesh>
      ))}

      {/* Recessed arched windows across all floors (skip center hoist bay!) */}
      {Array.from({ length: floors }).map((_, fl) =>
        Array.from({ length: winCols }).map((_, ci) => {
          const wx = -w * 0.5 + 1.2 + ci * winStep;
          if (Math.abs(wx) < 1.8) return null; // leave center for cargo loading doors!
          const lit = ((fl * 7 + ci * 13) % 5) === 0 || (fl === 0 && (ci % 2 === 0));
          return (
            <ArchedWindow
              key={`w_${fl}_${ci}`}
              pos={[wx, 1.0 + fl * floorH + floorH * 0.54, d * 0.5 + 0.02]}
              lit={lit}
              nightGlow={nightGlow}
              w={1.24}
              h={fl === 0 ? 2.15 : 1.85}
            />
          );
        })
      )}

      {/* Center bay ground & upper timber cargo loading doors */}
      {Array.from({ length: floors }).map((_, fl) => (
        <group key={'ld' + fl} position={[0, 1.0 + fl * floorH + (fl === 0 ? 1.45 : 1.32), d * 0.5 + 0.05]}>
          {/* Double planked green/brown cargo doors */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.05, fl === 0 ? 2.85 : 2.38, 0.14]} />
            <meshStandardMaterial color={variant === 'red' ? '#2B443B' : '#4E3728'} roughness={0.78} />
          </mesh>
          {/* Center vertical seam & iron strap hinges */}
          <mesh position={[0, 0, 0.08]}>
            <boxGeometry args={[0.06, fl === 0 ? 2.82 : 2.36, 0.04]} />
            <meshStandardMaterial color="#1A1D22" roughness={0.5} metalness={0.7} />
          </mesh>
          {[-0.62, 0.62].map((hy, hi) => (
            <mesh key={'sh' + hi} position={[-0.62, hy, 0.085]}>
              <boxGeometry args={[0.72, 0.09, 0.04]} />
              <meshStandardMaterial color="#1E2128" metalness={0.8} roughness={0.4} />
            </mesh>
          ))}
          {[-0.62, 0.62].map((hy, hi) => (
            <mesh key={'sh2' + hi} position={[0.62, hy, 0.085]}>
              <boxGeometry args={[0.72, 0.09, 0.04]} />
              <meshStandardMaterial color="#1E2128" metalness={0.8} roughness={0.4} />
            </mesh>
          ))}
          {/* Stone threshold ledge */}
          <mesh position={[0, -(fl === 0 ? 1.45 : 1.24), 0.14]}>
            <boxGeometry args={[2.35, 0.16, 0.30]} />
            <meshStandardMaterial color="#B5AC9A" roughness={0.84} />
          </mesh>
        </group>
      ))}

      {/* ICONIC PROJECTING CATHEAD PULLEY HOIST BEAM with rope & iron hook */}
      <group position={[0, H + 0.55, d * 0.5 + 0.05]}>
        <mesh position={[0, 0, 0.95]} castShadow>
          <boxGeometry args={[0.24, 0.24, 2.35]} />
          <meshStandardMaterial color="#2C2520" roughness={0.75} />
        </mesh>
        {/* Diagonal steel brace */}
        <mesh position={[0, -0.52, 0.55]} rotation={[-0.78, 0, 0]}>
          <boxGeometry args={[0.10, 0.10, 1.45]} />
          <meshStandardMaterial color="#22262C" metalness={0.8} roughness={0.4} />
        </mesh>
        {/* Pulley wheel */}
        <mesh position={[0, -0.22, 1.85]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.10, 16]} />
          <meshStandardMaterial color="#3A404A" metalness={0.82} roughness={0.38} />
        </mesh>
        {/* Hanging hemp rope & iron hook */}
        <mesh position={[0, -2.55, 1.85]}>
          <cylinderGeometry args={[0.025, 0.025, 4.5, 6]} />
          <meshStandardMaterial color="#9E825A" roughness={0.92} />
        </mesh>
        <mesh position={[0, -4.85, 1.85]}>
          <torusGeometry args={[0.11, 0.032, 8, 12, Math.PI * 1.4]} />
          <meshStandardMaterial color="#2A2E35" metalness={0.86} roughness={0.35} />
        </mesh>
      </group>

      {/* Painted vintage warehouse fascia signboard */}
      <mesh position={[0, 1.0 + floorH * 1.02 + 0.55, d * 0.5 + 0.18]} castShadow>
        <boxGeometry args={[7.4, 1.18, 0.14]} />
        <meshStandardMaterial map={sg} roughness={0.62} />
      </mesh>

      {/* Glowing wall coach lanterns beside ground cargo doors */}
      <WallLantern pos={[-1.75, 3.25, d * 0.5 + 0.04]} glow={0.7 + nightGlow * 1.4} />
      <WallLantern pos={[1.75, 3.25, d * 0.5 + 0.04]} glow={0.7 + nightGlow * 1.4} />

      {/* Vertical rainwater downpipes */}
      <Downpipe pos={[-w * 0.5 + 0.55, 0.2, d * 0.5 + 0.14]} h={H - 0.1} />
      <Downpipe pos={[w * 0.5 - 0.55, 0.2, d * 0.5 + 0.14]} h={H - 0.1} />

      {/* Pitched Welsh Slate Roof + ridge beam + dormers + chimney stacks */}
      <group position={[0, H + 0.42, 0]}>
        {/* Triangular gable roof volume using extruded prism */}
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[d * 0.54, d * 0.54, w + 0.5, 3, 1]} />
          <meshStandardMaterial map={sl.map} bumpMap={sl.bump} bumpScale={0.04} roughness={0.76} />
        </mesh>
        {/* Ridge cap beam */}
        <mesh position={[0, d * 0.54 * 0.88, 0]}>
          <boxGeometry args={[w + 0.56, 0.22, 0.34]} />
          <meshStandardMaterial color="#2C3038" roughness={0.68} />
        </mesh>
        {/* Dormer skylight windows along front pitch */}
        {[-w * 0.28, w * 0.28].map((dx, i) => (
          <RoofDormer key={'dm' + i} pos={[dx, 1.45, d * 0.27]} nightGlow={nightGlow} />
        ))}
        {/* Multi-pot brick chimneys */}
        <ChimneyStack pos={[-w * 0.42, 1.0, 0.4]} pots={3} h={3.6} />
        <ChimneyStack pos={[w * 0.42, 1.0, -0.4]} pots={3} h={3.6} />
      </group>
    </group>
  );
};

// 2. RED-BRICK CORNER CANAL PUB & CAFÉ ("THE IRON OCTAGON") WITH STRIPED AWNING
export const CanalPub: React.FC<{
  pos: [number, number, number];
  rotY?: number;
  title?: string;
  sub?: string;
  awningA?: string;
  shopCol?: string;
  nightGlow?: number;
}> = ({
  pos,
  rotY = 0,
  title = 'THE IRON OCTAGON',
  sub = 'CANAL PUB · COFFEE · ALES',
  awningA = '#7E222B',
  shopCol = '#1F3B36',
  nightGlow = 0.5,
}) => {
  const { br, sl, aw, sg } = useMemo(() => ({
    br: brickTex('red', 3, 2),
    sl: slateTex(4, 2),
    aw: awningTex(awningA, '#F4ECDC', 5),
    sg: signTex(title, sub, '#18242C', '#F7DCA0', '#CFA049', 640, 128),
  }), [awningA, title, sub]);
  const w = 14.5, d = 9.5, H = 10.6;

  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* Ground timber-panelled Victorian pub shopfront */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.14, 3.8, d + 0.14]} />
        <meshStandardMaterial color={shopCol} roughness={0.68} />
      </mesh>
      {/* Upper Flemish brick storeys */}
      <mesh position={[0, 3.8 + 3.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 6.8, d]} />
        <meshStandardMaterial map={br.map} bumpMap={br.bump} bumpScale={0.04} roughness={0.86} />
      </mesh>
      {/* Glowing shopfront bay windows */}
      {[-4.5, -1.6, 1.6, 4.5].map((wx, i) => (
        <group key={'sf' + i} position={[wx, 1.85, d * 0.5 + 0.08]}>
          <mesh>
            <planeGeometry args={[2.15, 2.25]} />
            <meshStandardMaterial
              color="#FFE2A3"
              emissive="#F5A840"
              emissiveIntensity={0.85 + nightGlow * 1.9}
              roughness={0.12}
            />
          </mesh>
          {/* Mullions */}
          <mesh position={[0, 0, 0.03]}>
            <boxGeometry args={[0.08, 2.28, 0.06]} />
            <meshStandardMaterial color={shopCol} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.45, 0.03]}>
            <boxGeometry args={[2.22, 0.08, 0.06]} />
            <meshStandardMaterial color={shopCol} roughness={0.5} />
          </mesh>
          {/* Lower wooden wainscot panel */}
          <mesh position={[0, -1.35, 0.06]}>
            <boxGeometry args={[2.3, 0.52, 0.14]} />
            <meshStandardMaterial color="#142925" roughness={0.7} />
          </mesh>
        </group>
      ))}
      {/* Pub fascia signboard above awning */}
      <mesh position={[0, 4.18, d * 0.5 + 0.24]} castShadow>
        <boxGeometry args={[9.2, 1.05, 0.16]} />
        <meshStandardMaterial map={sg} roughness={0.55} />
      </mesh>
      {/* Scalloped striped burgundy-cream canvas awning extending over café seating */}
      <group position={[0, 3.55, d * 0.5 + 1.25]}>
        <mesh rotation={[0.38, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[w - 0.6, 0.09, 2.65]} />
          <meshStandardMaterial map={aw} roughness={0.85} />
        </mesh>
        {/* Front awning valance flap */}
        <mesh position={[0, -0.56, 1.20]} castShadow>
          <boxGeometry args={[w - 0.6, 0.36, 0.05]} />
          <meshStandardMaterial map={aw} roughness={0.85} />
        </mesh>
        {/* Wrought iron awning support arms */}
        {[-6.2, -2.1, 2.1, 6.2].map((ax, i) => (
          <mesh key={'arm' + i} position={[ax, -0.35, -0.05]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[0.06, 0.06, 2.45]} />
            <meshStandardMaterial color="#1F2228" metalness={0.8} roughness={0.4} />
          </mesh>
        ))}
      </group>
      {/* Upper sash windows + overflowing flower boxes! */}
      {[1, 2].map((fl) =>
        [-4.9, -2.4, 0, 2.4, 4.9].map((wx, i) => (
          <group key={`ps_${fl}_${i}`}>
            <ArchedWindow
              pos={[wx, 3.8 + (fl - 1) * 3.1 + 1.65, d * 0.5 + 0.02]}
              w={1.25}
              h={1.85}
              lit={(fl + i) % 3 === 0}
              nightGlow={nightGlow}
            />
            {fl === 1 && (
              <group position={[wx, 4.38, d * 0.5 + 0.22]}>
                <mesh castShadow>
                  <boxGeometry args={[1.30, 0.28, 0.30]} />
                  <meshStandardMaterial color="#4D3527" roughness={0.85} />
                </mesh>
                {[-0.42, -0.14, 0.14, 0.42].map((fx, fi) => (
                  <mesh key={fi} position={[fx, 0.19, 0.02]}>
                    <sphereGeometry args={[0.14, 7, 7]} />
                    <meshStandardMaterial color={fi % 2 === 0 ? '#C93848' : '#3C7A47'} roughness={0.9} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        ))
      )}
      {/* Stone parapet cornice + mansard slate roof */}
      <mesh position={[0, H + 0.25, 0]} castShadow>
        <boxGeometry args={[w + 0.52, 0.5, d + 0.52]} />
        <meshStandardMaterial color="#C8BFAB" roughness={0.82} />
      </mesh>
      <mesh position={[0, H + 1.45, 0]} castShadow>
        <cylinderGeometry args={[d * 0.48, d * 0.62, 2.0, 4]} />
        <meshStandardMaterial map={sl.map} bumpMap={sl.bump} bumpScale={0.04} roughness={0.75} />
      </mesh>
      <RoofDormer pos={[-3.4, H + 1.25, d * 0.42]} nightGlow={nightGlow} />
      <RoofDormer pos={[3.4, H + 1.25, d * 0.42]} nightGlow={nightGlow} />
      <ChimneyStack pos={[-w * 0.42, H + 1.0, 0]} pots={2} h={2.8} />
      <ChimneyStack pos={[w * 0.42, H + 1.0, 0]} pots={2} h={2.8} />
      <WallLantern pos={[-6.8, 3.1, d * 0.5 + 0.08]} glow={0.9 + nightGlow * 1.4} />
      <WallLantern pos={[6.8, 3.1, d * 0.5 + 0.08]} glow={0.9 + nightGlow * 1.4} />
    </group>
  );
};

// 3. MODERN PADDINGTON GLASS & STEEL OFFICE TOWER (Architectural Contrast!)
export const GlassTower: React.FC<{
  pos: [number, number, number];
  w?: number;
  d?: number;
  h?: number;
  accent?: string;
  nightGlow?: number;
}> = ({ pos, w = 13.5, d = 12.5, h = 32.0, accent = '#3E5066', nightGlow = 0.5 }) => {
  const gl = useMemo(() => glassFacadeTex(3, 6, true), []);
  return (
    <group position={pos}>
      {/* Double-height colonnade lobby base */}
      <mesh position={[0, 2.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 4.8, d]} />
        <meshStandardMaterial color="#F2CC8A" emissive="#D99B42" emissiveIntensity={0.35 + nightGlow * 0.75} roughness={0.22} />
      </mesh>
      {/* Structural lobby columns */}
      {[-w * 0.46, -w * 0.22, 0, w * 0.22, w * 0.46].map((cx, i) => (
        <mesh key={'col' + i} position={[cx, 2.4, d * 0.5 + 0.14]} castShadow>
          <boxGeometry args={[0.56, 4.8, 0.45]} />
          <meshStandardMaterial color={accent} roughness={0.42} metalness={0.65} />
        </mesh>
      ))}
      {/* Main curtain-wall shaft */}
      <mesh position={[0, 4.8 + (h - 9.0) * 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 9.0, d]} />
        <meshStandardMaterial map={gl.map} bumpMap={gl.bump} bumpScale={0.05} roughness={0.18} metalness={0.78} />
      </mesh>
      {/* Protruding horizontal architectural aluminum fins / floor bands */}
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={'fin' + i} position={[0, 5.2 + i * ((h - 9.0) / 7), 0]}>
          <boxGeometry args={[w + 0.38, 0.30, d + 0.38]} />
          <meshStandardMaterial color={accent} roughness={0.36} metalness={0.75} />
        </mesh>
      ))}
      {/* Stepped upper penthouse setback + sky-garden terrace planters */}
      <group position={[0, h - 4.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[w * 0.76, 4.2, d * 0.76]} />
          <meshStandardMaterial map={gl.map} roughness={0.16} metalness={0.82} />
        </mesh>
        {/* Terrace green planters */}
        {[-w * 0.42, w * 0.42].map((px, i) => (
          <mesh key={'pl' + i} position={[px, 0.35, 0]}>
            <boxGeometry args={[1.0, 0.72, d * 0.86]} />
            <meshStandardMaterial color="#3E6E47" roughness={0.9} />
          </mesh>
        ))}
        {/* Rooftop HVAC chiller units */}
        <mesh position={[-2.0, 2.75, -1.0]} castShadow>
          <boxGeometry args={[2.8, 1.35, 2.2]} />
          <meshStandardMaterial color="#6D7785" roughness={0.55} metalness={0.5} />
        </mesh>
        <mesh position={[2.2, 2.6, 0.8]} castShadow>
          <boxGeometry args={[1.9, 1.05, 1.9]} />
          <meshStandardMaterial color="#586370" roughness={0.55} metalness={0.5} />
        </mesh>
        {/* Telecom mast + red aviation beacon */}
        <mesh position={[0, 5.4, 0]}>
          <cylinderGeometry args={[0.07, 0.14, 6.6, 8]} />
          <meshStandardMaterial color="#B5C0CC" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, 8.8, 0]}>
          <sphereGeometry args={[0.24, 10, 10]} />
          <meshStandardMaterial color="#FF4545" emissive="#FF2222" emissiveIntensity={3.5} />
        </mesh>
      </group>
    </group>
  );
};

// 4. ICONIC RED LONDON K6 TELEPHONE BOX
export const RedPhoneBox: React.FC<{ pos: [number, number, number]; rotY?: number; glow?: number }> = ({
  pos, rotY = 0, glow = 1.4,
}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {/* Concrete plinth */}
    <mesh position={[0, 0.08, 0]} receiveShadow>
      <boxGeometry args={[1.08, 0.16, 1.08]} />
      <meshStandardMaterial color="#6A6A6E" roughness={0.9} />
    </mesh>
    {/* Red cast-iron outer frame */}
    <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
      <boxGeometry args={[0.92, 2.18, 0.92]} />
      <meshStandardMaterial color="#B61C24" roughness={0.38} metalness={0.28} />
    </mesh>
    {/* Glowing warm interior glass core */}
    <mesh position={[0, 1.28, 0]}>
      <boxGeometry args={[0.72, 1.72, 0.94]} />
      <meshStandardMaterial color="#FFEAB8" emissive="#FFB85C" emissiveIntensity={0.6 + glow * 0.9} roughness={0.1} />
    </mesh>
    <mesh position={[0, 1.28, 0]}>
      <boxGeometry args={[0.94, 1.72, 0.72]} />
      <meshStandardMaterial color="#FFEAB8" emissive="#FFB85C" emissiveIntensity={0.6 + glow * 0.9} roughness={0.1} />
    </mesh>
    {/* Red window grid mullions on all 4 sides */}
    {[-0.22, 0.22].map((off, i) => (
      <group key={'mg' + i}>
        <mesh position={[off, 1.28, 0]}>
          <boxGeometry args={[0.045, 1.78, 0.96]} />
          <meshStandardMaterial color="#A81820" roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.28, off]}>
          <boxGeometry args={[0.96, 1.78, 0.045]} />
          <meshStandardMaterial color="#A81820" roughness={0.4} />
        </mesh>
      </group>
    ))}
    {[-0.5, 0, 0.5].map((my, i) => (
      <mesh key={'mh' + i} position={[0, 1.28 + my, 0]}>
        <boxGeometry args={[0.96, 0.045, 0.96]} />
        <meshStandardMaterial color="#A81820" roughness={0.4} />
      </mesh>
    ))}
    {/* White "TELEPHONE" header frieze */}
    <mesh position={[0, 2.26, 0]}>
      <boxGeometry args={[0.96, 0.16, 0.96]} />
      <meshStandardMaterial color="#F4F0E6" emissive="#FFF0CE" emissiveIntensity={0.4} />
    </mesh>
    {/* Classic domed K6 crown roof */}
    <mesh position={[0, 2.38, 0]} castShadow>
      <sphereGeometry args={[0.47, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
      <meshStandardMaterial color="#B61C24" roughness={0.36} metalness={0.28} />
    </mesh>
  </group>
);

// 5. BRIDGEKEEPER'S HYDRAULIC CONTROL KIOSK (with active lever & status beacon!)
export const ControlKiosk: React.FC<{
  pos: [number, number, number];
  leverDown?: boolean;
  beaconOn?: boolean;
}> = ({ pos, leverDown = false, beaconOn = false }) => {
  const sg = useMemo(() => signTex('HYDRAULIC CTRL', 'MAX 4.5 TONNES', '#16222E', '#F8D47C', '#56C2D7', 384, 96), []);
  return (
    <group position={pos}>
      {/* Steel base cabinet */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.15, 1.10, 0.92]} />
        <meshStandardMaterial color="#2C3542" roughness={0.44} metalness={0.78} />
      </mesh>
      {/* Chamfered hood & brass signage plaque */}
      <mesh position={[0, 1.18, 0]} castShadow>
        <boxGeometry args={[1.26, 0.18, 1.02]} />
        <meshStandardMaterial color="#1F2630" roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.88, 0.47]}>
        <planeGeometry args={[0.88, 0.22]} />
        <meshStandardMaterial map={sg} roughness={0.4} />
      </mesh>
      {/* Glowing control gauges panel on front */}
      <mesh position={[-0.22, 0.58, 0.47]}>
        <circleGeometry args={[0.09, 14]} />
        <meshStandardMaterial color="#E9F2E8" emissive={beaconOn ? '#63D584' : '#F5C838'} emissiveIntensity={1.6} />
      </mesh>
      {/* Big Red / Green activation button */}
      <mesh position={[0.18, 0.58, 0.49]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.08, 0.085, 0.07, 14]} />
        <meshStandardMaterial
          color={beaconOn ? '#63D584' : '#E83A3A'}
          emissive={beaconOn ? '#3FE070' : '#FF2E2E'}
          emissiveIntensity={2.8}
        />
      </mesh>
      {/* Mechanical Brass Control Lever */}
      <group position={[0.62, 0.72, 0.0]} rotation={[leverDown ? 0.65 : -0.42, 0, 0]}>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.025, 0.03, 0.56, 8]} />
          <meshStandardMaterial color="#D6A942" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.58, 0]}>
          <sphereGeometry args={[0.068, 12, 12]} />
          <meshStandardMaterial color={beaconOn ? '#63D584' : '#D93838'} roughness={0.3} />
        </mesh>
      </group>
      {/* Warning beacon lamp on top */}
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.22, 12]} />
        <meshStandardMaterial
          color={beaconOn ? '#FFC84A' : '#8A5A2A'}
          emissive="#FF9B24"
          emissiveIntensity={beaconOn ? 4.2 : 0.35}
        />
      </mesh>
    </group>
  );
};

// 6. Detailed Victorian Paddington Station Train Shed (radial wrought-iron glazed vaults, brick piers & clock tower!)
export const FarTrainShed: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const br = useMemo(() => brickTex('soot', 4, 2), []);
  return (
    <group position={pos}>
      {[-13.5, 0, 13.5].map((ox, i) => (
        <group key={'ts' + i} position={[ox, 0, 0]}>
          {/* Brick lower station facade */}
          <mesh position={[0, 4.4, 0]}>
            <boxGeometry args={[12.8, 8.8, 12.0]} />
            <meshStandardMaterial map={br.map} bumpMap={br.bump} bumpScale={0.04} roughness={0.88} />
          </mesh>
          {/* Arched masonry vault surround */}
          <mesh position={[0, 8.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[6.45, 6.45, 12.2, 24, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#38404E" roughness={0.72} metalness={0.5} />
          </mesh>
          {/* Recessed luminous iron-and-glass gable screen */}
          <mesh position={[0, 8.8, 6.16]}>
            <circleGeometry args={[5.55, 24, 0, Math.PI]} />
            <meshStandardMaterial color="#8FB0CF" emissive="#4E6D8C" emissiveIntensity={0.42} roughness={0.25} metalness={0.55} />
          </mesh>
          {/* Radial wrought-iron arch spokes */}
          {[-1.2, -0.8, -0.4, 0, 0.4, 0.8, 1.2].map((ang, ai) => (
            <mesh key={'rk' + ai} position={[Math.sin(ang) * 2.75, 8.8 + Math.cos(ang) * 2.75, 6.26]} rotation={[0, 0, -ang]}>
              <boxGeometry args={[0.14, 5.5, 0.14]} />
              <meshStandardMaterial color="#252A33" metalness={0.8} roughness={0.4} />
            </mesh>
          ))}
          {/* Concentric iron arch ring */}
          <mesh position={[0, 8.8, 6.27]}>
            <torusGeometry args={[3.4, 0.11, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#252A33" metalness={0.8} roughness={0.4} />
          </mesh>
          {/* Outer heavy iron rim arch */}
          <mesh position={[0, 8.8, 6.28]}>
            <torusGeometry args={[5.62, 0.22, 8, 26, Math.PI]} />
            <meshStandardMaterial color="#2C323D" metalness={0.8} roughness={0.42} />
          </mesh>
          {/* Vertical stone buttress pilasters between bays */}
          {[-6.4, 6.4].map((px, pi) => (
            <mesh key={'bp' + pi} position={[px, 5.2, 6.15]}>
              <boxGeometry args={[0.92, 10.4, 0.92]} />
              <meshStandardMaterial color="#9E9484" roughness={0.84} />
            </mesh>
          ))}
          {/* Horizontal stone cornice band */}
          <mesh position={[0, 8.85, 6.2]}>
            <boxGeometry args={[13.6, 0.42, 0.7]} />
            <meshStandardMaterial color="#B5AC9A" roughness={0.82} />
          </mesh>
          {/* Lower arched train tunnel openings */}
          {[-3.2, 3.2].map((ax, ai) => (
            <mesh key={'op' + ai} position={[ax, 2.8, 6.08]}>
              <boxGeometry args={[3.8, 5.2, 0.18]} />
              <meshStandardMaterial color="#1E242E" emissive="#E0A64A" emissiveIntensity={0.28} roughness={0.5} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Iconic Victorian Station Clock Tower rising between sheds */}
      <group position={[6.8, 0, -2.5]}>
        <mesh position={[0, 12.5, 0]}>
          <boxGeometry args={[4.4, 25.0, 4.4]} />
          <meshStandardMaterial map={br.map} bumpMap={br.bump} bumpScale={0.04} roughness={0.86} />
        </mesh>
        {/* Corner turrets & stone stringcourses */}
        {[12.0, 18.0, 22.8].map((sy, i) => (
          <mesh key={'ct' + i} position={[0, sy, 0]}>
            <boxGeometry args={[4.85, 0.42, 4.85]} />
            <meshStandardMaterial color="#C6BDA9" roughness={0.82} />
          </mesh>
        ))}
        {/* Glowing Clock Faces */}
        <mesh position={[0, 20.5, 2.26]}>
          <circleGeometry args={[1.38, 20]} />
          <meshStandardMaterial color="#FFF3CC" emissive="#FFD57A" emissiveIntensity={1.6} />
        </mesh>
        {/* Clock hands */}
        <mesh position={[0, 20.92, 2.30]}>
          <boxGeometry args={[0.12, 0.85, 0.06]} />
          <meshStandardMaterial color="#1E1C1E" />
        </mesh>
        <mesh position={[0.32, 20.5, 2.30]} rotation={[0, 0, Math.PI * 0.5]}>
          <boxGeometry args={[0.12, 0.65, 0.06]} />
          <meshStandardMaterial color="#1E1C1E" />
        </mesh>
        {/* Steep slate pyramid spire & finial */}
        <mesh position={[0, 28.2, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[3.45, 7.6, 4]} />
          <meshStandardMaterial color="#2E3644" roughness={0.7} />
        </mesh>
        <mesh position={[0, 32.6, 0]}>
          <cylinderGeometry args={[0.05, 0.11, 2.0, 8]} />
          <meshStandardMaterial color="#D4A640" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
      {/* Distant brick industrial chimneys */}
      <mesh position={[-25, 14, -4]}>
        <cylinderGeometry args={[1.05, 1.85, 28, 12]} />
        <meshStandardMaterial color="#584342" roughness={0.92} />
      </mesh>
      <mesh position={[28, 12, -6]}>
        <cylinderGeometry args={[0.9, 1.6, 24, 12]} />
        <meshStandardMaterial color="#4B4652" roughness={0.92} />
      </mesh>
    </group>
  );
};
