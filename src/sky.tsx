// Physically inspired atmospheric sky dome (Rayleigh/Mie scattering gradient + glowing solar disc + cirrus wisps)
// PLUS sculpted multi-puff 3D cumulus cloud banks lit warmly from sunDir with cool violet undersides.
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { palette, sunDir, shotNo, todOf, V3 } from './cues';

const CloudCluster: React.FC<{
  pos: V3; scale?: number; tintTop: string; tintBot: string; drift: number; idx: number;
}> = ({ pos, scale = 1, tintTop, tintBot, drift, idx }) => {
  const puffs: [number, number, number, number][] = useMemo(() => {
    const s = idx * 17.3;
    return [
      [0, 0.35, 0, 2.2],
      [-2.1, -0.05, 0.3, 1.65],
      [2.2, 0.0, -0.25, 1.78],
      [-1.0, 0.72, -0.35, 1.48],
      [1.05, 0.85, 0.25, 1.55],
      [-3.5, -0.35, 0.1, 1.15],
      [3.6, -0.32, 0.15, 1.18],
      [0.1, -0.38, 0.9, 1.45],
      [Math.sin(s) * 1.4, 0.45, -0.95, 1.32],
    ];
  }, [idx]);

  const x = ((pos[0] + drift + 70) % 140) - 70;
  return (
    <group position={[x, pos[1], pos[2]]} scale={[scale * 1.35, scale * 0.72, scale]}>
      {puffs.map(([px, py, pz, r], i) => (
        <mesh key={i} position={[px, py, pz]}>
          <sphereGeometry args={[r, 12, 10]} />
          <meshStandardMaterial
            color={py > 0.15 ? tintTop : tintBot}
            emissive={py > 0.15 ? tintTop : tintBot}
            emissiveIntensity={py > 0.15 ? 0.26 : 0.08}
            roughness={1.0}
            metalness={0.0}
          />
        </mesh>
      ))}
    </group>
  );
};

export const AtmosphericSky: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const pal = palette(t);
  const tod = todOf(n);
  const sd = sunDir(t);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color('#275B99') },
      uMid: { value: new THREE.Color('#6A9ED0') },
      uHorizon: { value: new THREE.Color('#E8E2D8') },
      uSunCol: { value: new THREE.Color('#FFF2CE') },
      uSunDir: { value: new THREE.Vector3(0.68, 0.58, 0.45).normalize() },
      uTime: { value: 0 },
      uIsDark: { value: 0 },
      uSunset: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      uniform vec3 uZenith, uMid, uHorizon, uSunCol, uSunDir;
      uniform float uTime, uIsDark, uSunset;

      // Smooth 2D value noise for subtle wispy high-altitude cirrus clouds
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 5; i++) {
          v += a * noise(p);
          p = rot * p * 2.08;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 d = normalize(vDir);
        float elev = clamp(d.y, 0.0, 1.0);

        // Multi-band Rayleigh atmospheric scattering curve
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.34, elev));
        col = mix(col, uZenith, smoothstep(0.20, 0.88, elev));

        // Mie forward scattering aureole around the real sun direction
        float mu = max(dot(d, normalize(uSunDir)), 0.0);
        float mieWide = pow(mu, 5.0) * 0.34 * (1.0 - uIsDark);
        float mieTight = pow(mu, 48.0) * 0.55 * (1.0 - uIsDark);
        float sunDisc = smoothstep(0.9986, 0.9994, mu) * (1.0 - uIsDark);
        col += uSunCol * (mieWide + mieTight) + vec3(1.0, 0.97, 0.88) * sunDisc * 1.4;

        // Warm atmospheric horizon band
        float hBand = exp(-elev * 7.5) * (0.28 + 0.38 * uSunset) * (1.0 - uIsDark);
        col += uSunCol * hBand;

        // Layered high-altitude FBM cirrus & altostratus clouds projected onto sky plane
        if (d.y > 0.02 && uIsDark < 0.5) {
          vec2 uv = d.xz / (d.y + 0.22) * 1.45 + vec2(uTime * 0.012, uTime * 0.004);
          float c1 = fbm(uv * vec2(1.0, 1.8));
          float c2 = fbm(uv * 2.3 + vec2(4.2, -1.7));
          float mask = smoothstep(0.46, 0.78, c1 * 0.72 + c2 * 0.36);
          mask *= smoothstep(0.02, 0.20, d.y) * smoothstep(0.98, 0.62, d.y);
          // Cloud self-shading toward sun vs away from sun
          float lit = clamp(0.45 + pow(mu, 3.0) * 0.55 + (c2 - 0.5) * 0.4, 0.0, 1.0);
          vec3 cShadow = mix(vec3(0.56, 0.62, 0.76), vec3(0.44, 0.32, 0.50), uSunset);
          vec3 cLit = mix(vec3(0.99, 0.97, 0.94), vec3(1.0, 0.78, 0.52), uSunset);
          vec3 cloudCol = mix(cShadow, cLit, lit);
          col = mix(col, cloudCol, mask * 0.68);
        }

        // Subtle atmospheric below-horizon fade
        if (d.y < 0.0) {
          col = mix(uHorizon, uHorizon * 0.6, clamp(-d.y * 4.0, 0.0, 1.0));
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  }), []);

  // Sync sky colors & sun direction every frame
  const isDark = tod === 'xray' || tod === 'workshop' ? 1 : 0;
  const isSunset = tod === 'backlit' ? 1 : tod === 'afternoon' ? 0.35 : 0;
  const zenith = tod === 'backlit' ? '#243164' : tod === 'overcast' ? '#4C6480' : tod === 'xray' ? '#06121E' : tod === 'workshop' ? '#2D2430' : '#255B9C';
  const mid = tod === 'backlit' ? '#6B5288' : tod === 'overcast' ? '#8197B0' : tod === 'xray' ? '#081C2E' : tod === 'workshop' ? '#2D2430' : '#5E93CC';
  const horizon = tod === 'backlit' ? '#F5A45C' : tod === 'overcast' ? '#C4CFD9' : tod === 'xray' ? '#0B2338' : tod === 'workshop' ? '#2D2430' : '#DEE6F0';

  mat.uniforms.uZenith.value.set(zenith);
  mat.uniforms.uMid.value.set(mid);
  mat.uniforms.uHorizon.value.set(horizon);
  mat.uniforms.uSunCol.value.set(pal.sun);
  mat.uniforms.uSunDir.value.set(sd[0], sd[1], sd[2]).normalize();
  mat.uniforms.uTime.value = t;
  mat.uniforms.uIsDark.value = isDark;
  mat.uniforms.uSunset.value = isSunset;

  // Sculpted 3D cloud banks for exterior London shots (real parallax & lighting!)
  const cloudTop = tod === 'backlit' ? '#FFD5A4' : tod === 'overcast' ? '#DCE3EB' : '#FFFFFF';
  const cloudBot = tod === 'backlit' ? '#70527A' : tod === 'overcast' ? '#8FA0B4' : '#B5C5DC';

  return (
    <group>
      <mesh material={mat} scale={[260, 260, 260]}>
        <sphereGeometry args={[1, 32, 20]} />
      </mesh>
      {!isDark && (
        <group>
          <CloudCluster pos={[-24, 34, -82]} scale={2.4} tintTop={cloudTop} tintBot={cloudBot} drift={t * 0.45} idx={1} />
          <CloudCluster pos={[18, 38, -94]} scale={2.8} tintTop={cloudTop} tintBot={cloudBot} drift={t * 0.38} idx={2} />
          <CloudCluster pos={[-48, 31, -70]} scale={2.0} tintTop={cloudTop} tintBot={cloudBot} drift={t * 0.52} idx={3} />
          <CloudCluster pos={[42, 33, -78]} scale={2.2} tintTop={cloudTop} tintBot={cloudBot} drift={t * 0.42} idx={4} />
          <CloudCluster pos={[2, 44, -108]} scale={3.1} tintTop={cloudTop} tintBot={cloudBot} drift={t * 0.32} idx={5} />
        </group>
      )}
    </group>
  );
};
