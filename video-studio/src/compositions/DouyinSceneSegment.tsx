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
import type { SegmentProps, SubtitleCue, VisualTheme } from '../types';

function highlightLine(text: string, keywords: string[], color: string): React.ReactNode {
  const limited = (keywords || []).filter((k) => k && k.trim().length > 0).slice(0, 2);
  if (limited.length === 0) return text;
  const escaped = limited.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(regex);
  return parts.map((part, i) =>
    limited.includes(part) ? (
      <span
        key={i}
        style={{
          color,
          fontWeight: 900,
          display: 'inline-block',
          transform: 'scale(1.06)',
          margin: '0 2px',
        }}
      >
        {part}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

const SubtitleBar: React.FC<{
  subtitles: SubtitleCue[];
  currentTimeSec: number;
  subtitleStyle: string;
  theme: VisualTheme;
  keywords: string[];
  safeBottom: number;
  safeLeft: number;
  safeRight: number;
}> = ({ subtitles, currentTimeSec, subtitleStyle, theme, keywords, safeBottom, safeLeft, safeRight }) => {
  const active =
    subtitles.find((s) => currentTimeSec >= s.start && currentTimeSec <= s.end + 0.08) ||
    (currentTimeSec <= 0.35 ? subtitles[0] : undefined);
  if (!active) return null;
  const displayText = active.text.length > 14 ? active.text.slice(0, 14) : active.text;

  const baseWrapper: React.CSSProperties = {
    position: 'absolute',
    left: safeLeft,
    right: safeRight,
    bottom: safeBottom + 18,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 40,
  };

  if (subtitleStyle === 'bouncy_pop_outline') {
    return (
      <div style={baseWrapper}>
        <div
          style={{
            fontFamily: '"Noto Sans CJK SC", sans-serif',
            fontSize: 48,
            fontWeight: 900,
            lineHeight: 1.28,
            textAlign: 'center',
            color: '#FFFFFF',
            backgroundColor: 'rgba(18, 8, 24, 0.72)',
            borderRadius: 16,
            border: '2px solid rgba(250, 204, 21, 0.55)',
            WebkitTextStroke: '1px #14081A',
            paintOrder: 'stroke fill',
            textShadow: '0 4px 12px rgba(0,0,0,0.8)',
            letterSpacing: 1,
            padding: '12px 26px',
          }}
        >
          {highlightLine(displayText, keywords, '#FACC15')}
        </div>
      </div>
    );
  }

  if (subtitleStyle === 'documentary_serif_glow') {
    return (
      <div style={baseWrapper}>
        <div
          style={{
            fontFamily: '"Noto Serif CJK SC", serif',
            fontSize: 44,
            fontWeight: 700,
            lineHeight: 1.38,
            textAlign: 'center',
            color: '#FAFAF9',
            backgroundColor: 'rgba(18, 14, 12, 0.78)',
            borderTop: `2px solid ${theme.accent}`,
            borderBottom: `2px solid ${theme.accent}`,
            padding: '14px 28px',
            letterSpacing: 1.5,
          }}
        >
          {highlightLine(displayText, keywords, theme.accent_secondary)}
        </div>
      </div>
    );
  }

  if (subtitleStyle === 'clean_warm_pill') {
    return (
      <div style={baseWrapper}>
        <div
          style={{
            fontFamily: '"Noto Sans CJK SC", sans-serif',
            fontSize: 42,
            fontWeight: 700,
            lineHeight: 1.35,
            textAlign: 'center',
            color: '#FFFBEB',
            backgroundColor: 'rgba(30, 26, 22, 0.80)',
            borderRadius: 999,
            border: '1.5px solid rgba(255,255,255,0.18)',
            padding: '14px 32px',
            boxShadow: '0 10px 26px rgba(0,0,0,0.35)',
          }}
        >
          {highlightLine(displayText, keywords, theme.accent)}
        </div>
      </div>
    );
  }

  if (subtitleStyle === 'editorial_minimal') {
    return (
      <div style={baseWrapper}>
        <div
          style={{
            fontFamily: '"Noto Sans CJK SC", sans-serif',
            fontSize: 45,
            fontWeight: 800,
            lineHeight: 1.32,
            textAlign: 'left',
            width: '100%',
            color: '#F4F4F5',
            backgroundColor: 'rgba(11, 13, 16, 0.82)',
            borderLeft: `7px solid ${theme.accent}`,
            padding: '14px 24px',
            letterSpacing: 0.6,
          }}
        >
          {highlightLine(displayText, keywords, theme.accent)}
        </div>
      </div>
    );
  }

  // Default: bold_kinetic_bar (tech_fast_cut)
  return (
    <div style={baseWrapper}>
      <div
        style={{
          fontFamily: '"Noto Sans CJK SC", sans-serif',
          fontSize: 46,
          fontWeight: 900,
          lineHeight: 1.32,
          textAlign: 'center',
          color: '#F8FAFC',
          backgroundColor: 'rgba(9, 13, 20, 0.88)',
          borderRadius: 14,
          borderBottom: `5px solid ${theme.accent}`,
          padding: '14px 28px',
          boxShadow: '0 14px 36px rgba(0,0,0,0.55)',
          letterSpacing: 0.8,
        }}
      >
        {highlightLine(displayText, keywords, theme.accent)}
      </div>
    </div>
  );
};

export const DouyinSceneSegment: React.FC<SegmentProps> = (props) => {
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
  const { height: _h } = useVideoConfig();
  const currentTimeSec = frame / fps;
  const theme = strategy.visual_theme;
  const progressInScene = Math.min(1, frame / Math.max(1, durationInFrames - 1));
  const globalProgress = globalStartRatio + (globalEndRatio - globalStartRatio) * progressInScene;

  // Dynamic motion feel per strategy style (NO single fixed template!)
  const enterSpring = spring({
    frame,
    fps,
    config:
      strategy.style_id === 'entertainment_punch'
        ? { damping: 9, stiffness: 180, mass: 0.7 }
        : strategy.style_id === 'lifestyle_warm'
        ? { damping: 24, stiffness: 75, mass: 1.1 }
        : { damping: 14, stiffness: 140, mass: 0.8 },
  });

  const enterTranslateX =
    scene.transition === 'whip_left'
      ? interpolate(enterSpring, [0, 1], [68, 0])
      : 0;
  const enterTranslateY =
    scene.transition === 'wipe_up' || scene.transition === 'soft_dissolve'
      ? interpolate(enterSpring, [0, 1], [42, 0])
      : 0;
  const enterScale =
    scene.transition === 'zoom_punch'
      ? interpolate(enterSpring, [0, 1], [1.14, 1.0])
      : scene.transition === 'fade_zoom'
      ? interpolate(enterSpring, [0, 1], [0.94, 1.0])
      : 1.0;

  // Gentle exit dip in last 5 frames for clean cut transitions
  const exitOpacity =
    durationInFrames > 16
      ? interpolate(frame, [durationInFrames - 6, durationInFrames - 1], [1, 0.86], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  // Ken Burns slow drift on background/images
  const bgScale = interpolate(frame, [0, durationInFrames], [1.0, 1.06]);

  const safeTop = safeZone?.top_px ?? 150;
  const safeBottom = safeZone?.bottom_px ?? 360;
  const safeLeft = safeZone?.left_px ?? 48;
  const safeRight = safeZone?.right_px ?? 140;
  const contentWidth = 1080 - safeLeft - safeRight;

  const isSerif = theme.heading_style === 'editorial_serif';
  const headingFont = isSerif ? '"Noto Serif CJK SC", serif' : '"Noto Sans CJK SC", sans-serif';

  const renderBadge = () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        marginBottom: 26,
        flexWrap: 'wrap',
      }}
    >
      <div
        style={{
          backgroundColor: theme.accent,
          color: strategy.style_id === 'entertainment_punch' ? '#120814' : '#0B0D10',
          fontWeight: 900,
          fontSize: 28,
          padding: '8px 20px',
          borderRadius: strategy.style_id === 'lifestyle_warm' ? 999 : 8,
          letterSpacing: 1,
        }}
      >
        {domain}
      </div>
      <div
        style={{
          backgroundColor: 'rgba(255,255,255,0.10)',
          border: '1px solid rgba(255,255,255,0.22)',
          color: theme.text_primary,
          fontSize: 26,
          fontWeight: 700,
          padding: '7px 18px',
          borderRadius: strategy.style_id === 'lifestyle_warm' ? 999 : 8,
        }}
      >
        {scene.fact_tag || scene.role}
      </div>
      <div style={{ color: theme.text_muted, fontSize: 24, fontWeight: 600 }}>
        {String(sceneIndex + 1).padStart(2, '0')} / {String(totalScenes).padStart(2, '0')}
      </div>
    </div>
  );

  const renderBody = () => {
    // User uploaded video clip takes priority cleanly inside safe content frame
    if (scene.assetRel && scene.isVideoAsset) {
      return (
        <div style={{ width: '100%' }}>
          {renderBadge()}
          <h2
            style={{
              fontFamily: headingFont,
              fontSize: 58,
              fontWeight: 900,
              color: theme.text_primary,
              margin: '0 0 26px 0',
              lineHeight: 1.2,
            }}
          >
            {scene.on_screen_title}
          </h2>
          <div
            style={{
              width: contentWidth,
              height: 760,
              borderRadius: 24,
              overflow: 'hidden',
              border: `2px solid ${theme.card_border}`,
              boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
              backgroundColor: '#000',
            }}
          >
            <OffthreadVideo
              src={staticFile(scene.assetRel)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              muted
            />
          </div>
        </div>
      );
    }

    if (scene.visual_type === 'hook_impact') {
      const punch = interpolate(enterSpring, [0, 1], [0.82, 1.0]);
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            minHeight: 1020,
            transform: `scale(${punch})`,
            transformOrigin: 'left center',
          }}
        >
          {renderBadge()}
          <div
            style={{
              width: 110,
              height: 10,
              backgroundColor: theme.accent,
              marginBottom: 34,
              borderRadius: 4,
            }}
          />
          <h1
            style={{
              fontFamily: headingFont,
              fontSize: strategy.style_id === 'entertainment_punch' ? 88 : 80,
              fontWeight: 900,
              lineHeight: 1.18,
              color: theme.text_primary,
              margin: '0 0 42px 0',
              letterSpacing: -1,
              textShadow: '0 10px 34px rgba(0,0,0,0.55)',
            }}
          >
            {scene.on_screen_title}
          </h1>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {(scene.on_screen_bullets || []).slice(0, 3).map((b, i) => {
              const s = spring({ frame: Math.max(0, frame - i * 5 - 4), fps, config: { damping: 14, stiffness: 130 } });
              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: theme.card_bg,
                    border: `1.5px solid ${theme.card_border}`,
                    borderLeft: `8px solid ${i === 0 ? theme.accent : theme.accent_secondary}`,
                    borderRadius: 16,
                    padding: '22px 28px',
                    color: theme.text_primary,
                    fontSize: 36,
                    fontWeight: 700,
                    transform: `translateX(${interpolate(s, [0, 1], [-36, 0])}px)`,
                    opacity: s,
                  }}
                >
                  {b}
                </div>
              );
            })}
          </div>
          {scene.assetRel && (
            <div style={{ marginTop: 34, borderRadius: 20, overflow: 'hidden', border: `2px solid ${theme.card_border}`, height: 340 }}>
              <Img src={staticFile(scene.assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${bgScale})` }} />
            </div>
          )}
        </div>
      );
    }

    if (scene.visual_type === 'source_evidence') {
      const imgZoom = interpolate(frame, [0, durationInFrames], [1.0, 1.09]);
      return (
        <div style={{ width: '100%' }}>
          {renderBadge()}
          <h2
            style={{
              fontFamily: headingFont,
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.2,
              color: theme.text_primary,
              margin: '0 0 26px 0',
            }}
          >
            {scene.on_screen_title}
          </h2>
          {scene.assetRel ? (
            <div
              style={{
                width: contentWidth,
                borderRadius: 22,
                overflow: 'hidden',
                border: `2px solid ${theme.card_border}`,
                backgroundColor: '#0F131A',
                boxShadow: '0 26px 64px rgba(0,0,0,0.55)',
                marginBottom: 28,
              }}
            >
              {/* Clean editorial browser frame header */}
              <div
                style={{
                  height: 48,
                  backgroundColor: 'rgba(255,255,255,0.06)',
                  borderBottom: '1px solid rgba(255,255,255,0.12)',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 20px',
                  gap: 10,
                }}
              >
                <span style={{ width: 12, height: 12, borderRadius: 99, background: '#EF4444' }} />
                <span style={{ width: 12, height: 12, borderRadius: 99, background: '#F59E0B' }} />
                <span style={{ width: 12, height: 12, borderRadius: 99, background: '#10B981' }} />
                <span
                  style={{
                    marginLeft: 12,
                    fontSize: 21,
                    color: theme.text_muted,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {scene.source_url || '一手公开来源实拍截图'}
                </span>
              </div>
              <div style={{ width: '100%', height: 590, overflow: 'hidden' }}>
                <Img
                  src={staticFile(scene.assetRel)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: 'top center',
                    transform: `scale(${imgZoom})`,
                  }}
                />
              </div>
            </div>
          ) : null}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {(scene.on_screen_bullets || []).slice(0, 3).map((b, i) => (
              <div
                key={i}
                style={{
                  backgroundColor: theme.card_bg,
                  border: `1.5px solid ${theme.card_border}`,
                  borderRadius: 16,
                  padding: '20px 26px',
                  fontSize: 33,
                  lineHeight: 1.38,
                  fontWeight: 700,
                  color: theme.text_primary,
                }}
              >
                {b}
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (scene.visual_type === 'data_compare') {
      const bars = scene.metric_bars || [];
      return (
        <div style={{ width: '100%', paddingTop: 40 }}>
          {renderBadge()}
          <h2
            style={{
              fontFamily: headingFont,
              fontSize: 60,
              fontWeight: 900,
              color: theme.text_primary,
              margin: '0 0 18px 0',
              lineHeight: 1.2,
            }}
          >
            {scene.on_screen_title}
          </h2>
          <p style={{ fontSize: 28, color: theme.text_muted, margin: '0 0 40px 0' }}>
            仅展示可核实的公开数据，未披露维度保持留白不编造。
          </p>
          <div
            style={{
              backgroundColor: theme.card_bg,
              border: `1.5px solid ${theme.card_border}`,
              borderRadius: 24,
              padding: '40px 36px',
              display: 'flex',
              flexDirection: 'column',
              gap: 36,
            }}
          >
            {bars.length > 0 ? bars.map((bar, i) => {
              const barGrow = spring({ frame: Math.max(0, frame - i * 6 - 3), fps, config: { damping: 16, stiffness: 90 } });
              const ratio = Math.min(1, Math.max(0.04, bar.value / Math.max(bar.max || 100, 1)));
              return (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
                    <span style={{ fontSize: 34, fontWeight: 800, color: theme.text_primary }}>{bar.label}</span>
                    <span style={{ fontSize: 40, fontWeight: 900, color: i === 0 ? theme.accent : theme.accent_secondary }}>
                      {Math.round(bar.value * barGrow)}
                      {bar.max === 100 ? '%' : ''}
                    </span>
                  </div>
                  <div style={{ width: '100%', height: 30, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${ratio * barGrow * 100}%`,
                        height: '100%',
                        borderRadius: 16,
                        backgroundColor: i === 0 ? theme.accent : i === 1 ? theme.accent_secondary : '#10B981',
                      }}
                    />
                  </div>
                  {bar.note && (
                    <div style={{ marginTop: 8, fontSize: 22, color: theme.text_muted }}>{bar.note}</div>
                  )}
                </div>
              );
            }) : (
              <div style={{ fontSize: 32, color: theme.text_primary, lineHeight: 1.55, fontWeight: 700 }}>
                {(scene.on_screen_bullets || []).slice(0, 3).join(' · ') || '暂无可核实的量化数据，保持留白不编造。'}
              </div>
            )}
          </div>
          {scene.assetRel && (
            <div style={{ marginTop: 28, borderRadius: 18, overflow: 'hidden', height: 280, border: `1px solid ${theme.card_border}` }}>
              <Img src={staticFile(scene.assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${bgScale})` }} />
            </div>
          )}
        </div>
      );
    }

    if (scene.visual_type === 'pitfall_card') {
      return (
        <div style={{ width: '100%', paddingTop: 40 }}>
          {renderBadge()}
          <h2
            style={{
              fontFamily: headingFont,
              fontSize: 64,
              fontWeight: 900,
              color: theme.text_primary,
              margin: '0 0 38px 0',
              lineHeight: 1.2,
            }}
          >
            {scene.on_screen_title}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            {(scene.on_screen_bullets || []).slice(0, 4).map((b, i) => {
              const s = spring({ frame: Math.max(0, frame - i * 8 - 2), fps, config: { damping: 14, stiffness: 130 } });
              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: 'rgba(38, 14, 18, 0.88)',
                    border: `2px solid ${theme.danger}`,
                    borderRadius: 20,
                    padding: '30px 30px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 24,
                    transform: `translateY(${interpolate(s, [0, 1], [28, 0])}px)`,
                    opacity: s,
                  }}
                >
                  <div
                    style={{
                      width: 66,
                      height: 66,
                      borderRadius: 16,
                      backgroundColor: theme.danger,
                      color: '#FFF',
                      fontSize: 38,
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    !
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: '#FEF2F2', lineHeight: 1.35 }}>
                    {b.replace(/^[✗×!]\s*/, '')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (scene.visual_type === 'quote_reveal') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 980 }}>
          {renderBadge()}
          <div style={{ fontSize: 140, lineHeight: 0.7, color: theme.accent, fontFamily: 'serif', marginBottom: 18 }}>
            “
          </div>
          <h2
            style={{
              fontFamily: headingFont,
              fontSize: 58,
              fontWeight: 900,
              color: theme.text_primary,
              margin: '0 0 36px 0',
              lineHeight: 1.3,
            }}
          >
            {scene.on_screen_bullets?.[0] || scene.on_screen_title}
          </h2>
          <div
            style={{
              backgroundColor: theme.card_bg,
              borderLeft: `6px solid ${theme.accent_secondary}`,
              padding: '22px 28px',
              borderRadius: 14,
              fontSize: 32,
              color: theme.text_muted,
              fontWeight: 600,
            }}
          >
            {scene.on_screen_bullets?.[1] || '明确标注：基于公开事实的观察与推测，不冒充官方结论。'}
          </div>
        </div>
      );
    }

    if (scene.visual_type === 'workflow_demo') {
      return (
        <div style={{ width: '100%', paddingTop: 40 }}>
          {renderBadge()}
          <h2
            style={{
              fontFamily: headingFont,
              fontSize: 60,
              fontWeight: 900,
              color: theme.text_primary,
              margin: '0 0 36px 0',
              lineHeight: 1.2,
            }}
          >
            {scene.on_screen_title}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            {(scene.on_screen_bullets || []).slice(0, 4).map((b, i) => {
              const s = spring({ frame: Math.max(0, frame - i * 7 - 2), fps, config: { damping: 15, stiffness: 120 } });
              return (
                <div
                  key={i}
                  style={{
                    backgroundColor: theme.card_bg,
                    border: `1.5px solid ${theme.card_border}`,
                    borderRadius: 20,
                    padding: '30px 30px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 24,
                    opacity: s,
                    transform: `translateX(${interpolate(s, [0, 1], [36, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 99,
                      backgroundColor: theme.accent,
                      color: '#0B0D10',
                      fontSize: 32,
                      fontWeight: 900,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 800, color: theme.text_primary, lineHeight: 1.35 }}>
                    {b.replace(/^0?\d\s*/, '')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // summary_cta
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', minHeight: 980 }}>
        {renderBadge()}
        <h2
          style={{
            fontFamily: headingFont,
            fontSize: 70,
            fontWeight: 900,
            color: theme.text_primary,
            margin: '0 0 42px 0',
            lineHeight: 1.2,
          }}
        >
          {scene.on_screen_title}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          {(scene.on_screen_bullets || []).slice(0, 3).map((b, i) => (
            <div
              key={i}
              style={{
                backgroundColor: theme.card_bg,
                border: `2px solid ${i === 0 ? theme.accent : theme.card_border}`,
                borderRadius: 18,
                padding: '26px 30px',
                fontSize: 38,
                fontWeight: 800,
                color: theme.text_primary,
              }}
            >
              {b}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg_primary,
        fontFamily: '"Noto Sans CJK SC", sans-serif',
        overflow: 'hidden',
        opacity: exitOpacity,
      }}
    >
      {/* Dynamic Studio Backdrop */}
      {scene.backdropRel && (
        <AbsoluteFill style={{ transform: `scale(${bgScale})` }}>
          <Img
            src={staticFile(scene.backdropRel)}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </AbsoluteFill>
      )}

      {/* Subtle vignette for guaranteed text legibility */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,10,14,0.45) 0%, rgba(8,10,14,0.18) 38%, rgba(8,10,14,0.68) 100%)',
        }}
      />

      {/* Global Top Progress Bar (strictly below top status safe margin) */}
      <div
        style={{
          position: 'absolute',
          top: safeTop - 26,
          left: safeLeft,
          right: safeRight,
          height: 8,
          backgroundColor: 'rgba(255,255,255,0.16)',
          borderRadius: 8,
          overflow: 'hidden',
          zIndex: 30,
        }}
      >
        <div
          style={{
            width: `${Math.min(100, Math.max(2, globalProgress * 100))}%`,
            height: '100%',
            backgroundColor: theme.accent,
          }}
        />
      </div>

      {/* Main Content strictly inside Douyin Safe Zone */}
      <div
        style={{
          position: 'absolute',
          top: safeTop + 20,
          left: safeLeft,
          right: safeRight,
          bottom: safeBottom + 170,
          transform: `translate(${enterTranslateX}px, ${enterTranslateY}px) scale(${enterScale})`,
          transformOrigin: 'center center',
          zIndex: 20,
          overflow: 'hidden',
        }}
      >
        {renderBody()}
      </div>

      {/* Dynamic Strategy-Matched Subtitle Overlay */}
      <SubtitleBar
        subtitles={subtitles || []}
        currentTimeSec={currentTimeSec}
        subtitleStyle={strategy.subtitle_style}
        theme={theme}
        keywords={scene.highlight_keywords || []}
        safeBottom={safeBottom}
        safeLeft={safeLeft}
        safeRight={safeRight}
      />

      {/* Subtle Film Grain + Soft Vignette (eliminates flat/plastic PPT feel) */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          zIndex: 50,
          opacity: 0.04,
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.28) 0.7px, transparent 0.7px)',
          backgroundSize: '3px 3px',
          mixBlendMode: 'overlay',
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          zIndex: 49,
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.34) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
