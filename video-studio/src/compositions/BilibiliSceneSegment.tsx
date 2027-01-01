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

function highlightText(text: string, keywords: string[], color: string): React.ReactNode {
  if (!keywords?.length) return text;
  const escaped = keywords.filter((k) => k?.trim()).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return text;
  const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'g'));
  return parts.map((p, i) =>
    keywords.includes(p) ? (
      <span key={i} style={{ color, fontWeight: 900 }}>
        {p}
      </span>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    )
  );
}

const BiliSubtitle: React.FC<{
  subtitles: SubtitleCue[];
  currentTimeSec: number;
  accent: string;
  bottomPx: number;
  isSerif: boolean;
  keywords?: string[];
}> = ({ subtitles, currentTimeSec, accent, bottomPx, isSerif, keywords = [] }) => {
  const active =
    subtitles.find((s) => currentTimeSec >= s.start && currentTimeSec <= s.end + 0.08) ||
    (currentTimeSec <= 0.35 ? subtitles[0] : undefined);
  if (!active) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 140,
        right: 140,
        bottom: Math.max(46, bottomPx - 66),
        display: 'flex',
        justifyContent: 'center',
        zIndex: 40,
      }}
    >
      <div
        style={{
          fontFamily: isSerif ? '"Noto Serif CJK SC", serif' : '"Noto Sans CJK SC", sans-serif',
          fontSize: 38,
          fontWeight: 700,
          lineHeight: 1.32,
          color: '#F8FAFC',
          backgroundColor: 'rgba(10, 15, 22, 0.86)',
          borderBottom: `3px solid ${accent}`,
          borderRadius: 10,
          padding: '10px 28px',
          textAlign: 'center',
          boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
        }}
      >
        {highlightText(active.text, keywords, accent)}
      </div>
    </div>
  );
};

export const BilibiliSceneSegment: React.FC<SegmentProps> = (props) => {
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
  const accent = theme.accent || '#00A1D6';
  const isSerif = theme.heading_style === 'editorial_serif';
  const fontHead = isSerif ? '"Noto Serif CJK SC", serif' : '"Noto Sans CJK SC", sans-serif';

  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 100 } });
  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.05]);
  const progress = globalStartRatio + (globalEndRatio - globalStartRatio) * Math.min(1, frame / Math.max(1, durationInFrames - 1));

  const safeTop = safeZone?.top_px ?? 72;
  const safeBottom = safeZone?.bottom_px ?? 130;
  const safeLeft = safeZone?.left_px ?? 80;
  const safeRight = safeZone?.right_px ?? 80;

  const renderLeftMedia = () => {
    if (scene.assetRel && scene.isVideoAsset) {
      return (
        <div style={{ width: '100%', height: 610, borderRadius: 20, overflow: 'hidden', border: `2px solid ${theme.card_border}`, backgroundColor: '#000' }}>
          <OffthreadVideo src={staticFile(scene.assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} muted />
        </div>
      );
    }

    if (scene.visual_type === 'source_evidence' && scene.assetRel) {
      const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.07]);
      return (
        <div style={{ width: '100%', borderRadius: 18, overflow: 'hidden', border: `2px solid ${theme.card_border}`, background: '#0E141B', boxShadow: '0 24px 60px rgba(0,0,0,0.45)' }}>
          <div style={{ height: 42, background: 'rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', padding: '0 18px', gap: 9 }}>
            <span style={{ width: 11, height: 11, borderRadius: 99, background: '#EF4444' }} />
            <span style={{ width: 11, height: 11, borderRadius: 99, background: '#F59E0B' }} />
            <span style={{ width: 11, height: 11, borderRadius: 99, background: '#10B981' }} />
            <span style={{ marginLeft: 10, fontSize: 18, color: theme.text_muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {scene.source_url || '一手公开信源实拍'}
            </span>
          </div>
          <div style={{ width: '100%', height: 560, overflow: 'hidden' }}>
            <Img src={staticFile(scene.assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', transform: `scale(${zoom})` }} />
          </div>
        </div>
      );
    }

    if (scene.visual_type === 'data_compare') {
      const bars = scene.metric_bars || [];
      return (
        <div style={{ width: '100%', background: theme.card_bg, border: `1.5px solid ${theme.card_border}`, borderRadius: 20, padding: '44px 42px', display: 'flex', flexDirection: 'column', gap: 32 }}>
          <div style={{ fontSize: 24, color: theme.text_muted }}>仅展示可核实的公开数据，未披露维度保持留白不编造</div>
          {bars.length > 0 ? bars.map((bar, i) => {
            const g = spring({ frame: Math.max(0, frame - i * 6 - 3), fps, config: { damping: 16, stiffness: 85 } });
            const ratio = Math.min(1, Math.max(0.05, bar.value / Math.max(bar.max || 100, 1)));
            return (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span style={{ fontSize: 28, fontWeight: 700, color: theme.text_primary }}>{bar.label}</span>
                  <span style={{ fontSize: 32, fontWeight: 900, color: i === 0 ? accent : theme.accent_secondary }}>
                    {Math.round(bar.value * g)}{bar.max === 100 ? '%' : ''}
                  </span>
                </div>
                <div style={{ width: '100%', height: 24, borderRadius: 12, background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                  <div style={{ width: `${ratio * g * 100}%`, height: '100%', borderRadius: 12, background: i === 0 ? accent : i === 1 ? theme.accent_secondary : '#10B981' }} />
                </div>
              </div>
            );
          }) : (
            <div style={{ fontSize: 28, color: theme.text_primary, lineHeight: 1.5 }}>
              {(scene.on_screen_bullets || []).slice(0, 3).join(' / ') || '暂无量化对比数据，已按事实留白处理。'}
            </div>
          )}
        </div>
      );
    }

    if (scene.visual_type === 'pitfall_card') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {(scene.on_screen_bullets || []).slice(0, 4).map((b, i) => {
            const s = spring({ frame: Math.max(0, frame - i * 7), fps, config: { damping: 15, stiffness: 110 } });
            const isPro = b.startsWith('优点') || b.startsWith('✓');
            return (
              <div
                key={i}
                style={{
                  background: isPro ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                  border: `1.5px solid ${isPro ? '#10B981' : theme.danger}`,
                  borderRadius: 16,
                  padding: '26px 28px',
                  fontSize: 30,
                  fontWeight: 700,
                  color: theme.text_primary,
                  opacity: s,
                  transform: `translateY(${interpolate(s, [0, 1], [18, 0])}px)`,
                }}
              >
                {b}
              </div>
            );
          })}
        </div>
      );
    }

    if (scene.assetRel) {
      return (
        <div style={{ width: '100%', height: 590, borderRadius: 20, overflow: 'hidden', border: `2px solid ${theme.card_border}`, boxShadow: '0 22px 54px rgba(0,0,0,0.45)' }}>
          <Img src={staticFile(scene.assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
        </div>
      );
    }

    return (
      <div style={{ width: '100%', background: theme.card_bg, border: `1.5px solid ${theme.card_border}`, borderRadius: 20, padding: '44px 40px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ fontSize: 22, letterSpacing: 2, color: accent, fontWeight: 800 }}>CHAPTER {String(sceneIndex + 1).padStart(2, '0')} · {domain}</div>
        <div style={{ fontFamily: fontHead, fontSize: 54, fontWeight: 900, lineHeight: 1.24, color: theme.text_primary }}>
          {scene.on_screen_title}
        </div>
        <div style={{ width: 120, height: 6, borderRadius: 4, background: accent }} />
        <div style={{ fontSize: 26, color: theme.text_muted, lineHeight: 1.5 }}>
          {scene.narration.slice(0, 72)}{scene.narration.length > 72 ? '…' : ''}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg_primary, fontFamily: '"Noto Sans CJK SC", sans-serif', overflow: 'hidden' }}>
      {scene.backdropRel && (
        <AbsoluteFill style={{ transform: `scale(${bgScale})` }}>
          <Img src={staticFile(scene.backdropRel)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: 'linear-gradient(120deg, rgba(8,12,18,0.68) 0%, rgba(8,12,18,0.42) 55%, rgba(8,12,18,0.72) 100%)' }} />

      {/* Top Chapter Ribbon */}
      <div style={{ position: 'absolute', top: Math.max(24, safeTop - 30), left: safeLeft, right: safeRight, zIndex: 30 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, fontSize: 22 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ background: accent, color: '#081016', fontWeight: 900, padding: '4px 14px', borderRadius: 6 }}>B站深度版 · {domain}</span>
            <span style={{ color: theme.text_primary, fontWeight: 700 }}>{scene.fact_tag || scene.role}</span>
          </div>
          <span style={{ color: theme.text_muted, fontWeight: 700 }}>第 {sceneIndex + 1} / {totalScenes} 章 · {scene.role}</span>
        </div>
        <div style={{ width: '100%', height: 6, background: 'rgba(255,255,255,0.14)', borderRadius: 6, overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(100, Math.max(2, progress * 100))}%`, height: '100%', background: accent }} />
        </div>
      </div>

      {/* Widescreen 2-Column Broadcast Layout */}
      <div
        style={{
          position: 'absolute',
          top: safeTop + 42,
          left: safeLeft,
          right: safeRight,
          bottom: safeBottom + 44,
          display: 'grid',
          gridTemplateColumns: '1.28fr 0.92fr',
          gap: 48,
          alignItems: 'center',
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [18, 0])}px)`,
          zIndex: 20,
        }}
      >
        <div>{renderLeftMedia()}</div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <h2 style={{ fontFamily: fontHead, fontSize: 48, fontWeight: 900, lineHeight: 1.24, margin: 0, color: theme.text_primary }}>
            {scene.on_screen_title}
          </h2>
          <div style={{ width: 90, height: 6, borderRadius: 4, background: theme.accent_secondary || accent }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {(scene.on_screen_bullets || []).slice(0, 4).map((b, i) => {
              const s = spring({ frame: Math.max(0, frame - i * 6 - 3), fps, config: { damping: 16, stiffness: 110 } });
              return (
                <div
                  key={i}
                  style={{
                    background: theme.card_bg,
                    border: `1.5px solid ${theme.card_border}`,
                    borderLeft: `6px solid ${i === 0 ? accent : theme.accent_secondary}`,
                    borderRadius: 12,
                    padding: '18px 22px',
                    fontSize: 27,
                    fontWeight: 700,
                    lineHeight: 1.38,
                    color: theme.text_primary,
                    opacity: s,
                    transform: `translateX(${interpolate(s, [0, 1], [24, 0])}px)`,
                  }}
                >
                  {b}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <BiliSubtitle
        subtitles={subtitles || []}
        currentTimeSec={tSec}
        accent={accent}
        bottomPx={safeBottom}
        isSerif={isSerif}
        keywords={scene.highlight_keywords || []}
      />
    </AbsoluteFill>
  );
};
