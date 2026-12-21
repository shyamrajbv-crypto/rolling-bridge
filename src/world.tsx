// Complete 3D World Assembler for "The Bridge That Walks Away" (London's Paddington Basin).
// Combines:
//  - Set 1: Ultra-detailed 360-degree London Paddington Basin & Grand Union Canal (x=0)
//  - Set 2: Glossy checkered ceramic workshop analogy cutaway (x=60)
//  - Set 3: Deep navy holographic blueprint X-ray studio (x=120)
import React from 'react';
import * as THREE from 'three';
import { shotNo, bridgeCurl, boatPose, swanPose, V3 } from './cues';
import { RollingBridge, BridgeAbutments } from './bridge';
import { BrickWarehouse, CanalPub, GlassTower, RedPhoneBox, ControlKiosk, FarTrainShed } from './buildings';
import {
  QuayBasin, StreetLamp, Bollard, IronRailing, ParkBench, BistroSet,
  LondonPlaneTree, CargoCluster, Planter, Narrowboat, QUAY_Y,
} from './canal';
import { AtmosphericSky } from './sky';
import { PhysicalCanalWater } from './water';
import { SculptedSwan } from './swan';
import { WorkshopAnalogy, WORKSHOP_ORIGIN } from './analogy';

export type FxLight = { pos: V3; col: string; i: number };

// Practical glowing light positions matched to each shot's visible light sources
export const fxLights = (t: number): FxLight[] => {
  const n = shotNo(t);
  if (n === 6) {
    // Overhead brass pendant lamp in workshop cutaway (balanced so tile wall stays crisp!)
    return [{ pos: [WORKSHOP_ORIGIN[0] + 0.2, 3.35, -0.15], col: '#FFE0A6', i: 11 }];
  }
  if (n === 7) {
    // Cyan X-ray studio hero glow
    return [
      { pos: [120, 4.5, 4.0], col: '#7AE8FF', i: 22 },
      { pos: [118.5, 2.5, -2.5], col: '#F6C84C', i: 14 },
    ];
  }
  if (n === 9) {
    // Golden-hour sunset: warm glowing Victorian streetlamps reflected in dark canal!
    return [
      { pos: [-5.3, QUAY_Y + 3.68, 4.8], col: '#FFA83B', i: 28 },
      { pos: [5.3, QUAY_Y + 3.68, 3.5], col: '#FFA83B', i: 24 },
      { pos: [-5.3, QUAY_Y + 3.68, -4.6], col: '#FFA83B', i: 20 },
    ];
  }
  // Subtle warm accent glow near kiosk / streetlamp
  if (n === 4) {
    return [{ pos: [-7.6, QUAY_Y + 1.6, -2.2], col: '#FFC858', i: 14 }];
  }
  return [];
};

// BLOCKBUSTER Holographic CAD Engineering Studio for Set 3 (S5B Cyan X-Ray at x = 120)
// Includes ghosted Paddington quay walls, narrowboat silhouette gliding beneath, floor protractor angle arc & floating telemetry rings!
const XRayStudio: React.FC<{ curl: number; t: number }> = ({ curl, t }) => {
  const pulse = 0.5 + 0.5 * Math.sin(t * 4.5);
  return (
    <group position={[120, 0, 0]}>
      <gridHelper args={[48, 48, '#56C2D7', '#133C54']} position={[0, 0.0, 0]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[70, 70]} />
        <meshBasicMaterial color="#05111D" />
      </mesh>
      {/* Glowing concentric CAD floor protractor / compass rings */}
      {[5.5, 8.2, 11.4].map((r, i) => (
        <mesh key={'pr' + i} rotation={[-Math.PI / 2, 0, 0]} position={[-1.6, 0.02, 0]}>
          <ringGeometry args={[r, r + 0.08, 64]} />
          <meshBasicMaterial color="#56C2D7" transparent opacity={0.34 - i * 0.08} />
        </mesh>
      ))}
      {/* Glowing cyan arc marking the 8-segment octagon sweep (0 -> 315 deg!) */}
      <mesh position={[-5.4, 3.05, -1.6]} rotation={[0, 0, 0]}>
        <ringGeometry args={[3.9, 4.05, 48, 1, 0, Math.PI * 1.75 * Math.min(1, curl + 0.15)]} />
        <meshBasicMaterial color="#63D584" transparent opacity={0.62} side={THREE.DoubleSide} />
      </mesh>
      {/* Ghosted holographic canal water ribbon */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.04, 0]}>
        <planeGeometry args={[10.5, 30]} />
        <meshStandardMaterial color="#18607D" emissive="#18607D" emissiveIntensity={0.45} transparent opacity={0.38} />
      </mesh>
      {/* Ghosted wireframe quay walls on both banks for instant scale context! */}
      {[-4.8, 4.8].map((wx, i) => (
        <mesh key={'gw' + i} position={[wx, 0.55, 0]}>
          <boxGeometry args={[1.4, 1.15, 22]} />
          <meshBasicMaterial color="#2D8AA8" wireframe transparent opacity={0.25} />
        </mesh>
      ))}
      {/* Ghosted narrowboat wireframe hull gliding through open clearance beneath! */}
      <group position={[1.4, 0.48, -2.5 + ((t * 1.2) % 8.0) - 2.0]}>
        <mesh>
          <boxGeometry args={[1.9, 0.8, 8.2]} />
          <meshBasicMaterial color="#63D584" wireframe transparent opacity={0.32} />
        </mesh>
        <mesh position={[0, 0.65, -0.3]}>
          <boxGeometry args={[1.6, 0.72, 6.2]} />
          <meshBasicMaterial color="#56C2D7" wireframe transparent opacity={0.26} />
        </mesh>
      </group>
      {/* Pulsing holographic joint telemetry halo behind curling bridge */}
      <mesh position={[-3.4, 2.2 + pulse * 0.15, -0.9]}>
        <ringGeometry args={[0.42, 0.52, 24]} />
        <meshBasicMaterial color="#F6C84C" transparent opacity={0.55 + pulse * 0.3} side={THREE.DoubleSide} />
      </mesh>
      {/* Hero X-Ray Bridge floating majestically at center frame */}
      <RollingBridge curl={curl} xray pos={[-5.4, 1.12, 0]} scale={1.12} />
    </group>
  );
};

export const World: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  const curl = bridgeCurl(t);
  const boat = boatPose(t);
  const swan = swanPose(t);
  const ng = n === 9 ? 2.2 : n === 5 || n === 4 ? 0.65 : n === 2 ? 0.35 : 0.3;
  const beaconOn = n === 4 ? t > 25.05 : n >= 5;

  return (
    <>
      <AtmosphericSky t={t} />

      {/* ==================== SET 1: LONDON PADDINGTON BASIN ==================== */}
      {n !== 6 && n !== 7 && (
        <group>
          <PhysicalCanalWater t={t} boatX={boat.x} boatZ={boat.z} swanX={swan.x} swanZ={swan.z} />
          <QuayBasin />
          <BridgeAbutments />

          {/* HERO: Mathematically exact 8-segment Rolling Bridge */}
          <RollingBridge curl={curl} />

          {/* Bridgekeeper's Hydraulic Control Kiosk */}
          <ControlKiosk pos={[-7.6, QUAY_Y, -2.2]} leverDown={beaconOn} beaconOn={beaconOn} />

          {/* Iconic Red London K6 Telephone Box */}
          <RedPhoneBox pos={[-10.9, QUAY_Y, 2.3]} rotY={Math.PI * 0.5} glow={0.6 + ng * 0.9} />

          {/* WEST QUAY BUILDINGS (Hero architectural framing!) */}
          <BrickWarehouse
            pos={[-16.4, QUAY_Y, -10.8]}
            rotY={Math.PI * 0.5}
            variant="red"
            signTitle="GRAND UNION WHARF"
            signSub="ESTABLISHED 1884 · PADDINGTON"
            w={18.5}
            d={10.2}
            floors={4}
            nightGlow={ng}
          />
          <CanalPub
            pos={[-16.2, QUAY_Y, 10.6]}
            rotY={Math.PI * 0.5}
            title="THE IRON OCTAGON"
            sub="CANAL PUB · COFFEE · ALES"
            nightGlow={ng}
          />
          {/* Modern stepped glass office tower rising behind Victorian brick warehouse */}
          <GlassTower pos={[-26.0, QUAY_Y, -22.5]} w={14} d={12.5} h={34} nightGlow={ng} />

          {/* EAST QUAY BUILDINGS */}
          <BrickWarehouse
            pos={[15.8, QUAY_Y, -7.2]}
            rotY={-Math.PI * 0.5}
            variant="yellow"
            signTitle="PADDINGTON LOCK"
            signSub="CANAL DEPOT · NO. 4"
            w={17.5}
            d={10.0}
            floors={3}
            nightGlow={ng}
          />
          <CanalPub
            pos={[15.8, QUAY_Y, 11.4]}
            rotY={-Math.PI * 0.5}
            title="CANAL BAKERY"
            sub="SOURDOUGH · TEA ROOM"
            awningA="#245B4D"
            shopCol="#284752"
            nightGlow={ng}
          />
          <GlassTower pos={[25.5, QUAY_Y, -21.0]} w={12.5} d={12} h={28} accent="#4A3E42" nightGlow={ng} />

          {/* Distant Victorian Paddington Train Shed & Chimney Horizon */}
          <FarTrainShed pos={[0, QUAY_Y, -46]} />

          {/* TWO ULTRA-DETAILED BRITISH NARROWBOATS */}
          <Narrowboat
            pos={[boat.x, 0.0, boat.z]}
            rotY={0}
            hullCol="#193C32"
            cabinCol="#1F4B3D"
            trimCol="#E5B749"
            t={t}
            lampOn={0.45 + ng * 0.7}
          />
          <Narrowboat
            pos={[3.35, 0.0, -23.5]}
            rotY={Math.PI}
            hullCol="#5E1D24"
            cabinCol="#6F232B"
            trimCol="#E5BA4E"
            t={t + 1.3}
            lampOn={0.4 + ng * 0.8}
          />

          {/* Sculpted Museum-Quality 3D Mute Swan Mascot */}
          <SculptedSwan pos={[swan.x, 0.0, swan.z]} rotY={0} t={t} />

          {/* Victorian Cast-Iron Street Lamps (both banks, glowing!) */}
          <StreetLamp pos={[-5.3, QUAY_Y, 4.8]} glow={0.7 + ng * 1.1} />
          <StreetLamp pos={[-5.3, QUAY_Y, -4.6]} glow={0.7 + ng * 1.1} />
          <StreetLamp pos={[-5.3, QUAY_Y, -14.8]} glow={0.6 + ng * 0.9} />
          <StreetLamp pos={[5.3, QUAY_Y, 3.5]} glow={0.7 + ng * 1.1} />
          <StreetLamp pos={[5.3, QUAY_Y, -5.6]} glow={0.7 + ng * 1.1} />
          <StreetLamp pos={[5.3, QUAY_Y, -14.8]} glow={0.6 + ng * 0.9} />

          {/* Cast-Iron Bollards with coiled hemp mooring ropes */}
          {[-12, -5.8, 2.6, 6.8, 12.2].map((bz, i) => (
            <React.Fragment key={'bl' + i}>
              <Bollard pos={[-4.95, QUAY_Y, bz]} rope={i % 2 === 0} />
              <Bollard pos={[4.95, QUAY_Y, bz + 0.6]} rope={i % 2 === 1} />
            </React.Fragment>
          ))}

          {/* Wrought-Iron Quay Railings (wide clean viewing opening around bridge & crowd!) */}
          <IronRailing pos={[-4.95, QUAY_Y, -10.8]} len={9.5} rotY={Math.PI * 0.5} />
          <IronRailing pos={[-4.95, QUAY_Y, 12.6]} len={7.8} rotY={Math.PI * 0.5} />
          <IronRailing pos={[4.95, QUAY_Y, -10.8]} len={9.5} rotY={Math.PI * 0.5} />
          <IronRailing pos={[4.95, QUAY_Y, 12.6]} len={7.8} rotY={Math.PI * 0.5} />

          {/* Outdoor Café Bistro Tables, Park Benches, Planters, Cargo Clusters & London Plane Trees */}
          <BistroSet pos={[-9.2, QUAY_Y, 7.6]} umbrella />
          <BistroSet pos={[-9.2, QUAY_Y, 12.6]} umbrella={false} />
          <BistroSet pos={[9.0, QUAY_Y, 8.8]} umbrella />
          <ParkBench pos={[-8.8, QUAY_Y, 4.4]} rotY={Math.PI * 0.5} />
          <ParkBench pos={[8.2, QUAY_Y, 2.8]} rotY={-Math.PI * 0.5} />
          <CargoCluster pos={[-9.6, QUAY_Y, -6.2]} rotY={0.4} />
          <CargoCluster pos={[8.8, QUAY_Y, -4.6]} rotY={-0.6} />
          <Planter pos={[-6.8, QUAY_Y, 7.2]} />
          <Planter pos={[6.6, QUAY_Y, 6.2]} />
          <Planter pos={[6.6, QUAY_Y, -2.6]} />
          <LondonPlaneTree pos={[-9.6, QUAY_Y, -18.5]} scale={1.15} />
          <LondonPlaneTree pos={[9.2, QUAY_Y, -16.8]} scale={1.08} />
          <LondonPlaneTree pos={[-10.4, QUAY_Y, 19.6]} scale={1.02} />
          <LondonPlaneTree pos={[9.6, QUAY_Y, 19.2]} scale={1.06} />
        </group>
      )}

      {/* ==================== SET 2: GLOSSY CHECKERED WORKSHOP ANALOGY ==================== */}
      {n === 6 && <WorkshopAnalogy curl={curl} t={t} />}

      {/* ==================== SET 3: BLUEPRINT CYAN X-RAY STUDIO ==================== */}
      {n === 7 && <XRayStudio curl={curl} t={t} />}
    </>
  );
};
