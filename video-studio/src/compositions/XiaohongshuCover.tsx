import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import type { CoverProps } from '../types';

export const XiaohongshuCover: React.FC<CoverProps> = ({
  domain,
  headline,
  subheadline,
  tag,
  strategy,
  backdropRel,
  assetRel,
}) => {
  const theme = strategy.visual_theme;
  const accent = theme.accent || '#FF2442';

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg_primary, fontFamily: '"Noto Sans CJK SC", sans-serif', overflow: 'hidden' }}>
      {backdropRel && (
        <AbsoluteFill style={{ opacity: 0.72 }}>
          <Img src={staticFile(backdropRel)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(255,252,248,0.68) 0%, rgba(250,244,237,0.82) 100%)' }} />

      <div
        style={{
          position: 'absolute',
          inset: 60,
          background: 'rgba(255,255,255,0.95)',
          borderRadius: 36,
          border: '2px solid rgba(24,24,27,0.08)',
          boxShadow: '0 24px 64px rgba(24,24,27,0.10)',
          padding: '72px 66px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 32,
        }}
      >
        <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ background: accent, color: '#FFFFFF', fontSize: 32, fontWeight: 900, padding: '10px 26px', borderRadius: 999 }}>
            {domain}
          </span>
          <span style={{ background: '#F4F1EC', color: theme.text_primary, fontSize: 28, fontWeight: 700, padding: '9px 22px', borderRadius: 999 }}>
            {tag}
          </span>
        </div>

        <h1 style={{ fontSize: headline.length <= 8 ? 112 : 90, fontWeight: 900, lineHeight: 1.18, color: theme.text_primary, margin: 0, letterSpacing: -1.5 }}>
          {headline}
        </h1>

        <div style={{ width: 140, height: 12, borderRadius: 8, background: accent }} />

        <div style={{ fontSize: 40, fontWeight: 800, color: theme.text_muted, lineHeight: 1.35 }}>
          {subheadline}
        </div>

        {assetRel && (
          <div style={{ width: '100%', height: 470, borderRadius: 24, overflow: 'hidden', border: '2px solid rgba(24,24,27,0.10)', boxShadow: '0 14px 36px rgba(0,0,0,0.08)' }}>
            <Img src={staticFile(assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
