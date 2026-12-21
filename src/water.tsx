// OFFICIAL THREE.JS `Water` (MIT, three/examples/jsm/objects/Water.js) with REAL planar mirror reflections!
// Reflects the ACTUAL Victorian brick warehouse, Rolling Bridge, clock tower, Mute Swan, streetlamps & photographic HDRI sky
// right inside the Grand Union Canal, paired with Three.js official waternormals.jpg!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { ASSETS } from './assets';
import { palette, sunDir, shotNo, todOf } from './cues';

export const CANAL_HALF_W = 4.6;

// Shared CPU wave height matching gentle canal chop so boats & swan bob/pitch/roll organically!
export const waveHeight = (x: number, z: number, t: number): number => {
  return (
    Math.sin(x * 0.9 + z * 0.38 + t * 1.4) * 0.018 +
    Math.sin(-x * 0.62 + z * 1.05 - t * 1.65) * 0.014 +
    Math.cos(x * 0.48 + z * 1.6 + t * 1.1) * 0.010
  );
};

export const waveSlope = (x: number, z: number, t: number): { dx: number; dz: number } => {
  const e = 0.2;
  return {
    dx: (waveHeight(x + e, z, t) - waveHeight(x - e, z, t)) / (2 * e),
    dz: (waveHeight(x, z + e, t) - waveHeight(x, z - e, t)) / (2 * e),
  };
};

export const PhysicalCanalWater: React.FC<{
  t: number;
  boatX: number;
  boatZ: number;
  swanX: number;
  swanZ: number;
}> = ({ t, boatX, boatZ, swanX, swanZ }) => {
  void boatX; void boatZ; void swanX; void swanZ;
  const pal = palette(t);
  const tod = todOf(shotNo(t));
  const sd = sunDir(t);

  const water = useMemo(() => {
    const geo = new THREE.PlaneGeometry(CANAL_HALF_W * 2 + 0.6, 120);
    const w = new Water(geo, {
      textureWidth: 1024,
      textureHeight: 1024,
      waterNormals: ASSETS!.waterNormals,
      sunDirection: new THREE.Vector3(0.68, 0.58, 0.45).normalize(),
      sunColor: 0xfff0d0,
      waterColor: 0x113640,
      distortionScale: 1.85,
      fog: true,
    });
    w.rotation.x = -Math.PI / 2;
    w.position.set(0, 0.0, -4);
    w.material.uniforms.size.value = 3.2;
    return w;
  }, []);

  // Deterministic frame-accurate animation synced to `t`
  const u = water.material.uniforms;
  u.time.value = t * 0.42;
  u.sunDirection.value.set(sd[0], sd[1], sd[2]).normalize();
  u.sunColor.value.set(pal.sun);
  u.waterColor.value.set(tod === 'backlit' ? '#122630' : tod === 'overcast' ? '#173A42' : '#0F3844');
  u.distortionScale.value = tod === 'backlit' ? 2.1 : 1.55;

  return (
    <group>
      <primitive object={water} />
      <mesh position={[0, -0.95, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 120]} />
        <meshStandardMaterial color="#07161C" roughness={1} />
      </mesh>
    </group>
  );
};
