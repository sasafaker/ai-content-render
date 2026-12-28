import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import type { CoverProps } from '../types';

export const DouyinCover: React.FC<CoverProps> = ({
  domain,
  headline,
  subheadline,
  tag,
  strategy,
  backdropRel,
  assetRel,
  safeZone,
}) => {
  const theme = strategy.visual_theme;
  const isSerif = theme.heading_style === 'editorial_serif';
  const headingFont = isSerif ? '"Noto Serif CJK SC", serif' : '"Noto Sans CJK SC", sans-serif';

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.bg_primary,
        fontFamily: '"Noto Sans CJK SC", sans-serif',
        overflow: 'hidden',
      }}
    >
      {backdropRel && (
        <Img
          src={staticFile(backdropRel)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,10,14,0.42) 0%, rgba(8,10,14,0.22) 45%, rgba(8,10,14,0.84) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: (safeZone?.top_px ?? 150) + 30,
          left: 60,
          right: 60,
          bottom: (safeZone?.bottom_px ?? 360) - 80,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
          <div
            style={{
              backgroundColor: theme.accent,
              color: strategy.style_id === 'entertainment_punch' ? '#120814' : '#0B0D10',
              fontSize: 34,
              fontWeight: 900,
              padding: '10px 26px',
              borderRadius: strategy.style_id === 'lifestyle_warm' ? 999 : 10,
            }}
          >
            {domain}
          </div>
          <div
            style={{
              color: theme.text_primary,
              backgroundColor: 'rgba(255,255,255,0.12)',
              border: '1px solid rgba(255,255,255,0.26)',
              fontSize: 28,
              fontWeight: 700,
              padding: '9px 22px',
              borderRadius: strategy.style_id === 'lifestyle_warm' ? 999 : 10,
            }}
          >
            {tag}
          </div>
        </div>

        <h1
          style={{
            fontFamily: headingFont,
            fontSize: headline.length <= 7 ? 132 : 104,
            fontWeight: 900,
            lineHeight: 1.15,
            color: '#FFFFFF',
            margin: '0 0 36px 0',
            textShadow: `0 12px 42px rgba(0,0,0,0.65)`,
            letterSpacing: -2,
          }}
        >
          {headline}
        </h1>

        <div
          style={{
            display: 'inline-flex',
            alignSelf: 'flex-start',
            backgroundColor: theme.accent,
            height: 12,
            width: 180,
            borderRadius: 6,
            marginBottom: 34,
          }}
        />

        <div
          style={{
            fontSize: 46,
            fontWeight: 800,
            color: theme.text_muted,
            lineHeight: 1.32,
            marginBottom: 46,
          }}
        >
          {subheadline}
        </div>

        {assetRel && (
          <div
            style={{
              width: '100%',
              height: 460,
              borderRadius: 24,
              overflow: 'hidden',
              border: `3px solid ${theme.card_border}`,
              boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
            }}
          >
            <Img
              src={staticFile(assetRel)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center' }}
            />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};
