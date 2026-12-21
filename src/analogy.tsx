// Set 2: Master Engineer's Workshop Analogy Cutaway (S5A — SHOWSTOPPING 3/4 VFX SET-PIECE!)
// Features:
//  - Glossy checkered ceramic floor with real planar mirror reflection (floors={['workshopFloor']})
//  - Real CC0 Poly Haven 1K GLTF props lying flat: bench_vice_01, metal_toolbox, combination_wrench,
//    pipe_wrench, flathead_screwdriver, cross_pein_hammer, potted_plant_04!
//  - Machined brass & glass hydraulic syringe with graduated ticks, O-rings, analog PSI gauge dial
//    with moving red needle, and animated glowing oil-pressure pulse beads racing through the clear tube
//    into an articulated 8-segment brass-hinged wooden model bridge that curls in exact real time!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { checkerTileTex, subwayTileTex, deckWoodTex } from './textures';
import { computeBridgeKinematics } from './bridge';
import { ASSETS } from './assets';

export const WORKSHOP_ORIGIN: [number, number, number] = [60, 0, 0];

export const WorkshopAnalogy: React.FC<{ curl: number; t?: number }> = ({ curl, t = 0 }) => {
  const { chk, sub, wd } = useMemo(() => ({
    chk: checkerTileTex(4, 4),
    sub: subwayTileTex(5, 3),
    wd: deckWoodTex(2, 1),
  }), []);
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({
    name: 'workshopFloor',
    map: chk.map,
    bumpMap: chk.bump,
    bumpScale: 0.015,
    roughness: 0.16,
    metalness: 0.08,
  }), [chk]);

  const segs = computeBridgeKinematics(curl);
  // Hoist all CC0 Poly Haven GLTF clones cleanly (React hook rules)
  const vice = useMemo(() => ASSETS?.models.bench_vice_01?.clone() ?? null, []);
  const toolbox = useMemo(() => ASSETS?.models.metal_toolbox?.clone() ?? null, []);
  const wrench = useMemo(() => ASSETS?.models.combination_wrench?.clone() ?? null, []);
  const pipeWrench = useMemo(() => ASSETS?.models.pipe_wrench?.clone() ?? null, []);
  const screwdriver = useMemo(() => ASSETS?.models.flathead_screwdriver?.clone() ?? null, []);
  const hammer = useMemo(() => ASSETS?.models.cross_pein_hammer?.clone() ?? null, []);
  const plant = useMemo(() => ASSETS?.models.potted_plant_04?.clone() ?? null, []);

  const plungerPush = curl * 0.88;
  const benchY = 1.05;

  const tubeCurve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.30, benchY + 0.56, 0.04),
    new THREE.Vector3(0.08, benchY + 0.60, 0.30),
    new THREE.Vector3(0.52, benchY + 0.36, 0.34),
    new THREE.Vector3(0.95, benchY + 0.18, 0.14),
  ]), [benchY]);

  // Animated pressure pulse beads racing down the hydraulic tube toward the curling bridge
  const pulseBeads = [0, 1, 2, 3, 4].map((i) => {
    const u = ((t * 0.95 + i * 0.2) % 1);
    return tubeCurve.getPoint(u);
  });

  // Analog pressure gauge needle angle climbs with curl (0 -> 210 deg)
  const needleAng = 0.9 - curl * 2.4;

  return (
    <group position={WORKSHOP_ORIGIN}>
      {/* Glossy checkerboard ceramic floor (real planar mirror reflection via LightPost floors={['workshopFloor']}!) */}
      <mesh name="workshopFloor" rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={floorMat} receiveShadow>
        <planeGeometry args={[14, 14]} />
      </mesh>
      {/* Cream subway-tile backsplash wall + timber wainscoting */}
      <mesh position={[0, 2.9, -2.6]} receiveShadow>
        <boxGeometry args={[12, 5.8, 0.2]} />
        <meshStandardMaterial color="#D4DADB" map={sub.map} bumpMap={sub.bump} bumpScale={0.025} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.65, -2.48]}>
        <boxGeometry args={[12, 1.3, 0.14]} />
        <meshStandardMaterial color="#364C59" roughness={0.62} />
      </mesh>
      {/* Timber chair rail cap along wainscoting */}
      <mesh position={[0, 1.32, -2.42]}>
        <boxGeometry args={[12, 0.08, 0.16]} />
        <meshStandardMaterial color="#6D4A2E" roughness={0.65} />
      </mesh>

      {/* Side wall enclosures */}
      <mesh position={[-5.8, 2.9, 1.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[9, 5.8]} />
        <meshStandardMaterial map={sub.map} roughness={0.45} />
      </mesh>
      <mesh position={[5.8, 2.9, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[9, 5.8]} />
        <meshStandardMaterial map={sub.map} roughness={0.45} />
      </mesh>

      {/* Technical Blueprint Frame (detailed octagon CAD schematic with brass thumbtacks & callout lines) */}
      <group position={[0.45, 2.55, -2.44]}>
        <mesh castShadow>
          <boxGeometry args={[2.65, 1.65, 0.05]} />
          <meshStandardMaterial color="#183A57" roughness={0.78} />
        </mesh>
        {/* Outer white drafting border */}
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[2.46, 1.46, 0.01]} />
          <meshBasicMaterial color="#4A90B8" wireframe />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <ringGeometry args={[0.44, 0.51, 8]} />
          <meshBasicMaterial color="#B5ECFF" />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={'sp' + i} position={[0, 0, 0.035]} rotation={[0, 0, (i * Math.PI) / 4]}>
            <planeGeometry args={[0.022, 0.94]} />
            <meshBasicMaterial color="#7AD4F5" />
          </mesh>
        ))}
        {/* Horizontal drafting datum lines */}
        {[-0.48, 0.48].map((dy, i) => (
          <mesh key={'dl' + i} position={[0.85, dy, 0.035]}>
            <planeGeometry args={[0.55, 0.02]} />
            <meshBasicMaterial color="#8AD8F5" />
          </mesh>
        ))}
        {[-1.18, 1.18].map((tx) => [-0.70, 0.70].map((ty) => (
          <mesh key={`tk_${tx}_${ty}`} position={[tx, ty, 0.045]}>
            <circleGeometry args={[0.042, 10]} />
            <meshStandardMaterial color="#E0B44A" metalness={0.9} roughness={0.2} />
          </mesh>
        )))}
      </group>

      {/* Wall-Mounted Oak Shelf holding glowing hydraulic oil jars & rolled blueprints! */}
      <group position={[-2.05, 2.38, -2.18]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.08, 0.52]} />
          <meshStandardMaterial map={wd.map} roughness={0.62} />
        </mesh>
        {[-0.85, 0.85].map((bx, i) => (
          <mesh key={'sb' + i} position={[bx, -0.18, -0.12]}>
            <boxGeometry args={[0.08, 0.28, 0.30]} />
            <meshStandardMaterial color="#232830" metalness={0.8} roughness={0.4} />
          </mesh>
        ))}
        {/* Glowing amber oil bottles */}
        {[-0.58, -0.22, 0.16].map((jx, i) => (
          <group key={'jar' + i} position={[jx, 0.20, 0.02]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.09, 0.10, 0.32, 12]} />
              <meshStandardMaterial color={i === 1 ? '#F0B642' : '#D98E2E'} emissive="#E08C20" emissiveIntensity={0.45} transparent opacity={0.85} roughness={0.14} />
            </mesh>
            <mesh position={[0, 0.19, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.07, 10]} />
              <meshStandardMaterial color="#2A2622" roughness={0.5} />
            </mesh>
          </group>
        ))}
        {/* Rolled cyan blueprint cylinder */}
        <mesh position={[0.62, 0.12, 0.0]} rotation={[0, 0.22, Math.PI * 0.5]}>
          <cylinderGeometry args={[0.075, 0.075, 0.65, 12]} />
          <meshStandardMaterial color="#DCECF2" roughness={0.75} />
        </mesh>
      </group>

      {/* Heavy Oak Workbench (real Poly Haven weathered planks!) */}
      <group position={[0.2, 0, -0.35]}>
        <mesh position={[0, benchY - 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 0.16, 2.25]} />
          <meshStandardMaterial map={wd.map} bumpMap={wd.bump} bumpScale={0.03} roughness={0.55} />
        </mesh>
        {/* Front steel trim edge bar */}
        <mesh position={[0, benchY - 0.07, 1.135]}>
          <boxGeometry args={[6.24, 0.09, 0.03]} />
          <meshStandardMaterial color="#2A303A" metalness={0.82} roughness={0.35} />
        </mesh>
        {/* Heavy steel bench legs + lower cross-stretcher shelf */}
        {[-2.75, 2.75].map((lx) => [-0.88, 0.88].map((lz) => (
          <mesh key={`bl_${lx}_${lz}`} position={[lx, (benchY - 0.14) * 0.5, lz]} castShadow>
            <boxGeometry args={[0.15, benchY - 0.14, 0.15]} />
            <meshStandardMaterial color="#252A33" metalness={0.8} roughness={0.42} />
          </mesh>
        )))}
        <mesh position={[0, 0.28, 0]} receiveShadow>
          <boxGeometry args={[5.5, 0.08, 1.75]} />
          <meshStandardMaterial color="#4B3B2E" roughness={0.82} />
        </mesh>
      </group>

      {/* Overhead Brass Industrial Dome Pendant Lamp (balanced warm light!) */}
      <group position={[0.25, 3.62, -0.05]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.8, 8]} />
          <meshStandardMaterial color="#1F2229" metalness={0.8} roughness={0.4} />
        </mesh>
        <mesh castShadow>
          <coneGeometry args={[0.74, 0.42, 20, 1, true]} />
          <meshStandardMaterial color="#CFA03D" metalness={0.88} roughness={0.26} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <sphereGeometry args={[0.16, 14, 14]} />
          <meshStandardMaterial color="#FFF4D2" emissive="#FFBA52" emissiveIntensity={2.5} />
        </mesh>
      </group>

      {/* MACHINED BRASS & GLASS HYDRAULIC SYRINGE + ANALOG PSI GAUGE */}
      <group position={[-1.42, benchY + 0.56, 0.04]}>
        {/* Brass saddle stand cradles */}
        {[-0.68, 0.68].map((sx, i) => (
          <mesh key={i} position={[sx, -0.34, 0]} castShadow>
            <boxGeometry args={[0.20, 0.46, 0.50]} />
            <meshStandardMaterial color="#C89B3C" metalness={0.88} roughness={0.26} />
          </mesh>
        ))}
        {/* Clear glass cylinder barrel */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.27, 0.27, 1.98, 24]} />
          <meshStandardMaterial color="#DCF3FA" transparent opacity={0.32} roughness={0.08} metalness={0.14} />
        </mesh>
        {/* Brass end-caps & graduated measurement tick rings! */}
        {[-0.98, 0.98].map((cx, i) => (
          <mesh key={'ec' + i} position={[cx, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.31, 0.31, 0.12, 22]} />
            <meshStandardMaterial color="#CFA23E" metalness={0.9} roughness={0.22} />
          </mesh>
        ))}
        {[-0.55, -0.22, 0.11, 0.44, 0.72].map((tx, i) => (
          <mesh key={'tk' + i} position={[tx, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.274, 0.009, 6, 20]} />
            <meshStandardMaterial color="#384856" roughness={0.3} />
          </mesh>
        ))}
        {/* Glowing golden hydraulic oil inside barrel */}
        <mesh position={[0.45 + plungerPush * 0.44, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.23, 0.23, Math.max(0.18, 1.05 - plungerPush * 0.85), 20]} />
          <meshStandardMaterial color="#FFCC44" emissive="#FFA818" emissiveIntensity={1.65} roughness={0.15} />
        </mesh>
        {/* Moving rubber plunger head + chrome rod + brass thumb disc */}
        <group position={[-0.72 + plungerPush, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.14, 18]} />
            <meshStandardMaterial color="#20232B" roughness={0.72} />
          </mesh>
          <mesh position={[-0.60, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.048, 0.048, 1.20, 12]} />
            <meshStandardMaterial color="#E0E7EF" metalness={0.94} roughness={0.14} />
          </mesh>
          <mesh position={[-1.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.23, 0.23, 0.09, 16]} />
            <meshStandardMaterial color="#D4A640" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
        {/* Front brass nozzle */}
        <mesh position={[1.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.17, 0.22, 14]} />
          <meshStandardMaterial color="#D4A640" metalness={0.9} roughness={0.22} />
        </mesh>
        {/* Working Analog Brass Pressure Gauge mounted right on top of barrel! */}
        <group position={[0.72, 0.44, 0.08]}>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.22, 10]} />
            <meshStandardMaterial color="#D4A640" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.21, 0.21, 0.09, 20]} />
            <meshStandardMaterial color="#CFA23E" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.048]}>
            <circleGeometry args={[0.17, 20]} />
            <meshStandardMaterial color="#FAF5E8" roughness={0.3} />
          </mesh>
          {/* Red animated PSI needle! */}
          <group position={[0, 0, 0.056]} rotation={[0, 0, needleAng]}>
            <mesh position={[0, 0.06, 0]}>
              <boxGeometry args={[0.022, 0.13, 0.01]} />
              <meshStandardMaterial color="#D92E2E" />
            </mesh>
          </group>
        </group>
      </group>

      {/* Curved clear hydraulic hose carrying animated golden oil-pressure pulse beads! */}
      <mesh>
        <tubeGeometry args={[tubeCurve, 32, 0.056, 12, false]} />
        <meshStandardMaterial color="#FFD04D" emissive="#FFA620" emissiveIntensity={1.15} transparent opacity={0.62} roughness={0.14} />
      </mesh>
      {pulseBeads.map((pt, i) => (
        <mesh key={'pb' + i} position={[pt.x, pt.y, pt.z]}>
          <sphereGeometry args={[0.046, 10, 10]} />
          <meshBasicMaterial color="#FFF6C4" />
        </mesh>
      ))}

      {/* ARTICULATED 8-SEGMENT HARDWOOD & BRASS MODEL BRIDGE (exact scaled Rolling Bridge kinematics!) */}
      <group position={[0.92, benchY + 0.06, 0.0]} scale={0.225}>
        {segs.map((s, i) => (
          <group key={'cat' + i} position={[s.x0, s.y0, 0]} rotation={[0, 0, s.ang]}>
            {/* Sculpted oak deck block */}
            <mesh position={[0.75, 0.24, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.40, 0.44, 1.55]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#5FA853' : '#7BC468'} roughness={0.52} />
            </mesh>
            {/* Miniature side steel diagonal bars echoing the real Rolling Bridge */}
            {[-0.74, 0.74].map((z, si) => (
              <group key={'mt' + si}>
                <mesh position={[0.45, 0.72, z]} rotation={[0, 0, -0.38]}>
                  <boxGeometry args={[0.10, 0.92, 0.08]} />
                  <meshStandardMaterial color="#3A424D" metalness={0.82} roughness={0.34} />
                </mesh>
                <mesh position={[1.05, 0.72, z]} rotation={[0, 0, 0.38]}>
                  <boxGeometry args={[0.10, 0.92, 0.08]} />
                  <meshStandardMaterial color="#3A424D" metalness={0.82} roughness={0.34} />
                </mesh>
              </group>
            ))}
            {/* Machined brass bottom hinge pin */}
            {i < segs.length - 1 && (
              <mesh position={[1.50, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.18, 0.18, 1.82, 12]} />
                <meshStandardMaterial color="#D4A53B" metalness={0.88} roughness={0.22} />
              </mesh>
            )}
            {/* Cute eyes on nose tip */}
            {i === segs.length - 1 && (
              <group position={[1.46, 0.32, 0]}>
                {[-0.36, 0.36].map((ez, ei) => (
                  <mesh key={ei} position={[0, 0, ez]}>
                    <sphereGeometry args={[0.15, 10, 10]} />
                    <meshStandardMaterial color="#1E1C1E" roughness={0.2} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        ))}
        {/* Glowing gold piston struts connecting top edges pin-to-pin */}
        {segs.slice(0, -1).map((s, i) => {
          const a = s.tr, b = segs[i + 1].tl;
          const dx = b[0] - a[0], dy = b[1] - a[1];
          const len = Math.max(0.05, Math.hypot(dx, dy));
          const ang = Math.atan2(dy, dx) - Math.PI / 2;
          return (
            <mesh key={'cp' + i} position={[(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, 0]} rotation={[0, 0, ang]}>
              <cylinderGeometry args={[0.09, 0.09, len, 10]} />
              <meshStandardMaterial color="#FFD24C" emissive="#FFA818" emissiveIntensity={1.9} />
            </mesh>
          );
        })}
      </group>

      {/* REAL CC0 POLY HAVEN GLTF WORKSHOP PROPS (ALL resting cleanly FLAT on the bench!) */}
      {vice && (
        <primitive object={vice} position={[2.45, benchY + 0.01, -0.58]} rotation={[0, -0.45, 0]} scale={2.0} />
      )}
      {toolbox && (
        <primitive object={toolbox} position={[-2.15, benchY + 0.01, -0.78]} rotation={[0, 0.32, 0]} scale={1.45} />
      )}
      {wrench && (
        <primitive object={wrench} position={[1.92, benchY + 0.025, 0.58]} rotation={[0, 0.52, 0]} scale={2.6} />
      )}
      {pipeWrench && (
        <primitive object={pipeWrench} position={[-0.45, benchY + 0.03, -0.72]} rotation={[0, -0.25, 0]} scale={2.1} />
      )}
      {screwdriver && (
        <primitive object={screwdriver} position={[0.42, benchY + 0.032, 0.72]} rotation={[Math.PI * 0.5, 0, 1.15]} scale={2.4} />
      )}
      {hammer && (
        <primitive object={hammer} position={[-1.02, benchY + 0.04, 0.68]} rotation={[Math.PI * 0.5, 0, -0.42]} scale={2.2} />
      )}
      {plant && (
        <primitive object={plant} position={[2.75, benchY + 0.01, -0.95]} scale={2.2} />
      )}

      {/* Copper oil can */}
      <group position={[-0.08, benchY + 0.02, 0.62]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.16, 0.28, 14]} />
          <meshStandardMaterial color="#C8823A" metalness={0.88} roughness={0.25} />
        </mesh>
        <mesh position={[0.10, 0.33, 0]} rotation={[0, 0, -0.45]}>
          <coneGeometry args={[0.036, 0.24, 8]} />
          <meshStandardMaterial color="#C8823A" metalness={0.88} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
};
