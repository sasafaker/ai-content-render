import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import type { SegmentProps, SubtitleCue } from '../types';

const XhsSubtitle: React.FC<{
  subtitles: SubtitleCue[];
  currentTimeSec: number;
  accent: string;
  bottomPx: number;
}> = ({ subtitles, currentTimeSec, accent, bottomPx }) => {
  const active =
    subtitles.find((s) => currentTimeSec >= s.start && currentTimeSec <= s.end + 0.08) ||
    (currentTimeSec <= 0.35 ? subtitles[0] : undefined);
  if (!active) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 56,
        right: 112,
        bottom: Math.max(80, bottomPx - 95),
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
      }}
    >
      <div
        style={{
          fontFamily: '"Noto Sans CJK SC", sans-serif',
          fontSize: 40,
          fontWeight: 800,
          lineHeight: 1.32,
          color: '#FFFFFF',
          backgroundColor: 'rgba(24, 24, 27, 0.88)',
          borderRadius: 999,
          border: `2px solid ${accent}`,
          padding: '12px 30px',
          textAlign: 'center',
          boxShadow: '0 10px 24px rgba(0,0,0,0.22)',
        }}
      >
        {active.text}
      </div>
    </div>
  );
};

export const XiaohongshuSceneSegment: React.FC<SegmentProps> = (props) => {
  const {
    domain,
    strategy,
    safeZone,
    sceneIndex,
    totalScenes,
    durationInFrames,
    fps,
    globalStartRatio,
    globalEndRatio,
    scene,
    subtitles,
  } = props;
  const frame = useCurrentFrame();
  const tSec = frame / fps;
  const theme = strategy.visual_theme;
  const accent = theme.accent || '#FF2442';
  const enter = spring({ frame, fps, config: { damping: 20, stiffness: 95 } });
  const progress = globalStartRatio + (globalEndRatio - globalStartRatio) * Math.min(1, frame / Math.max(1, durationInFrames - 1));

  const safeTop = safeZone?.top_px ?? 120;
  const safeBottom = safeZone?.bottom_px ?? 240;
  const safeLeft = safeZone?.left_px ?? 52;
  const safeRight = safeZone?.right_px ?? 110;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg_primary,
        fontFamily: '"Noto Sans CJK SC", sans-serif',
        overflow: 'hidden',
      }}
    >
      {scene.backdropRel && (
        <AbsoluteFill style={{ opacity: 0.72 }}>
          <Img src={staticFile(scene.backdropRel)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      <AbsoluteFill
        style={{
          background: 'linear-gradient(180deg, rgba(255,252,248,0.68) 0%, rgba(255,250,244,0.45) 55%, rgba(248,242,235,0.78) 100%)',
        }}
      />

      {/* Top Editorial Note Header */}
      <div style={{ position: 'absolute', top: Math.max(46, safeTop - 44), left: safeLeft, right: safeRight, zIndex: 30 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ background: accent, color: '#FFFFFF', fontSize: 24, fontWeight: 900, padding: '6px 18px', borderRadius: 999 }}>
              小红书干货 · {domain}
            </span>
            <span style={{ background: 'rgba(24,24,27,0.08)', color: theme.text_primary, fontSize: 22, fontWeight: 700, padding: '6px 16px', borderRadius: 999 }}>
              {scene.fact_tag || scene.role}
            </span>
          </div>
          <span style={{ color: theme.text_muted, fontSize: 22, fontWeight: 700 }}>
            {sceneIndex + 1}/{totalScenes}
          </span>
        </div>
        <div style={{ width: '100%', height: 6, borderRadius: 6, background: 'rgba(24,24,27,0.12)', overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(100, Math.max(4, progress * 100))}%`, height: '100%', background: accent }} />
        </div>
      </div>

      {/* Magazine Card Body (distinct light-warm aesthetic vs Douyin dark punch!) */}
      <div
        style={{
          position: 'absolute',
          top: safeTop + 34,
          left: safeLeft,
          right: safeRight,
          bottom: safeBottom + 42,
          background: 'rgba(255,255,255,0.92)',
          borderRadius: 28,
          border: `2px solid ${theme.card_border}`,
          boxShadow: '0 18px 48px rgba(24, 24, 27, 0.08)',
          padding: '38px 36px',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [22, 0])}px)`,
          overflow: 'hidden',
          zIndex: 20,
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: 52,
            fontWeight: 900,
            lineHeight: 1.24,
            color: theme.text_primary,
            letterSpacing: -0.5,
          }}
        >
          {scene.on_screen_title}
        </h2>
        <div style={{ width: 92, height: 8, borderRadius: 6, background: accent }} />

        {scene.assetRel && scene.isVideoAsset ? (
          <div style={{ width: '100%', height: 470, borderRadius: 20, overflow: 'hidden', background: '#000' }}>
            <OffthreadVideo src={staticFile(scene.assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
          </div>
        ) : scene.assetRel ? (
          <div style={{ width: '100%', height: 460, borderRadius: 20, overflow: 'hidden', border: '1.5px solid rgba(24,24,27,0.10)', boxShadow: '0 10px 26px rgba(0,0,0,0.08)' }}>
            <Img src={staticFile(scene.assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
          </div>
        ) : null}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: scene.assetRel ? 4 : 26 }}>
          {(scene.on_screen_bullets || []).slice(0, 4).map((b, i) => {
            const s = spring({ frame: Math.max(0, frame - i * 6 - 3), fps, config: { damping: 16, stiffness: 110 } });
            const isPitfall = scene.visual_type === 'pitfall_card';
            return (
              <div
                key={i}
                style={{
                  background: isPitfall ? '#FEF2F2' : '#FAF8F5',
                  border: `1.5px solid ${isPitfall ? 'rgba(220,38,38,0.28)' : 'rgba(24,24,27,0.09)'}`,
                  borderRadius: 18,
                  padding: '22px 24px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 18,
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [14, 0])}px)`,
                }}
              >
                <span
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 999,
                    background: isPitfall ? '#DC2626' : accent,
                    color: '#FFFFFF',
                    fontSize: 22,
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isPitfall ? '!' : i + 1}
                </span>
                <span style={{ fontSize: 32, fontWeight: 800, color: theme.text_primary, lineHeight: 1.32 }}>
                  {b.replace(/^[✗×✓!]\s*/, '')}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <XhsSubtitle
        subtitles={subtitles || []}
        currentTimeSec={tSec}
        accent={accent}
        bottomPx={safeBottom}
      />
    </AbsoluteFill>
  );
};
