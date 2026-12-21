// Set 2: Glossy Checkered Workshop Analogy Cutaway (S5A)
// Ricks Clips signature move: everyday household physical proof on a mirror-gloss checkered tile floor!
// A brass-and-glass hydraulic syringe pushes golden oil into a curved clear tube connected to an
// 8-segment hinged wooden caterpillar toy that curls smoothly into an octagon in sync with the narration!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { checkerTileTex, subwayTileTex, deckWoodTex } from './textures';
import { computeBridgeKinematics } from './bridge';
import { ASSETS } from './assets';

// Positioned in its own clean cutaway coordinates centered at x = 60, y = 0, z = 0
export const WORKSHOP_ORIGIN: [number, number, number] = [60, 0, 0];

export const WorkshopAnalogy: React.FC<{ curl: number }> = ({ curl }) => {
  const { chk, sub, wd } = useMemo(() => ({
    chk: checkerTileTex(4, 4),
    sub: subwayTileTex(5, 3),
    wd: deckWoodTex(2, 1),
  }), []);
  const floorMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({
      name: 'workshopFloor',
      map: chk.map,
      bumpMap: chk.bump,
      bumpScale: 0.015,
      roughness: 0.16,
      metalness: 0.08,
    });
    return m;
  }, [chk]);

  const segs = computeBridgeKinematics(curl);
  const vice = useMemo(() => ASSETS?.models.bench_vice_01?.clone() ?? null, []);
  const wrench = useMemo(() => ASSETS?.models.combination_wrench?.clone() ?? null, []);
  const hammer = useMemo(() => ASSETS?.models.cross_pein_hammer?.clone() ?? null, []);
  const plungerPush = curl * 0.85; // syringe plunger pushes right as curl rises!
  const benchY = 1.05;

  const tubeCurve = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, benchY + 0.56, 0.05),
    new THREE.Vector3(0.05, benchY + 0.62, 0.25),
    new THREE.Vector3(0.45, benchY + 0.42, 0.32),
    new THREE.Vector3(0.95, benchY + 0.16, 0.14),
  ]), [benchY]);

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
      {/* Pinned blueprint schematic of the Rolling Bridge octagon + wooden pegboard tools! */}
      <group position={[0.25, 2.55, -2.44]}>
        <mesh>
          <boxGeometry args={[2.3, 1.55, 0.04]} />
          <meshStandardMaterial color="#1B3E5E" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <ringGeometry args={[0.42, 0.49, 8]} />
          <meshBasicMaterial color="#AEE8FF" />
        </mesh>
        {Array.from({ length: 8 }).map((_, i) => (
          <mesh key={'sp' + i} position={[0, 0, 0.03]} rotation={[0, 0, (i * Math.PI) / 4]}>
            <planeGeometry args={[0.022, 0.90]} />
            <meshBasicMaterial color="#7AD4F5" />
          </mesh>
        ))}
        {/* Corner brass thumbtacks */}
        {[-1.02, 1.02].map((tx) => [-0.65, 0.65].map((ty) => (
          <mesh key={`tk_${tx}_${ty}`} position={[tx, ty, 0.04]}>
            <circleGeometry args={[0.04, 10]} />
            <meshStandardMaterial color="#E0B44A" metalness={0.9} roughness={0.2} />
          </mesh>
        )))}
      </group>
      <group position={[-2.15, 2.35, -2.42]}>
        <mesh>
          <boxGeometry args={[1.55, 1.25, 0.06]} />
          <meshStandardMaterial color="#78563A" roughness={0.82} />
        </mesh>
        {[-0.45, -0.05, 0.38].map((px, i) => (
          <mesh key={'tl' + i} position={[px, -0.05, 0.06]} rotation={[0, 0, i === 2 ? 0.12 : 0]}>
            <boxGeometry args={[0.08, i === 1 ? 0.68 : 0.52, 0.05]} />
            <meshStandardMaterial color={i === 1 ? '#B8C2CC' : '#3C444F'} metalness={0.85} roughness={0.3} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0.65, -2.48]}>
        <boxGeometry args={[12, 1.3, 0.14]} />
        <meshStandardMaterial color="#3E5866" roughness={0.62} />
      </mesh>
      {/* Side wall enclosures so reflections never reveal empty void */}
      <mesh position={[-5.8, 2.9, 1.0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[9, 5.8]} />
        <meshStandardMaterial map={sub.map} roughness={0.4} />
      </mesh>
      <mesh position={[5.8, 2.9, 1.0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[9, 5.8]} />
        <meshStandardMaterial map={sub.map} roughness={0.4} />
      </mesh>

      {/* Heavy Oak Workbench */}
      <group position={[0.2, 0, -0.4]}>
        <mesh position={[0, benchY - 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 0.16, 1.95]} />
          <meshStandardMaterial map={wd.map} bumpMap={wd.bump} bumpScale={0.025} roughness={0.55} />
        </mesh>
        {/* Steel bench legs */}
        {[-2.4, 2.4].map((lx) => [-0.78, 0.78].map((lz) => (
          <mesh key={`bl_${lx}_${lz}`} position={[lx, (benchY - 0.14) * 0.5, lz]} castShadow>
            <boxGeometry args={[0.14, benchY - 0.14, 0.14]} />
            <meshStandardMaterial color="#2C323B" metalness={0.78} roughness={0.42} />
          </mesh>
        )))}
      </group>

      {/* Overhead Brass Industrial Dome Pendant Lamp (visible light source!) */}
      <group position={[0.2, 3.65, -0.15]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 1.8, 8]} />
          <meshStandardMaterial color="#1F2229" metalness={0.8} roughness={0.4} />
        </mesh>
        <mesh castShadow>
          <coneGeometry args={[0.72, 0.42, 18, 1, true]} />
          <meshStandardMaterial color="#C89B3C" metalness={0.88} roughness={0.28} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <sphereGeometry args={[0.16, 14, 14]} />
          <meshStandardMaterial color="#FFF4D2" emissive="#FFBA52" emissiveIntensity={2.6} />
        </mesh>
      </group>

      {/* GIANT BRASS & GLASS HYDRAULIC SYRINGE (left side of workbench) */}
      <group position={[-1.45, benchY + 0.56, 0.05]}>
        {/* Brass saddle stand cradles */}
        {[-0.65, 0.65].map((sx, i) => (
          <mesh key={i} position={[sx, -0.34, 0]} castShadow>
            <boxGeometry args={[0.18, 0.46, 0.46]} />
            <meshStandardMaterial color="#C89B3C" metalness={0.86} roughness={0.28} />
          </mesh>
        ))}
        {/* Clear glass cylinder barrel */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.26, 0.26, 1.95, 22]} />
          <meshStandardMaterial color="#DFF4FA" transparent opacity={0.34} roughness={0.08} metalness={0.12} />
        </mesh>
        {/* Glowing golden hydraulic oil inside barrel (shrinks as plunger pushes right!) */}
        <mesh position={[0.45 + plungerPush * 0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.23, 0.23, Math.max(0.18, 1.05 - plungerPush * 0.85), 18]} />
          <meshStandardMaterial color="#FFCC44" emissive="#FFA818" emissiveIntensity={1.65} roughness={0.15} />
        </mesh>
        {/* Moving rubber plunger head + brass thumb handle */}
        <group position={[-0.72 + plungerPush, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.14, 18]} />
            <meshStandardMaterial color="#23262E" roughness={0.7} />
          </mesh>
          <mesh position={[-0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.048, 0.048, 1.24, 12]} />
            <meshStandardMaterial color="#DCE4EC" metalness={0.92} roughness={0.15} />
          </mesh>
          <mesh position={[-1.25, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.09, 16]} />
            <meshStandardMaterial color="#D4A640" metalness={0.88} roughness={0.22} />
          </mesh>
        </group>
        {/* Front brass nozzle fitting */}
        <mesh position={[1.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.16, 0.22, 12]} />
          <meshStandardMaterial color="#D4A640" metalness={0.9} roughness={0.22} />
        </mesh>
      </group>

      {/* Curved clear hydraulic hose carrying golden fluid from syringe to caterpillar toy */}
      <mesh>
        <tubeGeometry args={[tubeCurve, 28, 0.055, 10, false]} />
        <meshStandardMaterial color="#FFD04D" emissive="#FFA620" emissiveIntensity={1.45} transparent opacity={0.88} roughness={0.18} />
      </mesh>

      {/* MINIATURE 8-SEGMENT HINGED WOODEN CATERPILLAR TOY (exact scaled Rolling Bridge kinematics!) */}
      <group position={[0.85, benchY + 0.06, 0.0]} scale={0.22}>
        {segs.map((s, i) => (
          <group key={'cat' + i} position={[s.x0, s.y0, 0]} rotation={[0, 0, s.ang]}>
            {/* Chunky painted wooden segment block */}
            <mesh position={[0.75, 0.28, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.38, 0.56, 1.55]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#5FA853' : '#7BC468'} roughness={0.55} />
            </mesh>
            {/* Rounded oak bottom hinge pin */}
            {i < segs.length - 1 && (
              <mesh position={[1.50, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.20, 0.20, 1.75, 12]} />
                <meshStandardMaterial color="#D4A53B" metalness={0.8} roughness={0.3} />
              </mesh>
            )}
            {/* Cute caterpillar eyes on the lifting nose tip */}
            {i === segs.length - 1 && (
              <group position={[1.46, 0.36, 0]}>
                {[-0.36, 0.36].map((ez, ei) => (
                  <mesh key={ei} position={[0, 0, ez]}>
                    <sphereGeometry args={[0.16, 10, 10]} />
                    <meshStandardMaterial color="#1E1C1E" roughness={0.2} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        ))}
        {/* Tiny glowing piston struts connecting top edges between caterpillar segments */}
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

      {/* Real CC0 Poly Haven GLTF Workshop Props: bench vise, steel wrench & cross-pein hammer! */}
      {vice && (
        <primitive object={vice} position={[2.25, benchY + 0.01, -0.58]} rotation={[0, -0.4, 0]} scale={2.2} />
      )}
      {wrench && (
        <primitive object={wrench} position={[1.95, benchY + 0.025, 0.45]} rotation={[0, 0.55, 0]} scale={2.8} />
      )}
      {hammer && (
        <primitive object={hammer} position={[-0.72, benchY + 0.03, 0.52]} rotation={[0, -0.35, 0]} scale={2.6} />
      )}
      <group position={[-0.18, benchY + 0.02, 0.62]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.17, 0.28, 14]} />
          <meshStandardMaterial color="#C8823A" metalness={0.86} roughness={0.26} />
        </mesh>
        <mesh position={[0.11, 0.34, 0]} rotation={[0, 0, -0.45]}>
          <coneGeometry args={[0.038, 0.26, 8]} />
          <meshStandardMaterial color="#C8823A" metalness={0.86} roughness={0.26} />
        </mesh>
      </group>
    </group>
  );
};
