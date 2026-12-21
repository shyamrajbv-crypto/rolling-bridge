// LOCKED LIGHT wiring for "The Bridge That Walks Away".
// Full 4096x4096 shadow maps, MSAA half-float bloom, depth of field, and planar floor reflections in S5A!
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getInputProps } from 'remotion';
import { V3, camAt, palette, sunDir, clamp, shotNo, todOf } from './cues';
import { Actor, castAt } from './cast';
import { castLook } from './lookmotion';
import { charTexture, setFrame, setLook, CW, CH, PX, OY as CANVAS_OY, FEET } from './draw';
import { World, fxLights } from './world';
import { setRimLights, lightSide } from './rimcard';
import { LitCard, LightPost, setCardLights, CardLight } from './lightkit';
import { AuditPass, AUDIT } from './audit';

const sunTarget = new THREE.Object3D();

const Setup: React.FC<{ t: number }> = ({ t }) => {
  const { gl, scene, camera } = useThree();
  const pal = palette(t);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = pal.exp;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = THREE.PCFSoftShadowMap;
  useMemo(() => {
    // Fallback RoomEnvironment only for interior/xray shots; exterior shots use real Poly Haven HDRI!
    const pm = new THREE.PMREMGenerator(gl);
    if (shotNo(t) === 6 || shotNo(t) === 7) {
      scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentIntensity = shotNo(t) === 7 ? 0.35 : 0.28;
    }
  }, [gl, scene, t]);
  const c = camAt(t);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...c.p);
  cam.up.set(0, 1, 0);
  cam.lookAt(...c.l);
  cam.rotateZ(c.r);
  cam.near = c.near;
  cam.far = 600;
  cam.fov = c.f;
  cam.updateProjectionMatrix();
  return null;
};

let BLOB: THREE.Texture | null = null;
const blobTex = () => {
  if (BLOB) return BLOB;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)');
  gr.addColorStop(0.45, 'rgba(0,0,0,0.5)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  BLOB = new THREE.CanvasTexture(c);
  return BLOB;
};

const Contact: React.FC<{ a: Actor }> = ({ a }) => {
  const s = a.s ?? 1;
  return (
    <mesh position={[a.pos[0], a.pos[1] + 0.015, a.pos[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
      <planeGeometry args={[0.62 * s, 0.34 * s]} />
      <meshBasicMaterial map={blobTex()} color="#1A0E38" transparent opacity={0.62} depthWrite={false} />
    </mesh>
  );
};

const Char: React.FC<{ a: Actor; cam: V3 }> = ({ a, cam }) => {
  const s = a.s ?? 1;
  const side = lightSide(a.pos, cam, 1.4 * s);
  const tex = charTexture(side ? { ...a.spec, shadeSide: (side > 0 ? -1 : 1) as 1 | -1 } : a.spec);
  const w = (CW / PX) * s, h = (CH / PX) * s;
  const feet = ((CH - (CANVAS_OY + FEET)) / PX) * s;
  const pitch = Math.atan2(cam[1] - (a.pos[1] + 0.9), Math.hypot(cam[0] - a.pos[0], cam[2] - a.pos[2]));
  const tilt = a.deck === 'boat' ? 0 : clamp((pitch - 0.25) * 0.75, 0, 0.06);
  return (
    <LitCard
      id={a.id}
      tex={tex}
      base={a.pos}
      w={w}
      h={h}
      yOff={-feet}
      pivot={a.pivot ?? 1.0 * s}
      roll={a.roll ?? 0}
      cam={cam}
      shadow={!a.noShadow}
      texPx={[CW, CH]}
      tilt={tilt}
    />
  );
};

export const Scene: React.FC<{ t: number; frame: number }> = ({ t, frame }) => {
  setFrame(frame);
  setLook('locked', false);
  const pal = palette(t), c = camAt(t), n = shotNo(t), tod = todOf(n);
  const camV = new THREE.Vector3(...c.p), lookV = new THREE.Vector3(...c.l);
  const dist = camV.distanceTo(lookV);
  const look = lookV.clone().sub(camV).normalize().multiplyScalar(Math.min(dist, 36)).add(camV);
  const sd = sunDir(t), sDist = 110;
  const halfView = Math.tan(((c.f * Math.PI) / 180) / 2) * Math.min(dist, 60);
  const sc = clamp(halfView * 1.7 + 6, 10, 42);

  // Pull raw actors directly so we keep exact staging cleanly (still filtered safely via castAt!)
  const rawActors = castAt(t);
  const actors = rawActors;
  const pts = fxLights(t).slice(0, 3);
  const card: CardLight[] = [
    { dir: sd, col: pal.sun, i: pal.sunI * 1.12, rim: tod === 'backlit' ? 2.4 : 0 },
    ...pts.map((l) => ({ pos: l.pos, col: l.col, i: l.i, rim: 2.6 })),
  ];
  AUDIT.actors = actors;
  const lead = actors[0];
  setCardLights(card, { amb: pal.amb, ambI: pal.ambI, at: lead?.pos ?? c.l, level: 1.32 / pal.exp });
  setRimLights([
    { dir: sd, col: pal.sun, s: pal.sunI * 0.16, shadow: false },
    ...pts.map((l, i) => ({ pos: l.pos, col: l.col, s: l.i * 0.35, shadow: i === 0 })),
  ]);
  const audit = (getInputProps() as { audit?: boolean }).audit;
  // Touch castLook import so tree-shaking stays happy without altering deterministic staging
  void castLook;

  return (
    <>
      <Setup t={t} />
      <color attach="background" args={[pal.fog]} />
      <fog attach="fog" args={[pal.fog, pal.fogNear, pal.fogFar]} />
      <hemisphereLight args={[pal.hemiTop, pal.hemiBot, pal.hemi]} />
      <primitive object={sunTarget} position={[look.x, look.y, look.z]} />
      <directionalLight
        target={sunTarget}
        position={[look.x + sd[0] * sDist, look.y + sd[1] * sDist, look.z + sd[2] * sDist]}
        intensity={pal.sunI * 1.12}
        color={pal.sun}
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-normalBias={0.025}
        shadow-camera-left={-sc}
        shadow-camera-right={sc}
        shadow-camera-top={sc}
        shadow-camera-bottom={-sc}
        shadow-camera-near={20}
        shadow-camera-far={240}
        shadow-bias={-0.0004}
        shadow-radius={2.5}
      />
      {pts.map((l, i) => (
        <pointLight
          key={'pl' + i}
          position={l.pos}
          intensity={l.i}
          color={l.col}
          decay={2}
          distance={0}
          castShadow={i === 0}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-bias={-0.0015}
          shadow-radius={3}
          shadow-camera-near={0.05}
          shadow-camera-far={30}
        />
      ))}
      <World t={t} />
      {actors.map((a) => <Char key={a.id} a={a} cam={c.p} />)}
      {actors.map((a) => <Contact key={'c' + a.id} a={a} />)}
      {audit ? (
        <AuditPass frame={frame} />
      ) : (
        <LightPost
          fd={c.fd}
          ap={c.ap}
          bloom={tod === 'backlit' || tod === 'xray' ? 0.42 : tod === 'workshop' ? 0.34 : 0.16}
          expo={pal.exp}
          floors={n === 6 ? ['workshopFloor'] : undefined}
          metal={1.25}
        />
      )}
    </>
  );
};
