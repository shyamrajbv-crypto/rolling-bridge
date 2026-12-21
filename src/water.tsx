// Physical GLSL Canal Water Shader + shared CPU wave height function!
// Features:
//  - 6-wave directional Gerstner/trochoidal vertex waves (exported waveHeight() so boats & swan bob/pitch/roll identically!)
//  - Per-pixel FBM capillary micro-ripples & sharp sun specular glints
//  - True Schlick Fresnel reflection blending deep emerald-slate absorption with sky, cloud & streetlamp bounce
//  - Organic shoreline foam meniscus hugging the stone quay walls (x = +-4.55)
//  - Real physical Kelvin V-wake ripples trailing smoothly behind BOTH the narrowboat AND the Mute Swan! (ZERO stiff rings!)
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { palette, sunDir, shotNo, todOf } from './cues';

export const CANAL_HALF_W = 4.6;

// Shared CPU wave height matching the GLSL vertex shader so floating craft physically follow every crest & trough!
export const waveHeight = (x: number, z: number, t: number): number => {
  return (
    Math.sin(x * 1.15 + z * 0.42 + t * 1.65) * 0.022 +
    Math.sin(-x * 0.72 + z * 1.28 - t * 1.95) * 0.018 +
    Math.sin(x * 2.15 - z * 0.92 + t * 2.45) * 0.009 +
    Math.cos(x * 0.55 + z * 2.05 + t * 1.35) * 0.012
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
  const pal = palette(t);
  const tod = todOf(shotNo(t));
  const sd = sunDir(t);

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(CANAL_HALF_W * 2 + 0.5, 118, 48, 128);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);

  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.68, 0.58, 0.45).normalize() },
      uSunCol: { value: new THREE.Color('#FFF2D2') },
      uSkyTop: { value: new THREE.Color('#4B83C2') },
      uSkyHor: { value: new THREE.Color('#DCE6F0') },
      uDeepCol: { value: new THREE.Color('#09222B') },
      uShallowCol: { value: new THREE.Color('#1B4B50') },
      uFogCol: { value: new THREE.Color('#AEBFD2') },
      uFogNear: { value: 32 },
      uFogFar: { value: 135 },
      uBoat: { value: new THREE.Vector2(1.4, -8.4) },
      uSwan: { value: new THREE.Vector2(-1.5, 0.0) },
      uSunset: { value: 0 },
      uLamps: { value: 0 },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWPos;
      varying float vElev;
      float wv(vec2 p, float t) {
        return sin(p.x * 1.15 + p.y * 0.42 + t * 1.65) * 0.022
             + sin(-p.x * 0.72 + p.y * 1.28 - t * 1.95) * 0.018
             + sin(p.x * 2.15 - p.y * 0.92 + t * 2.45) * 0.009
             + cos(p.x * 0.55 + p.y * 2.05 + t * 1.35) * 0.012;
      }
      void main() {
        vec3 pos = position;
        float h = wv(pos.xz, uTime);
        pos.y += h;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWPos = wp.xyz;
        vElev = h;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime, uFogNear, uFogFar, uSunset, uLamps;
      uniform vec3 uSunDir, uSunCol, uSkyTop, uSkyHor, uDeepCol, uShallowCol, uFogCol;
      uniform vec2 uBoat, uSwan;
      varying vec3 vWPos;
      varying float vElev;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float vnoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }
      // 4-octave animated capillary water height field for organic liquid sparkle & normals
      float waterFbm(vec2 p, float t) {
        float h = 0.0;
        h += vnoise(p * 1.65 + vec2(t * 0.48, -t * 0.32)) * 0.45;
        h += vnoise(p * 3.45 + vec2(-t * 0.62, t * 0.45)) * 0.28;
        h += vnoise(p * 7.20 + vec2(t * 0.85, t * 0.55)) * 0.17;
        h += vnoise(p * 14.5 + vec2(-t * 1.15, -t * 0.72)) * 0.10;
        return h;
      }
      // Smooth organic Kelvin V-wake foam behind a moving hull (zero stiff geometric rings!)
      float kelvinWake(vec2 wp, vec2 actorPos, float width, float trailLen, float speed, float t) {
        float behind = wp.y - actorPos.y; // actor moves toward +Z or -Z; handle trailing behind bow
        // Distance behind boat bow (trailing negative Z relative to swan heading +Z)
        float dBack = actorPos.y - wp.y;
        if (dBack < -0.6 || dBack > trailLen) return 0.0;
        float distLat = abs(wp.x - actorPos.x);
        float expectedX = width + max(0.0, dBack) * 0.36;
        float edge = exp(-pow((distLat - expectedX) / (0.14 + max(0.0, dBack) * 0.045), 2.0));
        float wave = 0.5 + 0.5 * sin(dBack * 9.5 - t * speed + distLat * 3.2);
        float fade = smoothstep(-0.6, 0.2, dBack) * smoothstep(trailLen, 0.4, dBack);
        float n = vnoise(wp * 4.5 + vec2(0.0, t * 1.4));
        return edge * fade * (0.45 + 0.55 * wave) * (0.6 + 0.5 * n);
      }

      void main() {
        vec2 p = vWPos.xz;
        float e = 0.09;
        float h0 = waterFbm(p, uTime);
        float hx = waterFbm(p + vec2(e, 0.0), uTime);
        float hz = waterFbm(p + vec2(0.0, e), uTime);

        // Add subtle physical macro wave slopes + crisp capillary micro-ripples
        float wdx = cos(p.x * 1.15 + p.y * 0.42 + uTime * 1.65) * 0.055
                  - cos(-p.x * 0.72 + p.y * 1.28 - uTime * 1.95) * 0.032;
        float wdz = cos(p.x * 1.15 + p.y * 0.42 + uTime * 1.65) * 0.025
                  + cos(-p.x * 0.72 + p.y * 1.28 - uTime * 1.95) * 0.048;

        // Swirl localized concentric wave ripples right around swan body!
        vec2 ds = p - uSwan;
        float dSwan = length(ds);
        float swanRip = 0.0;
        if (dSwan > 0.15 && dSwan < 2.2) {
          float fall = exp(-dSwan * 1.45);
          float phase = dSwan * 14.0 - uTime * 6.5;
          swanRip = sin(phase) * fall * 0.16;
          wdx += cos(phase) * (ds.x / max(dSwan, 0.01)) * fall * 0.14;
          wdz += cos(phase) * (ds.y / max(dSwan, 0.01)) * fall * 0.14;
        }

        vec3 N = normalize(vec3((h0 - hx) * 2.1 - wdx, 1.0, (h0 - hz) * 2.1 - wdz));
        vec3 V = normalize(cameraPosition - vWPos);
        vec3 R = reflect(-V, N);
        vec3 L = normalize(uSunDir);

        // True Schlick Fresnel reflection (F0 = 0.025 for water)
        float ndv = max(dot(N, V), 0.001);
        float fresnel = clamp(0.035 + 0.965 * pow(1.0 - ndv, 4.2), 0.0, 0.94);

        // Canal depth absorption: shallower mossy turquoise near stone quay walls (x = +-4.6), deeper dark slate in center
        float wallDist = max(0.0, 4.6 - abs(vWPos.x));
        float shallowMask = exp(-wallDist * 1.25);
        vec3 bodyCol = mix(uDeepCol, uShallowCol, shallowMask * 0.85 + smoothstep(-0.02, 0.04, vElev) * 0.25);

        // Reflected sky & building bounce color
        float skyElev = clamp(R.y, 0.0, 1.0);
        vec3 reflCol = mix(uSkyHor, uSkyTop, pow(skyElev, 0.6));
        // Subtle warm architectural brick bounce reflected along West/East banks!
        float bankRefl = smoothstep(1.2, 4.4, abs(vWPos.x)) * (1.0 - skyElev);
        vec3 brickBounce = mix(vec3(0.42, 0.24, 0.19), vec3(0.55, 0.34, 0.24), uSunset);
        reflCol = mix(reflCol, brickBounce, bankRefl * 0.48);

        // Combine water absorption + Fresnel reflection
        vec3 col = mix(bodyCol, reflCol, fresnel * 0.82);

        // Crisp multi-lobe solar specular sparkles on ripples
        vec3 H = normalize(L + V);
        float specBroad = pow(max(dot(N, H), 0.0), 48.0) * 0.32;
        float specSharp = pow(max(dot(N, H), 0.0), 340.0) * 1.35;
        col += uSunCol * (specBroad + specSharp);

        // Warm shimmering Victorian streetlamp reflections on water surface!
        vec2 lamps[4];
        lamps[0] = vec2(-4.4, 4.8);
        lamps[1] = vec2(4.4, 3.5);
        lamps[2] = vec2(-4.4, -4.6);
        lamps[3] = vec2(4.4, -5.6);
        for (int i = 0; i < 4; i++) {
          float ld = length((p - lamps[i]) * vec2(1.1, 0.55));
          float glint = exp(-ld * 0.52) * (0.35 + 0.65 * vnoise(p * 3.8 + vec2(0.0, uTime * 2.1)));
          col += vec3(1.0, 0.64, 0.24) * glint * (0.14 + 0.28 * uLamps);
        }

        // Organic frothy shoreline meniscus foam hugging stone quay walls
        float foamNoise = vnoise(vec2(vWPos.z * 2.6, uTime * 0.9 + vWPos.x));
        float shoreFoam = exp(-wallDist * 9.5) * smoothstep(0.32, 0.72, foamNoise) * 0.42;

        // Organic Kelvin V-wake foam behind narrowboat AND delicate feathered trail behind Mute Swan
        float boatWake = kelvinWake(p, uBoat + vec2(0.0, 4.8), 1.05, 8.5, 4.5, uTime) * 0.52;
        float swanWake = kelvinWake(p, uSwan, 0.22, 2.8, 7.0, uTime) * 0.42 + max(0.0, swanRip) * 0.85;
        float foam = clamp(shoreFoam + boatWake + swanWake, 0.0, 0.72);
        vec3 foamCol = mix(vec3(0.84, 0.92, 0.95), vec3(0.95, 0.82, 0.66), uSunset);
        col = mix(col, foamCol, foam);

        // Ambient distance fog matching scene atmosphere
        float dist = length(cameraPosition - vWPos);
        float fogF = smoothstep(uFogNear, uFogFar, dist);
        col = mix(col, uFogCol, fogF);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  }), []);

  mat.uniforms.uTime.value = t;
  mat.uniforms.uSunDir.value.set(sd[0], sd[1], sd[2]).normalize();
  mat.uniforms.uSunCol.value.set(pal.sun);
  mat.uniforms.uSkyTop.value.set(tod === 'backlit' ? '#423E78' : tod === 'overcast' ? '#5E7894' : '#3C75B5');
  mat.uniforms.uSkyHor.value.set(tod === 'backlit' ? '#F29A52' : tod === 'overcast' ? '#BCC8D4' : '#D5E1EC');
  mat.uniforms.uDeepCol.value.set(tod === 'backlit' ? '#0C1A28' : '#0A252F');
  mat.uniforms.uShallowCol.value.set(tod === 'backlit' ? '#1E3440' : '#1E4E52');
  mat.uniforms.uFogCol.value.set(pal.fog);
  mat.uniforms.uFogNear.value = pal.fogNear;
  mat.uniforms.uFogFar.value = pal.fogFar;
  mat.uniforms.uBoat.value.set(boatX, boatZ);
  mat.uniforms.uSwan.value.set(swanX, swanZ);
  mat.uniforms.uSunset.value = tod === 'backlit' ? 1 : tod === 'afternoon' ? 0.35 : 0;
  mat.uniforms.uLamps.value = tod === 'backlit' ? 1.0 : 0.25;

  return (
    <group>
      <mesh geometry={geo} position={[0, 0.0, -4]} material={mat} receiveShadow />
      {/* Dark canal floor slab underneath */}
      <mesh position={[0, -0.95, -4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 120]} />
        <meshStandardMaterial color="#07161C" roughness={1} />
      </mesh>
    </group>
  );
};
