import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, delayRender, continueRender, getInputProps } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { Scene } from './Scene';
import { FPS, shotNo } from './cues';
import { RicksPillBadge, SteamFlashWipe, ArchivalPhotoCard, CommentZeroCTA } from './RicksClipsOverlays';
import { loadAllAssets } from './assets';
import words from './words.json';

const inter = loadInter('normal', { weights: ['700', '900'] });

// Ricks Clips / Segment Zero caption lane: hard-locked 68.0%-71.1% Y (~1306px, 58px cap height), 1-2 words/beat, punctuation kept!
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const W = words as { w: string; s: number; e: number }[];
  const chunks: { text: string; s: number; e: number }[] = [];
  for (let k = 0; k < W.length; k++) {
    const cur = W[k], next = W[k + 1];
    const canPair = next && (next.s - cur.e) < 0.16 && (cur.w.length + next.w.length <= 13) && !/[.!?;:]$/.test(cur.w);
    if (canPair) {
      chunks.push({ text: `${cur.w} ${next.w}`, s: cur.s, e: next.e });
      k++;
    } else {
      chunks.push({ text: cur.w, s: cur.s, e: cur.e });
    }
  }
  let i = -1;
  for (let k = 0; k < chunks.length; k++) {
    if (chunks[k].s <= t + 0.02) i = k; else break;
  }
  if (i < 0) return null;
  const nextS = i + 1 < chunks.length ? chunks[i + 1].s : chunks[i].e + 0.35;
  if (t > Math.min(chunks[i].e + 0.35, nextS)) return null;
  const pop = Math.min(1, (t - chunks[i].s + 0.02) / 0.06);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1306, textAlign: 'center', pointerEvents: 'none' }}>
      <span style={{
        display: 'inline-block',
        transform: `scale(${0.9 + 0.1 * pop})`,
        fontFamily: inter.fontFamily,
        fontWeight: 900,
        fontSize: 58,
        lineHeight: 1.05,
        color: '#FFFFFF',
        WebkitTextStroke: '10px #000000',
        paintOrder: 'stroke fill',
        textShadow: '0 4px 10px rgba(0,0,0,0.55)',
      }}>{chunks[i].text.replace(/["“”]/g, '')}</span>
    </div>
  );
};

// Shot-synced Ricks Clips dark-navy HUD pill badges
const HudOverlays: React.FC<{ t: number }> = ({ t }) => {
  const n = shotNo(t);
  return (
    <>
      {n === 1 && (
        <>
          <RicksPillBadge label="12 METERS · 4.5 TONNES" variant="info" xPct={50} yPct={12} scale={0.86} />
          <RicksPillBadge label="8 STEEL SEGMENTS" variant="info" xPct={50} yPct={84.5} scale={0.86} />
        </>
      )}
      {n === 2 && t > 9.8 && (
        <RicksPillBadge label="DRAWBRIDGE" symbol="✗" variant="fail" xPct={50} yPct={85.5} scale={0.92} />
      )}
      {n === 3 && t > 16.9 && (
        <RicksPillBadge label="SWAN PASS" symbol="✓" variant="pass" xPct={50} yPct={85.5} scale={0.92} />
      )}
      {n === 4 && t > 21.6 && (
        <RicksPillBadge label="12:00 PM · ROLL!" variant="info" xPct={50} yPct={85.5} scale={0.95} />
      )}
      {n === 5 && (
        <>
          <RicksPillBadge label="6m OCTAGON" symbol="✓" variant="pass" xPct={50} yPct={12.5} scale={0.92} />
          {t > 25.8 && <RicksPillBadge label="CANAL CLEAR" symbol="✓" variant="pass" xPct={50} yPct={85.5} scale={0.92} />}
        </>
      )}
      {n === 6 && (
        <>
          <RicksPillBadge label="HYDRAULIC SYRINGE" variant="info" xPct={50} yPct={12.5} scale={0.88} />
          <RicksPillBadge label="TOP SHRINKS → CURLS ↑" variant="pass" xPct={50} yPct={85.5} scale={0.88} />
        </>
      )}
      {n === 7 && (
        <>
          <RicksPillBadge label="14 HYDRAULIC RAMS" variant="info" xPct={50} yPct={12.5} scale={0.90} />
          <RicksPillBadge label="8 TRIANGULAR BAYS" variant="pass" xPct={50} yPct={85.5} scale={0.90} />
        </>
      )}
    </>
  );
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const n = shotNo(t);
  const [handle] = useState(() => delayRender('fonts+assets'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([inter.waitUntilDone(), document.fonts.ready, loadAllAssets()]).then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  const props = getInputProps() as { noCaptions?: boolean; noAudio?: boolean };

  const canvas = ready && (
    <ThreeCanvas
      width={1080}
      height={1920}
      dpr={1}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ fov: 54, position: [3.8, 3.6, 13.8] }}
      shadows
    >
      <Scene t={t} frame={frame} />
    </ThreeCanvas>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#10141C' }}>
      {n === 8 ? (
        <ArchivalPhotoCard caption="PADDINGTON BASIN · LONDON 2004">
          {canvas}
        </ArchivalPhotoCard>
      ) : (
        canvas
      )}
      <HudOverlays t={t} />
      {/* Cream steam-flash transition wipe on button press! */}
      <SteamFlashWipe t={t} centerS={22.9} durationS={0.55} />
      {!props.noCaptions && <Captions t={t} />}
      {/* Gen 2 "COMMENT ZERO" live CTA overlapping golden-hour finale */}
      <CommentZeroCTA t={t} startS={48.0} keyword="ZERO" mode="gen2_comment_bar" />
      {!props.noAudio && <Audio src={staticFile('mix.wav')} />}
    </AbsoluteFill>
  );
};
