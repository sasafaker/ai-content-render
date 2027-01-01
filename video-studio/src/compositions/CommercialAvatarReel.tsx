import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { CommercialSegmentProps, SubtitleCue } from '../types';

const FONT_SANS = '"Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';

function renderHighlighted(text: string, keywords: string[], color: string): React.ReactNode {
  const limited = (keywords || []).map((k) => String(k || '').trim()).filter((k) => k.length > 0 && k.length <= 8).slice(0, 2);
  if (!limited.length) return text;
  const escaped = limited.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  return text.split(regex).map((part, idx) =>
    limited.includes(part) ? (
      <span
        key={idx}
        style={{
          color,
          display: 'inline-block',
          transform: 'scale(1.08)',
          margin: '0 3px',
          textShadow: `0 0 22px ${color}66, 0 4px 12px rgba(0,0,0,0.92)`,
        }}
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

const FilmGrain: React.FC = () => (
  <svg
    style={{
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      opacity: 0.038,
      pointerEvents: 'none',
      mixBlendMode: 'overlay',
      zIndex: 90,
    }}
  >
    <filter id="grainFilter">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
    </filter>
    <rect width="100%" height="100%" filter="url(#grainFilter)" />
  </svg>
);

const AudioBars: React.FC<{ energy: number; accent: string; count?: number; height?: number }> = ({
  energy,
  accent,
  count = 5,
  height = 24,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4, height }}>
      {Array.from({ length: count }).map((_, i) => {
        const wave = 0.3 + 0.7 * Math.abs(Math.sin(frame * 0.35 + i * 1.15));
        const h = Math.max(4, Math.round(height * Math.min(1, wave * (0.55 + energy * 0.7))));
        return (
          <div
            key={i}
            style={{
              width: 4,
              height: h,
              borderRadius: 99,
              backgroundColor: accent,
              boxShadow: `0 0 8px ${accent}`,
            }}
          />
        );
      })}
    </div>
  );
};

const HostMedia: React.FC<{
  avatarRel: string;
  isVideo: boolean;
  scale?: number;
  translateY?: number;
  filterCss?: string;
  objectPosition?: string;
}> = ({ avatarRel, isVideo, scale = 1, translateY = 0, filterCss = 'contrast(1.04) saturate(1.05)', objectPosition = '50% 22%' }) => {
  const src = staticFile(avatarRel);
  const style: React.CSSProperties = {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition,
    transform: `scale(${scale.toFixed(4)}) translateY(${translateY.toFixed(1)}px)`,
    filter: filterCss,
  };
  if (isVideo) {
    return <OffthreadVideo src={src} muted style={style} />;
  }
  return <Img src={src} style={style} />;
};

const ViralSubtitle: React.FC<{
  subtitles: SubtitleCue[];
  currentTimeSec: number;
  fps: number;
  keywords: string[];
  accent: string;
  bottomPx: number;
  leftPx: number;
  rightPx: number;
  fontSize: number;
}> = ({ subtitles, currentTimeSec, fps, keywords, accent, bottomPx, leftPx, rightPx, fontSize }) => {
  const idx = subtitles.findIndex((s) => currentTimeSec >= s.start && currentTimeSec <= s.end + 0.08);
  const active = idx >= 0 ? subtitles[idx] : currentTimeSec <= 0.35 ? subtitles[0] : undefined;
  if (!active) return null;

  const localSec = Math.max(0, currentTimeSec - active.start);
  const pop = spring({ frame: Math.round(localSec * fps), fps, config: { damping: 16, stiffness: 200 } });
  const scale = interpolate(pop, [0, 1], [0.94, 1.0]);
  const text = active.text.trim();
  const isLong = text.length > 14;

  return (
    <div
      style={{
        position: 'absolute',
        left: leftPx,
        right: rightPx,
        bottom: bottomPx,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 60,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          fontFamily: FONT_SANS,
          fontSize: isLong ? Math.max(36, fontSize - 6) : fontSize,
          fontWeight: 900,
          color: '#FFFFFF',
          textAlign: 'center',
          letterSpacing: 1.0,
          lineHeight: 1.24,
          maxWidth: '94%',
          WebkitTextStroke: `${Math.max(4, Math.round(fontSize * 0.13))}px rgba(6, 8, 14, 0.94)`,
          paintOrder: 'stroke fill',
          textShadow: '0 8px 24px rgba(0,0,0,0.88), 0 2px 6px rgba(0,0,0,0.95)',
          transform: `scale(${scale.toFixed(3)})`,
          whiteSpace: 'normal',
          textWrap: 'balance',
          wordBreak: 'keep-all',
          overflowWrap: 'break-word',
        }}
      >
        {renderHighlighted(text, keywords, accent === '#F43F5E' ? '#FACC15' : accent)}
      </div>
    </div>
  );
};

export const CommercialAvatarReel: React.FC<CommercialSegmentProps> = (props) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const durFrames = Math.max(30, props.durationInFrames || 120);
  const progress = Math.min(1, Math.max(0, frame / durFrames));
  const currentTimeSec = frame / fps;
  const isLandscape = width > height;
  const isXhs = props.platform === 'xiaohongshu' || (width === 1080 && height === 1440);

  const theme = props.strategy?.visual_theme || ({} as CommercialSegmentProps['strategy']['visual_theme']);
  const accent = theme.accent || '#E5A00D';
  const accent2 = theme.accent_secondary || '#94A3B8';
  const bg1 = theme.bg_primary || '#0C0D10';
  const bg2 = theme.bg_secondary || '#13151A';

  const visualMode = props.visualMode || 'digital_human_studio';
  const avatarRel = props.avatarRel || 'avatars/masked_geek.jpg';
  const avatarIsVideo = Boolean(props.avatarIsVideo);
  const layout =
    props.scene.camera_layout ||
    (props.sceneIndex === 0
      ? 'full_host_hook'
      : props.sceneIndex === 1
        ? 'split_evidence'
        : props.sceneIndex === 3
          ? 'closeup_turn'
          : props.sceneIndex === props.totalScenes - 1
            ? 'host_cta'
            : 'pip_visual');

  // Use ONLY real precomputed audio energy envelope (never invent fake waves!)
  const energyArr = props.audioEnergy || [];
  const hasRealAudioEnergy = energyArr.length > 0;
  const energyIdx = Math.min(energyArr.length - 1, Math.floor(progress * Math.max(1, energyArr.length)));
  const energy = hasRealAudioEnergy ? Math.max(0.12, Math.min(1, energyArr[energyIdx] || 0)) : 0;

  // Damped spring entrance + gentle restrained push-in motion (cinema-grade, no PPT stillness)
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 140, mass: 0.9 } });
  const punchZoom = interpolate(enter, [0, 1], [1.045, 1.0]);
  const slowPush = interpolate(progress, [0, 1], [1.0, 1.055]);
  const breathY = Math.sin(frame * 0.08) * 2.5;
  const hostScale = (layout === 'closeup_turn' ? 1.07 : 1.0) * slowPush * punchZoom;
  const cardSlideY = interpolate(enter, [0, 1], [32, 0]);
  const cardOpacity = interpolate(enter, [0, 0.72], [0, 1], { extrapolateRight: 'clamp' });

  const globalPct = (props.globalStartRatio + progress * (props.globalEndRatio - props.globalStartRatio)) * 100;
  const orbX = Math.sin(frame * 0.015 + props.sceneIndex * 1.4) * 42;
  const orbY = Math.cos(frame * 0.014 + props.sceneIndex) * 32;

  const sz = props.safeZone;
  const safeTop = sz?.top_px ?? (isLandscape ? 42 : isXhs ? 68 : 96);
  const safeBottomSub = sz?.bottom_px
    ? Math.max(isLandscape ? 64 : isXhs ? 130 : 270, Math.min(isLandscape ? 140 : isXhs ? 220 : 390, sz.bottom_px))
    : isLandscape ? 78 : isXhs ? 150 : 310;
  const sidePad = sz?.left_px ?? (isLandscape ? 64 : 44);
  const subRight = sz?.right_px ?? (isLandscape ? 64 : isXhs ? 44 : 118);
  const subFontSize = isLandscape ? 46 : isXhs ? 44 : 50;

  const bullets = (props.scene.on_screen_bullets || []).filter(Boolean).slice(0, 2);
  const keywords = props.scene.highlight_keywords || [];
  const hostFilter =
    visualMode === 'masked_editorial'
      ? 'contrast(1.08) saturate(0.95) brightness(0.98)'
      : layout === 'closeup_turn'
        ? 'contrast(1.09) saturate(0.92)'
        : 'contrast(1.04) saturate(1.06)';

  const renderTopHud = () => (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 70,
        pointerEvents: 'none',
      }}
    >
      {/* Ultra-slim top retention progress bar */}
      <div style={{ width: '100%', height: 6, backgroundColor: 'rgba(255,255,255,0.14)' }}>
        <div
          style={{
            width: `${Math.min(100, Math.max(2, globalPct))}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${accent}, ${accent2})`,
            boxShadow: `0 0 14px ${accent}`,
          }}
        />
      </div>
      {/* Clean floating brand + archetype pill */}
      <div
        style={{
          marginTop: safeTop - 42 > 22 ? safeTop - 42 : 22,
          marginLeft: sidePad,
          marginRight: sidePad,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(8, 12, 20, 0.68)',
            border: `1.5px solid ${accent}66`,
            backdropFilter: 'blur(12px)',
          }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: accent,
              boxShadow: `0 0 12px ${accent}`,
            }}
          />
          <span style={{ fontFamily: FONT_SANS, fontSize: 22, fontWeight: 800, color: '#FFFFFF', letterSpacing: 1 }}>
            {props.brandName || '锋线实验室'}
          </span>
          <span style={{ color: 'rgba(255,255,255,0.38)', fontSize: 20 }}>|</span>
          <span style={{ fontFamily: FONT_SANS, fontSize: 20, fontWeight: 700, color: accent2 }}>
            {props.creatorLabel || props.domain || 'AI 快拆'}
          </span>
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 16px',
            borderRadius: 999,
            backgroundColor: 'rgba(8, 12, 20, 0.62)',
            border: '1px solid rgba(255,255,255,0.14)',
          }}
        >
          {hasRealAudioEnergy && <AudioBars energy={energy} accent={accent} count={4} height={18} />}
          <span style={{ fontFamily: FONT_SANS, fontSize: 18, fontWeight: 700, color: 'rgba(255,255,255,0.86)' }}>
            {props.branchCode ? `${props.branchCode} · ` : ''}{props.scene.beat || `0${props.sceneIndex + 1}/0${props.totalScenes}`}
          </span>
        </div>
      </div>
    </div>
  );

  const renderBrowserEvidence = (boxStyle: React.CSSProperties) => {
    const panY = interpolate(progress, [0, 1], [0, -18]);
    const zoom = interpolate(progress, [0, 1], [1.0, 1.04]);
    return (
      <div
        style={{
          ...boxStyle,
          borderRadius: 28,
          overflow: 'hidden',
          backgroundColor: '#0E1524',
          border: `2px solid ${accent2}55`,
          boxShadow: `0 24px 60px rgba(0,0,0,0.6), 0 0 38px ${accent2}22`,
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${cardSlideY}px)`,
          opacity: cardOpacity,
        }}
      >
        <div
          style={{
            height: 44,
            backgroundColor: 'rgba(15, 23, 42, 0.96)',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            gap: 10,
          }}
        >
          <div style={{ display: 'flex', gap: 7 }}>
            <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#F43F5E' }} />
            <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#F59E0B' }} />
            <span style={{ width: 11, height: 11, borderRadius: '50%', backgroundColor: '#22C55E' }} />
          </div>
          <div
            style={{
              flex: 1,
              marginLeft: 8,
              padding: '4px 12px',
              borderRadius: 999,
              backgroundColor: 'rgba(255,255,255,0.08)',
              fontFamily: FONT_SANS,
              fontSize: 17,
              color: '#CBD5E1',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              textOverflow: 'ellipsis',
            }}
          >
            {props.sourceDomain || '公开一手页面实拍'}
          </div>
        </div>
        <div style={{ position: 'relative', flex: 1, overflow: 'hidden', backgroundColor: '#0A0F1A' }}>
          {props.screenshotRel ? (
            <Img
              src={staticFile(props.screenshotRel)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '50% 0%',
                transform: `scale(${zoom.toFixed(4)}) translateY(${panY.toFixed(1)}px)`,
              }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                padding: 36,
                background: `radial-gradient(circle at 20% 20%, ${accent2}28, #0A0F1A 70%)`,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 22, color: accent2, fontWeight: 800, marginBottom: 14 }}>
                {props.sourceDomain || '关键证据摘录'}
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: isLandscape ? 38 : 42, color: '#FFFFFF', fontWeight: 900, lineHeight: 1.32 }}>
                {props.scene.on_screen_title}
              </div>
              {bullets.map((b, i) => (
                <div
                  key={i}
                  style={{
                    marginTop: 18,
                    padding: '14px 18px',
                    borderRadius: 16,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    borderLeft: `5px solid ${i === 0 ? accent : accent2}`,
                    fontFamily: FONT_SANS,
                    fontSize: 26,
                    fontWeight: 700,
                    color: '#F1F5F9',
                  }}
                >
                  {b}
                </div>
              ))}
            </div>
          )}
          {/* Subtle animated scanline highlighter */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${interpolate(progress, [0, 1], [12, 82])}%`,
              height: 3,
              background: `linear-gradient(90deg, transparent, ${accent2}BB, transparent)`,
              opacity: props.screenshotRel ? 0.65 : 0,
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(145deg, ${bg1} 0%, ${bg2} 55%, #07090F 100%)`,
        overflow: 'hidden',
        fontFamily: FONT_SANS,
      }}
    >
      {/* Dynamic studio ambient orbs */}
      <div
        style={{
          position: 'absolute',
          width: isLandscape ? 720 : 620,
          height: isLandscape ? 720 : 620,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${layout === 'closeup_turn' ? '#EF444448' : `${accent}44`} 0%, transparent 70%)`,
          top: -160 + orbY,
          left: -140 + orbX,
          filter: 'blur(36px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: isLandscape ? 640 : 560,
          height: isLandscape ? 640 : 560,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent2}36 0%, transparent 70%)`,
          bottom: -140 - orbY,
          right: -120 - orbX,
          filter: 'blur(40px)',
        }}
      />

      {/* Clean cinema gradient backdrop (no decorative grid overlay) */}

      {/* ========== LAYOUT 1: FULL HOST HOOK / CLOSEUP TURN / HOST CTA ========== */}
      {(layout === 'full_host_hook' || layout === 'closeup_turn' || layout === 'host_cta') && (
        <>
          <AbsoluteFill>
            <HostMedia
              avatarRel={avatarRel}
              isVideo={avatarIsVideo}
              scale={visualMode === 'kinetic_broll' ? hostScale * 0.96 : hostScale}
              translateY={breathY}
              filterCss={hostFilter}
              objectPosition={isLandscape ? '50% 20%' : '50% 18%'}
            />
            {/* Editorial gradient masks so headlines & subtitles pop effortlessly */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  layout === 'closeup_turn'
                    ? 'linear-gradient(180deg, rgba(12,6,10,0.72) 0%, rgba(12,6,10,0.16) 42%, rgba(8,10,16,0.88) 100%)'
                    : 'linear-gradient(180deg, rgba(7,10,16,0.68) 0%, rgba(7,10,16,0.10) 44%, rgba(7,10,16,0.88) 100%)',
              }}
            />
          </AbsoluteFill>

          {/* Masked-editorial HUD reticle for 口罩哥 vibe */}
          {visualMode === 'masked_editorial' && (
            <div
              style={{
                position: 'absolute',
                inset: isLandscape ? 32 : 28,
                border: `1.5px solid ${accent}44`,
                borderRadius: 28,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Impact headline card */}
          <div
            style={{
              position: 'absolute',
              top: isLandscape ? 128 : isXhs ? 148 : 196,
              left: sidePad,
              right: isLandscape ? Math.round(width * 0.36) : sidePad,
              transform: `translateY(${cardSlideY}px)`,
              opacity: cardOpacity,
              zIndex: 40,
            }}
          >
            {layout === 'closeup_turn' && (
              <div
                style={{
                  display: 'inline-block',
                  padding: '8px 18px',
                  borderRadius: 10,
                  backgroundColor: '#EF4444',
                  color: '#FFFFFF',
                  fontSize: 22,
                  fontWeight: 900,
                  marginBottom: 16,
                  letterSpacing: 1,
                }}
              >
                先停两秒 · 关键转折
              </div>
            )}
            <div
              style={{
                fontFamily: FONT_SANS,
                fontSize: isLandscape ? 64 : isXhs ? 60 : 66,
                fontWeight: 900,
                lineHeight: 1.15,
                color: '#FFFFFF',
                textShadow: '0 8px 28px rgba(0,0,0,0.85)',
                letterSpacing: -0.5,
              }}
            >
              {props.scene.on_screen_title}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22 }}>
              {bullets.map((b, i) => (
                <div
                  key={i}
                  style={{
                    padding: '10px 20px',
                    borderRadius: 14,
                    backgroundColor: i === 0 ? `${accent}E6` : 'rgba(10, 14, 24, 0.78)',
                    border: i === 0 ? '1px solid rgba(255,255,255,0.28)' : `1.5px solid ${accent2}88`,
                    color: '#FFFFFF',
                    fontSize: isLandscape ? 24 : 26,
                    fontWeight: 800,
                    boxShadow: '0 10px 24px rgba(0,0,0,0.45)',
                    backdropFilter: 'blur(8px)',
                  }}
                >
                  {b}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ========== LAYOUT 2: SPLIT EVIDENCE (REAL WEBPAGE SCREENSHOT + HOST) ========== */}
      {layout === 'split_evidence' && (
        isLandscape ? (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              padding: '112px 64px 160px 64px',
              display: 'flex',
              gap: 36,
              alignItems: 'stretch',
            }}
          >
            {renderBrowserEvidence({ flex: 1.38, minWidth: 0 })}
            <div
              style={{
                flex: 0.92,
                borderRadius: 28,
                overflow: 'hidden',
                position: 'relative',
                border: `2.5px solid ${accent}88`,
                boxShadow: `0 22px 54px rgba(0,0,0,0.6), 0 0 ${Math.round(14 + energy * 24)}px ${accent}55`,
              }}
            >
              <HostMedia avatarRel={avatarRel} isVideo={avatarIsVideo} scale={slowPush * punchZoom} translateY={breathY} filterCss={hostFilter} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 58%, rgba(6,8,14,0.88) 100%)' }} />
              <div style={{ position: 'absolute', left: 22, right: 22, bottom: 20 }}>
                <div style={{ fontSize: 30, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.25 }}>{props.scene.on_screen_title}</div>
                {bullets[0] && (
                  <div style={{ marginTop: 8, fontSize: 21, fontWeight: 700, color: accent2 }}>{bullets[0]}</div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              padding: `${isXhs ? 132 : 168}px ${sidePad}px ${isXhs ? 230 : 395}px ${sidePad}px`,
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
            }}
          >
            {renderBrowserEvidence({ flex: 1.05, minHeight: 0 })}
            <div
              style={{
                flex: 0.95,
                borderRadius: 30,
                overflow: 'hidden',
                position: 'relative',
                border: `2.5px solid ${accent}88`,
                boxShadow: `0 22px 52px rgba(0,0,0,0.58), 0 0 ${Math.round(12 + energy * 26)}px ${accent}55`,
              }}
            >
              <HostMedia avatarRel={avatarRel} isVideo={avatarIsVideo} scale={slowPush * punchZoom} translateY={breathY} filterCss={hostFilter} objectPosition="50% 20%" />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(6,8,14,0.72) 0%, rgba(6,8,14,0.12) 60%, rgba(6,8,14,0.15) 100%)' }} />
              <div style={{ position: 'absolute', left: 26, bottom: 26, right: 26, maxWidth: '64%' }}>
                <div style={{ fontSize: 34, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.22, textShadow: '0 4px 16px rgba(0,0,0,0.85)' }}>
                  {props.scene.on_screen_title}
                </div>
                {bullets.slice(0, 2).map((b, i) => (
                  <div
                    key={i}
                    style={{
                      marginTop: 10,
                      display: 'inline-block',
                      padding: '6px 14px',
                      borderRadius: 10,
                      backgroundColor: 'rgba(10,14,24,0.78)',
                      borderLeft: `4px solid ${i === 0 ? accent : accent2}`,
                      fontSize: 21,
                      fontWeight: 700,
                      color: '#F1F5F9',
                    }}
                  >
                    {b}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      )}

      {/* ========== LAYOUT 3: PIP VISUAL (INSIGHT CARD + AUDIO-REACTIVE HOST BUBBLE) ========== */}
      {layout === 'pip_visual' && (
        <>
          <div
            style={{
              position: 'absolute',
              top: isLandscape ? 148 : isXhs ? 172 : 240,
              left: sidePad,
              right: isLandscape ? 380 : sidePad,
              zIndex: 35,
              transform: `translateY(${cardSlideY}px)`,
              opacity: cardOpacity,
            }}
          >
            <div
              style={{
                padding: isLandscape ? '42px 46px' : '40px 36px',
                borderRadius: 34,
                background: 'rgba(12, 18, 30, 0.84)',
                border: `2px solid ${accent}44`,
                boxShadow: '0 28px 68px rgba(0,0,0,0.62)',
                backdropFilter: 'blur(18px)',
              }}
            >
              <div style={{ fontSize: 22, fontWeight: 800, color: accent2, marginBottom: 14, letterSpacing: 1.5 }}>
                {props.scene.role || '核心拆解'}
              </div>
              <div style={{ fontSize: isLandscape ? 60 : 58, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>
                {props.scene.on_screen_title}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18, marginTop: 32 }}>
                {bullets.map((b, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                      padding: '20px 24px',
                      borderRadius: 20,
                      backgroundColor: i === 0 ? `${accent}24` : 'rgba(255,255,255,0.06)',
                      border: `1.5px solid ${i === 0 ? `${accent}88` : 'rgba(255,255,255,0.14)'}`,
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 14,
                        backgroundColor: i === 0 ? accent : accent2,
                        color: '#0A0E14',
                        fontSize: 22,
                        fontWeight: 900,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      0{i + 1}
                    </div>
                    <div style={{ fontSize: isLandscape ? 32 : 34, fontWeight: 800, color: '#F8FAFC', lineHeight: 1.25 }}>
                      {b}
                    </div>
                  </div>
                ))}
              </div>

              {props.screenshotRel && (
                <div style={{ marginTop: 26, height: isLandscape ? 210 : 280, borderRadius: 20, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.16)' }}>
                  <Img
                    src={staticFile(props.screenshotRel)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: '50% 10%',
                      transform: `scale(${slowPush.toFixed(3)})`,
                      opacity: 0.9,
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Glowing audio-reactive Digital Human PiP card */}
          <div
            style={{
              position: 'absolute',
              right: isLandscape ? 64 : subRight,
              bottom: isLandscape ? 164 : isXhs ? 255 : 410,
              width: isLandscape ? 270 : 256,
              height: isLandscape ? 340 : 320,
              borderRadius: 34,
              overflow: 'hidden',
              border: `3.5px solid ${accent}`,
              boxShadow: `0 20px 54px rgba(0,0,0,0.72), 0 0 ${Math.round(16 + energy * 34)}px ${accent}88`,
              transform: `scale(${(0.985 + energy * 0.03).toFixed(3)})`,
              zIndex: 50,
            }}
          >
            <HostMedia avatarRel={avatarRel} isVideo={avatarIsVideo} scale={1.08} translateY={breathY * 0.7} filterCss={hostFilter} objectPosition="50% 18%" />
          </div>
        </>
      )}

      {/* Top HUD */}
      {renderTopHud()}

      {/* Soft cinematic vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at 50% 45%, transparent 56%, rgba(0,0,0,0.48) 100%)',
          pointerEvents: 'none',
          zIndex: 55,
        }}
      />

      {/* Crisp single-line viral subtitles */}
      <ViralSubtitle
        subtitles={props.subtitles || []}
        currentTimeSec={currentTimeSec}
        fps={fps}
        keywords={keywords}
        accent={accent}
        bottomPx={safeBottomSub}
        leftPx={sidePad}
        rightPx={subRight}
        fontSize={subFontSize}
      />

      {/* Subtle anti-plastic film grain */}
      <FilmGrain />
    </AbsoluteFill>
  );
};
