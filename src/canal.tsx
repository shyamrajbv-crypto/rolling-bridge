// Grand Union Canal basin, stone ashlar quays, cobblestones, street furniture, Victorian lamp posts,
// multi-cluster London Plane trees, two ultra-detailed British narrowboats, and the 3D swan mascot!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { cobbleTex, quayStoneTex, deckWoodTex, awningTex } from './textures';
import { waveHeight, waveSlope } from './water';
import { ASSETS } from './assets';

let SMOKE_TEX: THREE.CanvasTexture | null = null;
const smokeTex = () => {
  if (SMOKE_TEX) return SMOKE_TEX;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(242,244,248,0.58)');
  gr.addColorStop(0.45, 'rgba(220,224,232,0.28)');
  gr.addColorStop(1, 'rgba(210,214,224,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  SMOKE_TEX = new THREE.CanvasTexture(c);
  return SMOKE_TEX;
};

export const QUAY_Y = 1.15;
export const CANAL_HALF_W = 4.6;

// Animated reflective canal water with gentle wave ripples + boat V-wake foam
export const CanalWater: React.FC<{ t: number; boatZ: number; boatX: number; swanZ: number }> = ({
  t, boatZ, boatX, swanZ,
}) => {
  const waterGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(CANAL_HALF_W * 2 + 0.6, 118, 28, 72);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  // Deterministically ripple vertices as a pure function of t
  useMemo(() => {
    const p = waterGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const y = Math.sin(x * 1.45 + t * 1.8) * 0.025 + Math.cos(z * 0.85 - t * 2.1) * 0.03 + Math.sin((x + z) * 0.55 + t * 1.2) * 0.018;
      p.setY(i, y);
    }
    p.needsUpdate = true;
    waterGeo.computeVertexNormals();
  }, [waterGeo, t]);

  return (
    <group>
      {/* Main canal surface */}
      <mesh geometry={waterGeo} position={[0, 0.0, -4]} receiveShadow>
        <meshStandardMaterial color="#183D47" roughness={0.14} metalness={0.58} envMapIntensity={1.25} />
      </mesh>
      {/* Subtle dark bed below so water never shows gaps */}
      <mesh position={[0, -0.95, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 120]} />
        <meshStandardMaterial color="#0A1A20" roughness={1} />
      </mesh>
      {/* Subtle elliptical ripple rings around narrowboat & swan (no stiff bars!) */}
      {[0, 1].map((ri) => {
        const ph = (t * 0.5 + ri * 0.5) % 1;
        return (
          <mesh key={'sr' + ri} position={[-1.5, 0.032, swanZ - 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38 + ph * 0.9, 0.44 + ph * 0.9, 28]} />
            <meshBasicMaterial color="#DCEFF5" transparent opacity={(1 - ph) * 0.28} depthWrite={false} />
          </mesh>
        );
      })}
      {[0, 1].map((ri) => {
        const ph = (t * 0.35 + ri * 0.5) % 1;
        return (
          <mesh key={'br' + ri} position={[boatX, 0.028, boatZ + 5.6]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.85 + ph * 1.4, 0.96 + ph * 1.4, 30]} />
            <meshBasicMaterial color="#D8ECF2" transparent opacity={(1 - ph) * 0.22} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// Dressed stone canal quay walls, granite coping, wet mossy waterline, cobble plaza & amphitheater steps
export const QuayBasin: React.FC = () => {
  const { cb, qs } = useMemo(() => ({
    cb: cobbleTex(12, 22),
    qs: quayStoneTex(16, 1),
  }), []);

  return (
    <group>
      {/* West Cobblestone Quay Plaza */}
      <mesh position={[-17.6, QUAY_Y - 0.15, -4]} receiveShadow>
        <boxGeometry args={[26.0, 0.3, 118]} />
        <meshStandardMaterial map={cb.map} bumpMap={cb.bump} bumpScale={0.04} roughness={0.78} />
      </mesh>
      {/* East Cobblestone Quay Plaza */}
      <mesh position={[17.6, QUAY_Y - 0.15, -4]} receiveShadow>
        <boxGeometry args={[26.0, 0.3, 118]} />
        <meshStandardMaterial map={cb.map} bumpMap={cb.bump} bumpScale={0.04} roughness={0.78} />
      </mesh>
      {/* Dressed ashlar quay vertical walls with mossy wet tide mark */}
      {[-CANAL_HALF_W, CANAL_HALF_W].map((qx, i) => (
        <group key={'qw' + i} position={[qx, 0, -4]}>
          <mesh position={[i === 0 ? -0.35 : 0.35, 0.08, 0]} receiveShadow>
            <boxGeometry args={[0.7, 2.15, 118]} />
            <meshStandardMaterial map={qs.map} bumpMap={qs.bump} bumpScale={0.05} roughness={0.86} />
          </mesh>
          {/* Granite coping curb stones along canal edge */}
          <mesh position={[i === 0 ? -0.22 : 0.22, QUAY_Y + 0.04, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.52, 0.10, 118]} />
            <meshStandardMaterial color="#ABA59B" roughness={0.72} />
          </mesh>
          {/* Hanging black rubber fender tires along quay wall */}
          {[-18, -10, -4.5, 4.5, 10, 18].map((tz, ti) => (
            <mesh key={'ft' + ti} position={[i === 0 ? 0.08 : -0.08, 0.42, tz + 4]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.26, 0.10, 8, 14]} />
              <meshStandardMaterial color="#1E2026" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Cast-iron safety ladder dipping into canal on West bank */}
      <group position={[-CANAL_HALF_W + 0.08, 0.55, 6.2]}>
        {[-0.22, 0.22].map((lz, i) => (
          <mesh key={i} position={[0, 0, lz]}>
            <cylinderGeometry args={[0.024, 0.024, 1.55, 8]} />
            <meshStandardMaterial color="#252830" metalness={0.8} roughness={0.4} />
          </mesh>
        ))}
        {[-0.4, -0.1, 0.2, 0.5].map((ly, i) => (
          <mesh key={'rg' + i} position={[0, ly, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.44, 8]} />
            <meshStandardMaterial color="#2A2D35" metalness={0.8} roughness={0.4} />
          </mesh>
        ))}
      </group>
      {/* Distant canal headwall & low arched footbridge silhouette closing off z=-40 */}
      <mesh position={[0, 0.9, -40]}>
        <boxGeometry args={[14, 2.2, 2.2]} />
        <meshStandardMaterial map={qs.map} roughness={0.88} />
      </mesh>
      <mesh position={[0, 2.1, -40]}>
        <boxGeometry args={[16, 0.28, 2.6]} />
        <meshStandardMaterial color="#7C766E" roughness={0.8} />
      </mesh>
    </group>
  );
};

// Ornate Victorian Cast-Iron Street Lamp (key glowing practical source in golden-hour S7!)
export const StreetLamp: React.FC<{ pos: [number, number, number]; glow?: number }> = ({
  pos, glow = 1.6,
}) => (
  <group position={pos}>
    {/* Fluted base plinth */}
    <mesh position={[0, 0.45, 0]} castShadow>
      <cylinderGeometry args={[0.14, 0.22, 0.9, 10]} />
      <meshStandardMaterial color="#1D2229" metalness={0.78} roughness={0.42} />
    </mesh>
    {/* Tapered column */}
    <mesh position={[0, 2.15, 0]} castShadow>
      <cylinderGeometry args={[0.055, 0.11, 2.65, 10]} />
      <meshStandardMaterial color="#1D2229" metalness={0.78} roughness={0.42} />
    </mesh>
    {/* Decorative ladder crossbar */}
    <mesh position={[0, 3.22, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.025, 0.025, 0.62, 8]} />
      <meshStandardMaterial color="#1D2229" metalness={0.82} roughness={0.38} />
    </mesh>
    {/* Hexagonal lantern housing */}
    <mesh position={[0, 3.68, 0]}>
      <cylinderGeometry args={[0.24, 0.15, 0.46, 6]} />
      <meshStandardMaterial color="#FFE8B0" emissive="#FFA83B" emissiveIntensity={glow * 2.8} roughness={0.1} />
    </mesh>
    {/* Lantern roof dome & finial */}
    <mesh position={[0, 4.02, 0]}>
      <coneGeometry args={[0.28, 0.26, 6]} />
      <meshStandardMaterial color="#1A1E24" metalness={0.85} roughness={0.35} />
    </mesh>
    <mesh position={[0, 4.2, 0]}>
      <sphereGeometry args={[0.05, 8, 8]} />
      <meshStandardMaterial color="#C8A045" metalness={0.9} roughness={0.25} />
    </mesh>
  </group>
);

// Cast-iron canal bollard with coiled hemp mooring rope
export const Bollard: React.FC<{ pos: [number, number, number]; rope?: boolean }> = ({ pos, rope = false }) => (
  <group position={pos}>
    <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.13, 0.17, 0.48, 12]} />
      <meshStandardMaterial color="#23262E" metalness={0.8} roughness={0.48} />
    </mesh>
    <mesh position={[0, 0.50, 0]} castShadow>
      <cylinderGeometry args={[0.19, 0.13, 0.10, 12]} />
      <meshStandardMaterial color="#1B1E24" metalness={0.84} roughness={0.44} />
    </mesh>
    {rope && (
      <mesh position={[0, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.17, 0.042, 8, 16]} />
        <meshStandardMaterial color="#B59668" roughness={0.92} />
      </mesh>
    )}
  </group>
);

// Wrought-iron safety railing segment along quay edge (gaps left clean around bridge!)
export const IronRailing: React.FC<{ pos: [number, number, number]; len: number; rotY?: number }> = ({
  pos, len, rotY = 0,
}) => {
  const posts = Math.max(2, Math.floor(len / 1.4));
  const bars = Math.max(4, Math.floor(len / 0.24));
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {/* Top & bottom horizontal rails */}
      <mesh position={[0, 0.96, 0]}>
        <boxGeometry args={[len, 0.055, 0.055]} />
        <meshStandardMaterial color="#1D2228" metalness={0.82} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[len, 0.045, 0.045]} />
        <meshStandardMaterial color="#1D2228" metalness={0.82} roughness={0.4} />
      </mesh>
      {/* End & mid heavy posts with spherical finials */}
      {Array.from({ length: posts }).map((_, i) => {
        const x = -len * 0.5 + (i / (posts - 1)) * len;
        return (
          <group key={'p' + i} position={[x, 0, 0]}>
            <mesh position={[0, 0.54, 0]} castShadow>
              <boxGeometry args={[0.07, 1.08, 0.07]} />
              <meshStandardMaterial color="#1A1E24" metalness={0.82} roughness={0.4} />
            </mesh>
            <mesh position={[0, 1.12, 0]}>
              <sphereGeometry args={[0.055, 8, 8]} />
              <meshStandardMaterial color="#C9A246" metalness={0.88} roughness={0.28} />
            </mesh>
          </group>
        );
      })}
      {/* Vertical pickets */}
      {Array.from({ length: bars }).map((_, i) => {
        const x = -len * 0.5 + (i / (bars - 1)) * len;
        return (
          <mesh key={'b' + i} position={[x, 0.57, 0]}>
            <cylinderGeometry args={[0.014, 0.014, 0.80, 6]} />
            <meshStandardMaterial color="#232830" metalness={0.8} roughness={0.45} />
          </mesh>
        );
      })}
    </group>
  );
};

// Slatted timber park bench with cast-iron armrests
export const ParkBench: React.FC<{ pos: [number, number, number]; rotY?: number }> = ({ pos, rotY = 0 }) => {
  const wd = useMemo(() => deckWoodTex(1, 1), []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {[-0.68, 0.68].map((lx, i) => (
        <mesh key={i} position={[lx, 0.25, 0]} castShadow>
          <boxGeometry args={[0.08, 0.50, 0.52]} />
          <meshStandardMaterial color="#1E2228" metalness={0.82} roughness={0.42} />
        </mesh>
      ))}
      <mesh position={[0, 0.44, 0.04]} castShadow receiveShadow>
        <boxGeometry args={[1.64, 0.065, 0.44]} />
        <meshStandardMaterial map={wd.map} roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.78, -0.18]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.64, 0.42, 0.06]} />
        <meshStandardMaterial map={wd.map} roughness={0.72} />
      </mesh>
    </group>
  );
};

// Outdoor Canal Café Bistro Table, Chairs, Teacups & Striped Umbrella
export const BistroSet: React.FC<{ pos: [number, number, number]; umbrella?: boolean }> = ({ pos, umbrella = true }) => {
  const aw = useMemo(() => awningTex('#7E222B', '#F4ECDC', 6), []);
  return (
    <group position={pos}>
      <mesh position={[0, 0.36, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.16, 0.72, 10]} />
        <meshStandardMaterial color="#1E2228" metalness={0.82} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.56, 0.56, 0.05, 18]} />
        <meshStandardMaterial color="#ECE6D8" roughness={0.32} />
      </mesh>
      {/* Tiny porcelain teacups */}
      {[-0.22, 0.20].map((tx, i) => (
        <mesh key={i} position={[tx, 0.81, i === 0 ? 0.12 : -0.10]}>
          <cylinderGeometry args={[0.05, 0.04, 0.08, 10]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.2} />
        </mesh>
      ))}
      {/* Two bentwood café chairs */}
      {[-0.78, 0.78].map((cx, i) => (
        <group key={'ch' + i} position={[cx, 0, 0]} rotation={[0, i === 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.045, 12]} />
            <meshStandardMaterial color="#5A3924" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.03, 0.16, 0.44, 8]} />
            <meshStandardMaterial color="#1E2228" metalness={0.8} roughness={0.42} />
          </mesh>
          <mesh position={[0, 0.72, -0.20]}>
            <boxGeometry args={[0.38, 0.36, 0.04]} />
            <meshStandardMaterial color="#5A3924" roughness={0.72} />
          </mesh>
        </group>
      ))}
      {umbrella && (
        <group>
          <mesh position={[0, 1.55, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 1.65, 8]} />
            <meshStandardMaterial color="#4A3625" roughness={0.7} />
          </mesh>
          <mesh position={[0, 2.38, 0]} castShadow>
            <coneGeometry args={[1.38, 0.52, 8]} />
            <meshStandardMaterial map={aw} roughness={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// Layered botanical London Plane Tree (rich multi-tuft foliage canopy — NOT smooth blobs!)
export const LondonPlaneTree: React.FC<{ pos: [number, number, number]; scale?: number }> = ({
  pos, scale = 1,
}) => {
  const tufts: [number, number, number, number, string][] = [
    // Deep shaded lower interior foliage
    [0, 4.05, 0, 0.85, '#2E562A'], [-0.65, 3.85, 0.35, 0.72, '#2B4E26'], [0.68, 3.82, -0.35, 0.76, '#325A2C'],
    // Mid textured leaf tufts (16 angled clusters)
    [-1.18, 4.15, 0.25, 0.56, '#467338'], [-0.95, 4.55, 0.68, 0.52, '#538240'], [-0.42, 4.1, 1.05, 0.54, '#3D6832'],
    [0.28, 4.02, 1.12, 0.50, '#4F7E3D'], [0.95, 4.2, 0.78, 0.56, '#3F6B33'], [1.22, 4.35, 0.08, 0.54, '#568642'],
    [0.88, 4.45, -0.82, 0.55, '#38622E'], [0.22, 4.25, -1.08, 0.58, '#4B783A'], [-0.55, 4.3, -0.95, 0.56, '#3A642F'],
    [-1.08, 4.4, -0.45, 0.52, '#4E7C3C'], [-0.62, 4.95, 0.28, 0.55, '#5C8E46'], [0.42, 4.92, 0.45, 0.58, '#65984C'],
    [0.72, 4.88, -0.28, 0.52, '#4D7B3B'], [-0.15, 5.05, -0.62, 0.56, '#477438'], [0.08, 5.38, 0.12, 0.58, '#72A456'],
    [-0.48, 5.32, -0.18, 0.48, '#63944A'], [0.52, 5.25, 0.02, 0.46, '#6B9C50'], [-0.12, 5.65, -0.1, 0.42, '#7BAD5E'],
    // Outer lively accent twigs
    [-1.38, 4.55, 0.52, 0.34, '#609248'], [1.35, 4.72, 0.38, 0.34, '#6FA254'], [0.15, 5.82, 0.22, 0.30, '#82B565'],
  ];
  return (
    <group position={pos} scale={scale}>
      {/* Cast-iron square tree grate */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[1.45, 0.04, 1.45]} />
        <meshStandardMaterial color="#2C3038" roughness={0.8} metalness={0.5} />
      </mesh>
      {/* Tapered mottled bark trunk + forked boughs */}
      <mesh position={[0, 1.9, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.29, 3.8, 10]} />
        <meshStandardMaterial color="#685645" roughness={0.94} />
      </mesh>
      <mesh position={[0.45, 3.15, 0.25]} rotation={[0.3, 0, -0.65]}>
        <cylinderGeometry args={[0.07, 0.13, 1.45, 8]} />
        <meshStandardMaterial color="#5A4B3C" roughness={0.92} />
      </mesh>
      <mesh position={[-0.42, 3.28, -0.22]} rotation={[-0.25, 0, 0.58]}>
        <cylinderGeometry args={[0.06, 0.12, 1.35, 8]} />
        <meshStandardMaterial color="#5A4B3C" roughness={0.92} />
      </mesh>
      {tufts.map(([lx, ly, lz, r, col], i) => (
        <mesh key={i} position={[lx, ly, lz]} rotation={[i * 0.7, i * 1.1, i * 0.4]} castShadow receiveShadow>
          <icosahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color={col} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
};

// Real CC0 Poly Haven oak barrel_03 + wooden shipping crates (quay storytelling props!)
export const CargoCluster: React.FC<{ pos: [number, number, number]; rotY?: number }> = ({ pos, rotY = 0 }) => {
  const barrel = useMemo(() => ASSETS?.models.barrel_03?.clone() ?? null, []);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      {barrel ? (
        <primitive object={barrel} position={[-0.38, 0, 0]} scale={1.1} />
      ) : (
        <mesh position={[-0.38, 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.25, 0.84, 12]} />
          <meshStandardMaterial color="#7C5131" roughness={0.86} />
        </mesh>
      )}
      <mesh position={[0.38, 0.34, 0.14]} rotation={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.68, 0.72]} />
        <meshStandardMaterial color="#A88254" roughness={0.86} />
      </mesh>
      <mesh position={[0.28, 0.88, -0.05]} rotation={[0, -0.45, 0]} castShadow>
        <boxGeometry args={[0.48, 0.42, 0.48]} />
        <meshStandardMaterial color="#916D43" roughness={0.88} />
      </mesh>
    </group>
  );
};

// Terracotta/wood Flower Planter Box (uses real CC0 Poly Haven planter_box_01!)
export const Planter: React.FC<{ pos: [number, number, number] }> = ({ pos }) => {
  const realPlanter = useMemo(() => ASSETS?.models.planter_box_01?.clone() ?? null, []);
  if (realPlanter) {
    return (
      <group position={pos}>
        <primitive object={realPlanter} scale={1.15} />
      </group>
    );
  }
  return (
    <group position={pos}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.56, 0.58]} />
        <meshStandardMaterial color="#A6553E" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[1.00, 0.08, 0.66]} />
        <meshStandardMaterial color="#B86047" roughness={0.84} />
      </mesh>
      {[-0.28, 0, 0.28].map((fx, i) => (
        <group key={i} position={[fx, 0.68, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.20, 8, 8]} />
            <meshStandardMaterial color={i === 1 ? '#4E8240' : '#3C6E36'} roughness={0.92} />
          </mesh>
          <mesh position={[0, 0.12, 0.08]}>
            <sphereGeometry args={[0.08, 7, 7]} />
            <meshStandardMaterial color={i === 0 ? '#D9435A' : i === 1 ? '#F2B830' : '#8A5CF0'} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// SCULPTED TRADITIONAL BRITISH NARROWBOAT (ZERO boxes! Smooth ExtrudeGeometry curved hull & bow,
// arched cabin roof, timber double bow doors, brass grab rails, recessed portholes, flower planters, steaming brass chimney!)
export const Narrowboat: React.FC<{
  pos: [number, number, number];
  rotY?: number;
  hullCol?: string;
  cabinCol?: string;
  trimCol?: string;
  t?: number;
  lampOn?: number;
}> = ({
  pos,
  rotY = 0,
  hullCol = '#193C32',
  cabinCol = '#1F4B3D',
  trimCol = '#E5B749',
  t = 0,
  lampOn = 0.6,
}) => {
  // Smooth tapered hull footprint (rounded stern -> parallel sides -> graceful pointed narrowboat bow!)
  const hullGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.88, -5.2);
    s.quadraticCurveTo(0, -5.75, 0.88, -5.2); // rounded cruiser stern
    s.lineTo(1.04, -4.1);
    s.lineTo(1.04, 3.6);
    s.quadraticCurveTo(1.02, 5.15, 0.0, 6.05); // pointed steel narrowboat bow!
    s.quadraticCurveTo(-1.02, 5.15, -1.04, 3.6);
    s.lineTo(-1.04, -4.1);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.72, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
    g.rotateX(Math.PI / 2);
    g.translate(0, 0.62, 0);
    return g;
  }, []);

  // Arched steel cabin cross-section extruded smoothly along length!
  const cabinGeo = useMemo(() => {
    const c = new THREE.Shape();
    c.moveTo(-0.92, 0);
    c.lineTo(0.92, 0);
    c.lineTo(0.86, 0.86);
    c.quadraticCurveTo(0, 1.18, -0.86, 0.86); // classic curved narrowboat roof crown!
    c.closePath();
    const g = new THREE.ExtrudeGeometry(c, { depth: 7.55, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    g.translate(0, 0.64, -4.15);
    return g;
  }, []);

  // Real physical wave heave, pitch & roll synced to the canal waves!
  const wh = waveHeight(pos[0], pos[2], t);
  const sl = waveSlope(pos[0], pos[2], t);
  return (
    <group position={[pos[0], pos[1] + wh, pos[2]]} rotation={[sl.dz * 0.48, rotY, -sl.dx * 0.48]}>
      {/* Tapered curved steel hull */}
      <mesh geometry={hullGeo} castShadow receiveShadow>
        <meshStandardMaterial color={hullCol} roughness={0.36} metalness={0.38} />
      </mesh>
      {/* Dark lower waterline rubbing band */}
      <mesh position={[0, 0.08, -0.15]}>
        <boxGeometry args={[2.12, 0.24, 8.2]} />
        <meshStandardMaterial color="#181A20" roughness={0.58} metalness={0.4} />
      </mesh>
      {/* Crimson gunwale stripe along parallel sides */}
      {[-1.06, 1.06].map((sx, i) => (
        <mesh key={'rs' + i} position={[sx, 0.52, -0.25]}>
          <boxGeometry args={[0.04, 0.09, 7.8]} />
          <meshStandardMaterial color="#9E2A2B" roughness={0.42} />
        </mesh>
      ))}
      {/* Sculpted curved-roof steel cabin */}
      <mesh geometry={cabinGeo} castShadow receiveShadow>
        <meshStandardMaterial color={cabinCol} roughness={0.32} metalness={0.34} />
      </mesh>
      {/* Recessed hardwood timber double bow doors with brass handles & oval window panes */}
      <group position={[0, 1.12, 3.43]}>
        <mesh castShadow>
          <boxGeometry args={[0.88, 0.86, 0.06]} />
          <meshStandardMaterial color="#6D3F22" roughness={0.62} />
        </mesh>
        <mesh position={[0, 0, 0.036]}>
          <boxGeometry args={[0.04, 0.84, 0.02]} />
          <meshStandardMaterial color="#231812" />
        </mesh>
        {[-0.22, 0.22].map((dx, i) => (
          <group key={'bd' + i} position={[dx, 0.14, 0.04]}>
            <mesh>
              <circleGeometry args={[0.10, 12]} />
              <meshStandardMaterial color="#FFE7A8" emissive="#FFB244" emissiveIntensity={0.6 + lampOn * 1.2} />
            </mesh>
            <mesh position={[i === 0 ? 0.13 : -0.13, -0.22, 0.01]}>
              <sphereGeometry args={[0.026, 8, 8]} />
              <meshStandardMaterial color="#D9AD46" metalness={0.9} roughness={0.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Gold coach-line trim stripes, brass roof grab-rails & recessed portholes! */}
      {[-0.90, 0.90].map((sx, si) => (
        <group key={'cs' + si}>
          <mesh position={[sx, 1.44, -0.38]}>
            <boxGeometry args={[0.03, 0.055, 7.35]} />
            <meshStandardMaterial color={trimCol} roughness={0.28} metalness={0.72} />
          </mesh>
          <mesh position={[sx + (si === 0 ? -0.02 : 0.02), 0.82, -0.38]}>
            <boxGeometry args={[0.03, 0.055, 7.35]} />
            <meshStandardMaterial color={trimCol} roughness={0.28} metalness={0.72} />
          </mesh>
          {/* Brass roof safety grab-rail */}
          <mesh position={[sx * 0.84, 1.66, -0.38]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.022, 0.022, 6.8, 8]} />
            <meshStandardMaterial color="#D8AD48" metalness={0.9} roughness={0.22} />
          </mesh>
          {/* Glowing brass-rimmed round portholes */}
          {[-2.8, -1.35, 0.1, 1.55, 2.7].map((pz, pi) => (
            <group key={'ph' + pi} position={[sx, 1.15, pz]} rotation={[0, Math.PI / 2, 0]}>
              <mesh>
                <torusGeometry args={[0.165, 0.032, 8, 16]} />
                <meshStandardMaterial color="#D9AD46" metalness={0.9} roughness={0.22} />
              </mesh>
              <mesh position={[0, 0, si === 0 ? -0.01 : 0.01]}>
                <circleGeometry args={[0.15, 16]} />
                <meshStandardMaterial
                  color="#FFE7A8"
                  emissive="#FFB244"
                  emissiveIntensity={0.6 + lampOn * 1.4}
                  roughness={0.12}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {/* Raised wooden pigeon-box roof skylight with glazed panes */}
      <group position={[0, 1.74, 0.65]}>
        <mesh castShadow>
          <boxGeometry args={[0.88, 0.22, 1.22]} />
          <meshStandardMaterial color="#7C4E28" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.68, 0.96]} />
          <meshStandardMaterial color="#FFE6A8" emissive="#FFB244" emissiveIntensity={0.45 + lampOn * 0.8} roughness={0.12} />
        </mesh>
      </group>
      {/* Polished brass stove chimney flue + soft feathered smoke sprites */}
      <group position={[-0.45, 1.98, 2.35]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.085, 0.095, 0.72, 12]} />
          <meshStandardMaterial color="#D8AD48" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <cylinderGeometry args={[0.12, 0.08, 0.12, 12]} />
          <meshStandardMaterial color="#B5892E" metalness={0.9} roughness={0.26} />
        </mesh>
        {[0, 1, 2, 3].map((si) => {
          const ph = ((t * 0.48 + si * 0.25) % 1);
          return (
            <sprite key={'sm' + si} position={[ph * 0.55, 0.58 + ph * 1.45, -ph * 0.65]} scale={[0.28 + ph * 0.62, 0.28 + ph * 0.62, 1]}>
              <spriteMaterial map={smokeTex()} transparent opacity={(1 - ph) * 0.55} depthWrite={false} />
            </sprite>
          );
        })}
      </group>
      {/* Roof flower planter boxes */}
      {[-1.85, -0.55].map((fz, i) => (
        <group key={'fl' + i} position={[0.42, 1.72, fz]}>
          <mesh castShadow>
            <boxGeometry args={[0.38, 0.18, 0.82]} />
            <meshStandardMaterial color="#7C4F2C" roughness={0.85} />
          </mesh>
          {[-0.22, 0, 0.22].map((dz, j) => (
            <mesh key={j} position={[0, 0.14, dz]}>
              <dodecahedronGeometry args={[0.105, 0]} />
              <meshStandardMaterial color={j === 1 ? '#D63D4B' : '#407A3D'} roughness={0.9} flatShading />
            </mesh>
          ))}
        </group>
      ))}
      {/* Glowing brass bow headlamp */}
      <group position={[0, 1.42, 3.66]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.12, 0.10, 0.16, 12]} />
          <meshStandardMaterial color="#D4A640" metalness={0.9} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <sphereGeometry args={[0.10, 12, 12]} />
          <meshStandardMaterial color="#FFF4D0" emissive="#FFD166" emissiveIntensity={3.0 * Math.max(0.45, lampOn)} />
        </mesh>
      </group>
      {/* Coiled bow rope on pointed front deck */}
      <mesh position={[0, 0.66, 4.45]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.055, 8, 16]} />
        <meshStandardMaterial color="#B59668" roughness={0.92} />
      </mesh>
      {/* Curved brass stern tiller arm */}
      <mesh position={[0, 1.15, -4.75]} rotation={[0.18, 0, 0]}>
        <cylinderGeometry args={[0.032, 0.038, 1.15, 8]} />
        <meshStandardMaterial color="#D4A53B" metalness={0.9} roughness={0.22} />
      </mesh>
    </group>
  );
};

// 3D CANAL SWAN MASCOT (glides serenely under the flat bridge while the narrowboat waits!)
export const CanalSwan: React.FC<{ pos: [number, number, number]; rotY?: number; t?: number }> = ({
  pos, rotY = 0, t = 0,
}) => {
  const bob = Math.sin(t * 3.1) * 0.025;
  return (
    <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[0, rotY, 0]}>
      {/* Buoyant sculpted feather body */}
      <mesh position={[0, 0.16, 0]} scale={[0.72, 0.56, 1.25]} castShadow>
        <sphereGeometry args={[0.38, 14, 10]} />
        <meshStandardMaterial color="#F8F7F2" roughness={0.55} />
      </mesh>
      {/* Raised layered wing shells */}
      {[-0.18, 0.18].map((wx, i) => (
        <mesh key={i} position={[wx, 0.28, -0.05]} rotation={[0.18, 0, i === 0 ? 0.28 : -0.28]} scale={[0.45, 0.55, 1.05]} castShadow>
          <sphereGeometry args={[0.30, 12, 10]} />
          <meshStandardMaterial color="#F2EFE8" roughness={0.52} />
        </mesh>
      ))}
      {/* Pointed tail tuft */}
      <mesh position={[0, 0.28, -0.48]} rotation={[-0.65, 0, 0]}>
        <coneGeometry args={[0.12, 0.34, 8]} />
        <meshStandardMaterial color="#F5F3EE" roughness={0.55} />
      </mesh>
      {/* Graceful curved S-neck */}
      <mesh position={[0, 0.48, 0.34]} rotation={[0.35, 0, 0]} castShadow>
        <cylinderGeometry args={[0.068, 0.095, 0.56, 10]} />
        <meshStandardMaterial color="#FAF9F5" roughness={0.48} />
      </mesh>
      {/* Head + bright orange beak */}
      <mesh position={[0, 0.72, 0.46]} scale={[0.85, 0.85, 1.15]}>
        <sphereGeometry args={[0.105, 12, 10]} />
        <meshStandardMaterial color="#FAF9F5" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.69, 0.61]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.048, 0.16, 8]} />
        <meshStandardMaterial color="#EE7A22" roughness={0.4} />
      </mesh>
    </group>
  );
};
