// Complete 3D World Assembler for "The Bridge That Walks Away" (London's Paddington Basin).
// Combines:
//  - Set 1: Ultra-detailed 360-degree London Paddington Basin & Grand Union Canal (x=0)
//  - Set 2: Glossy checkered ceramic workshop analogy cutaway (x=60)
//  - Set 3: Deep navy holographic blueprint X-ray studio (x=120)
import React from 'react';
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

// Glowing blueprint drafting grid for Set 3 (S5B Cyan X-Ray Studio at x = 120)
const XRayStudio: React.FC<{ curl: number }> = ({ curl }) => (
  <group position={[120, 0, 0]}>
    <gridHelper args={[44, 44, '#56C2D7', '#1C4D66']} position={[0, 0.0, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
      <planeGeometry args={[60, 60]} />
      <meshBasicMaterial color="#071624" />
    </mesh>
    {/* Holographic water ribbon underneath */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
      <planeGeometry args={[11, 26]} />
      <meshStandardMaterial color="#18607D" emissive="#18607D" emissiveIntensity={0.4} transparent opacity={0.45} />
    </mesh>
    {/* Hero X-Ray Bridge floating clearly at center frame */}
    <RollingBridge curl={curl} xray pos={[-5.4, 1.1, 0]} scale={1.08} />
  </group>
);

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
      {n === 6 && <WorkshopAnalogy curl={curl} />}

      {/* ==================== SET 3: BLUEPRINT CYAN X-RAY STUDIO ==================== */}
      {n === 7 && <XRayStudio curl={curl} />}
    </>
  );
};
