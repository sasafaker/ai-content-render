import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import type { CoverProps } from '../types';

export const BilibiliCover: React.FC<CoverProps> = ({
  domain,
  headline,
  subheadline,
  tag,
  strategy,
  backdropRel,
  assetRel,
}) => {
  const theme = strategy.visual_theme;
  const accent = theme.accent || '#00A1D6';
  const isSerif = theme.heading_style === 'editorial_serif';
  const fontHead = isSerif ? '"Noto Serif CJK SC", serif' : '"Noto Sans CJK SC", sans-serif';

  return (
    <AbsoluteFill style={{ backgroundColor: theme.bg_primary, fontFamily: '"Noto Sans CJK SC", sans-serif', overflow: 'hidden' }}>
      {backdropRel && <Img src={staticFile(backdropRel)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
      <AbsoluteFill style={{ background: 'linear-gradient(110deg, rgba(8,12,18,0.84) 0%, rgba(8,12,18,0.52) 60%, rgba(8,12,18,0.78) 100%)' }} />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: '90px 96px',
          display: 'grid',
          gridTemplateColumns: assetRel ? '1.1fr 0.9fr' : '1fr',
          gap: 64,
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 42 }}>
            <span style={{ background: accent, color: '#06121A', fontSize: 34, fontWeight: 900, padding: '10px 26px', borderRadius: 10 }}>
              {domain}
            </span>
            <span style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.28)', color: '#F8FAFC', fontSize: 28, fontWeight: 700, padding: '9px 22px', borderRadius: 10 }}>
              {tag}
            </span>
          </div>
          <h1 style={{ fontFamily: fontHead, fontSize: headline.length <= 10 ? 116 : 92, fontWeight: 900, lineHeight: 1.18, color: '#FFFFFF', margin: '0 0 36px 0', textShadow: '0 10px 36px rgba(0,0,0,0.55)' }}>
            {headline}
          </h1>
          <div style={{ width: 180, height: 12, borderRadius: 6, background: theme.accent_secondary || accent, marginBottom: 34 }} />
          <div style={{ fontSize: 42, fontWeight: 800, color: theme.text_muted, lineHeight: 1.35 }}>
            {subheadline}
          </div>
        </div>

        {assetRel && (
          <div style={{ borderRadius: 24, overflow: 'hidden', border: `4px solid ${theme.card_border}`, boxShadow: '0 28px 70px rgba(0,0,0,0.58)', height: 680 }}>
            <Img src={staticFile(assetRel)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
