import React from 'react';

/**
 * Ricks Clips / Segment Zero reusable 2D overlay & transition components (1080x1920 @ 30fps).
 * Every color, size, position, and timing matches the pixel-verified audit of vid1-vid3.
 */

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

// 1. Dark navy pill verdict/callout badge (GRIP X #F95D4D / GRIP ✓ #63D584 / $ PAID / 1 TON)
export const RicksPillBadge: React.FC<{
  label: string;
  symbol?: string;
  variant?: 'pass' | 'fail' | 'info';
  xPct?: number;
  yPct?: number;
  scale?: number;
}> = ({ label, symbol, variant = 'info', xPct = 50, yPct = 89.5, scale = 1 }) => {
  const border = variant === 'pass' ? '#63D584' : variant === 'fail' ? '#F95D4D' : '#56C2D7';
  const bg = variant === 'pass' ? '#101C2C' : '#101D2D';
  return (
    <div style={{
      position: 'absolute', left: `${xPct}%`, top: `${yPct}%`,
      transform: `translate(-50%, -50%) scale(${scale})`,
      backgroundColor: bg, border: `5px solid ${border}`, borderRadius: 999,
      padding: '12px 30px', display: 'flex', alignItems: 'center', gap: 14,
      boxShadow: '0 8px 24px rgba(0,0,0,0.48)', whiteSpace: 'nowrap',
    }}>
      <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 34, color: '#FFFFFF', letterSpacing: 0.8, whiteSpace: 'nowrap' }}>
        {label}
      </span>
      {symbol && (
        <span style={{ fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 34, color: border, whiteSpace: 'nowrap' }}>
          {symbol}
        </span>
      )}
    </div>
  );
};

// 2. Steam / Fog Cream-Flash Time-Skip Wipe (#FDEDD6 -> #F6E6D0 -> #E6D9C2, 12-18 frames @ 30fps)
export const SteamFlashWipe: React.FC<{ t: number; centerS: number; durationS?: number }> = ({
  t, centerS, durationS = 0.5,
}) => {
  const d = Math.abs(t - centerS) / (durationS * 0.5);
  if (d >= 1) return null;
  const op = Math.pow(1 - d, 1.4);
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none', opacity: op,
      background: 'radial-gradient(circle at 50% 45%, #FDEDD6 0%, #F6E6D0 55%, #E6D9C2 100%)',
    }} />
  );
};

// 3. Sliding Binocular Iris Shutter Wipe (6-10 frames dropping downward)
export const BinocularIrisWipe: React.FC<{ progress: number }> = ({ progress }) => {
  const p = clamp01(progress);
  const cy = -420 + p * 1380;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <defs>
        <mask id="binoc-mask">
          <rect width={1080} height={1920} fill="white" />
          <circle cx={350} cy={cy} r={340} fill="black" />
          <circle cx={730} cy={cy} r={340} fill="black" />
        </mask>
      </defs>
      <rect width={1080} height={1920} fill="#050507" mask="url(#binoc-mask)" />
    </svg>
  );
};

// 4. Anti-crop drifting watermark (jumps cleanly between mid-left and upper-right safe zones)
export const DriftingWatermark: React.FC<{ t: number; text?: string; switchEveryS?: number }> = ({
  t, text = 'Ø SEGMENT ZERO', switchEveryS = 14,
}) => {
  const slot = Math.floor(t / switchEveryS) % 2;
  const left = slot === 0 ? '24%' : '76%';
  const top = slot === 0 ? '56%' : '14%';
  return (
    <div style={{
      position: 'absolute', left, top, transform: 'translate(-50%, -50%)',
      fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: 2.5,
      color: 'rgba(255,255,255,0.48)', textShadow: '0 2px 6px rgba(0,0,0,0.45)',
      pointerEvents: 'none', whiteSpace: 'nowrap',
    }}>
      {text}
    </div>
  );
};

// 5. Archival Museum Proof Card (#EDEBD6 cream border, B&W live frame, serif label)
export const ArchivalPhotoCard: React.FC<{
  caption: string; opacity?: number; children: React.ReactNode;
}> = ({ caption, opacity = 1, children }) => (
  <div style={{
    position: 'absolute', inset: 0, backgroundColor: '#EDEBD6', opacity,
    padding: '92px 54px 82px', display: 'flex', flexDirection: 'column', alignItems: 'center',
  }}>
    <div style={{
      fontFamily: 'Georgia, serif', fontSize: 26, letterSpacing: 3, color: '#2B2823',
      marginBottom: 24, textTransform: 'uppercase',
    }}>
      {caption}
    </div>
    <div style={{
      position: 'relative', width: '100%', flex: 1, overflow: 'hidden',
      filter: 'grayscale(1) contrast(1.08) sepia(0.08)', boxShadow: '0 10px 30px rgba(0,0,0,0.22)',
    }}>
      {children}
    </div>
  </div>
);

// 6. Top-Center Elevation Progress HUD (#F5C838 active hill + live hero/rival dots)
export const ElevationHud: React.FC<{
  activeHill: 1 | 2 | 3; heroProgress: number; rivalProgress: number;
}> = ({ activeHill, heroProgress, rivalProgress }) => {
  const xDot = (p: number) => 24 + clamp01(p) * 392;
  const yDot = (p: number) => 78 - clamp01(p) * 44;
  return (
    <div style={{ position: 'absolute', top: 112, left: '50%', transform: 'translateX(-50%)', pointerEvents: 'none' }}>
      <svg width={440} height={110}>
        <rect x={4} y={4} width={432} height={102} rx={24} fill="#101C2C" stroke="#5A6678" strokeWidth={4} />
        <path d="M 24 84 L 155 72 L 155 92 L 24 92 Z" fill={activeHill === 1 ? '#F5C838' : '#26394D'} />
        <path d="M 155 72 L 285 52 L 285 92 L 155 92 Z" fill={activeHill === 2 ? '#F5C838' : '#26394D'} />
        <path d="M 285 52 L 416 28 L 416 92 L 285 92 Z" fill={activeHill === 3 ? '#F5C838' : '#26394D'} />
        <path d="M 24 84 L 155 72 L 285 52 L 416 28" fill="none" stroke="#FFFFFF" strokeWidth={4} />
        {[1, 2, 3].map((n, idx) => (
          <text key={n} x={90 + idx * 130} y={86} textAnchor="middle" fill={activeHill === n ? '#101C2C' : '#FFFFFF'}
            fontFamily="Inter, sans-serif" fontWeight={900} fontSize={24}>{n}</text>
        ))}
        <circle cx={xDot(rivalProgress)} cy={yDot(rivalProgress) - 10} r={10} fill="#CD4B48" stroke="#FFFFFF" strokeWidth={3} />
        <circle cx={xDot(heroProgress)} cy={yDot(heroProgress) - 10} r={10} fill="#2C6876" stroke="#FFFFFF" strokeWidth={3} />
      </svg>
    </div>
  );
};

// 7. End-Card CTA ("COMMENT ZERO" Gen 1 peach #F8B25C or Gen 2 yellow #F6E10A + animated ZERO| pill)
export const CommentZeroCTA: React.FC<{
  t: number; startS: number; keyword?: string; mode?: 'gen2_comment_bar' | 'gen1_3d_reels';
}> = ({ t, startS, keyword = 'ZERO', mode = 'gen2_comment_bar' }) => {
  const dt = t - startS;
  if (dt < 0) return null;
  const typedCount = Math.min(keyword.length, Math.max(0, Math.floor((dt - 0.35) / 0.14)));
  const typed = keyword.slice(0, typedCount);
  const cursorOn = Math.floor(dt * 3) % 2 === 0;
  if (mode === 'gen1_3d_reels') {
    const zOp = clamp01((dt - 0.2) / 0.25);
    const sOp = clamp01((dt - 0.45) / 0.25);
    return (
      <div style={{ position: 'absolute', top: 180, left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>
        <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 64, color: '#FFFFFF', WebkitTextStroke: '8px #211C1E', paintOrder: 'stroke fill' }}>COMMENT</div>
        <div style={{ opacity: zOp, fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 168, lineHeight: 0.92, color: '#F8B25C', WebkitTextStroke: '10px #211C1E', paintOrder: 'stroke fill' }}>{keyword}</div>
        <div style={{ opacity: sOp, marginTop: 18, fontFamily: 'Inter, sans-serif', fontWeight: 800, fontSize: 38, lineHeight: 1.2, color: '#FFFFFF', textShadow: '0 3px 12px rgba(0,0,0,0.65)' }}>
          How to make this<br />style of 3D Reels
        </div>
      </div>
    );
  }
  return (
    <>
      <div style={{ position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', pointerEvents: 'none' }}>
        <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 36, color: '#FFFFFF', letterSpacing: 1, WebkitTextStroke: '6px #000', paintOrder: 'stroke fill' }}>
          WANT TO MAKE VIDEOS LIKE THIS?
        </div>
        <div style={{ fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 98, color: '#F6E10A', WebkitTextStroke: '14px #000000', paintOrder: 'stroke fill', marginTop: 4 }}>
          COMMENT {keyword}
        </div>
      </div>
      <div style={{ position: 'absolute', top: 1510, left: 72, right: 72, pointerEvents: 'none' }}>
        <div style={{
          backgroundColor: '#F5F4EF', borderRadius: 999, padding: '16px 22px',
          display: 'flex', alignItems: 'center', gap: 18, boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
        }}>
          <div style={{ width: 52, height: 52, borderRadius: '50%', backgroundColor: '#EE8749', border: '4px solid #FFFFFF' }} />
          <div style={{ flex: 1, fontFamily: 'Inter, sans-serif', fontWeight: 900, fontSize: 38, color: '#111111' }}>
            {typed}{cursorOn ? '|' : ''}
          </div>
          <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: '#2B7EFF', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontSize: 28, fontWeight: 900 }}>
            ➤
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: 12, fontFamily: 'Inter, sans-serif', fontStyle: 'italic', fontSize: 22, color: '#FFFFFF', textShadow: '0 2px 6px rgba(0,0,0,0.75)' }}>
          I&apos;ll DM you how · follow first so the DM can reach you
        </div>
      </div>
    </>
  );
};
