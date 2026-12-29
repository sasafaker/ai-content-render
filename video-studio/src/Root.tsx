import React from 'react';
import { Composition, Still } from 'remotion';
import { DouyinSceneSegment } from './compositions/DouyinSceneSegment';
import { DouyinCover } from './compositions/DouyinCover';
import { BilibiliSceneSegment } from './compositions/BilibiliSceneSegment';
import { BilibiliCover } from './compositions/BilibiliCover';
import { XiaohongshuSceneSegment } from './compositions/XiaohongshuSceneSegment';
import { XiaohongshuCover } from './compositions/XiaohongshuCover';
import { CommercialAvatarReel } from './compositions/CommercialAvatarReel';
import type { CommercialSegmentProps, CoverProps, SegmentProps } from './types';

const defaultStrategy = {
  style_id: 'tech_fast_cut',
  style_name: '硬核快切 · 科技拆解',
  opening_pattern: 'number_shock',
  subtitle_style: 'bold_kinetic_bar',
  bgm_style: 'tech_pulse',
  sfx_profile: 'dense_tech',
  transition_default: 'whip_left',
  visual_theme: {
    bg_primary: '#0A0E14',
    bg_secondary: '#111927',
    accent: '#F59E0B',
    accent_secondary: '#38BDF8',
    danger: '#EF4444',
    text_primary: '#F8FAFC',
    text_muted: '#94A3B8',
    card_bg: 'rgba(17, 25, 39, 0.88)',
    card_border: 'rgba(245, 158, 11, 0.35)',
    font_family: 'Noto Sans CJK SC',
    heading_style: 'sharp_sans',
    motion_energy: 'crisp_spring',
  },
};

const defaultSegmentProps: SegmentProps = {
  domain: '科技/AI',
  topicTitle: '三平台 AI 视频生产工厂 V1.1 预览',
  strategy: defaultStrategy,
  safeZone: { top_px: 150, bottom_px: 360, left_px: 48, right_px: 140 },
  sceneIndex: 0,
  totalScenes: 6,
  durationInFrames: 120,
  fps: 30,
  globalStartRatio: 0,
  globalEndRatio: 0.16,
  scene: {
    scene_id: 'scene_1',
    index: 0,
    role: '开场',
    narration: '一题三创，独立生成抖音、B站、小红书差异化成片。',
    on_screen_title: '今日热点速拆',
    on_screen_bullets: ['领域：科技/AI', '来源核实', '避坑重点'],
    visual_type: 'hook_impact',
    highlight_keywords: ['热点', '避坑'],
    fact_tag: '钩子开场',
  },
  subtitles: [{ start: 0, end: 3.8, text: '一题三创，独立生成三平台成片' }],
};

const defaultCommercialProps: CommercialSegmentProps = {
  ...defaultSegmentProps,
  platform: 'douyin',
  visualMode: 'masked_editorial',
  creatorLabel: '口罩哥 · 快拆锐评',
  brandName: '锋线实验室',
  avatarRel: 'avatars/masked_geek.jpg',
  avatarIsVideo: false,
  sourceDomain: 'github.com',
  scene: {
    ...defaultSegmentProps.scene,
    beat: '反差定调',
    camera_layout: 'full_host_hook',
  },
};

const defaultCoverProps: CoverProps = {
  domain: '科技/AI',
  headline: '热点速拆',
  subheadline: '只讲事实 · 不踩坑',
  tag: '硬核拆解',
  strategy: defaultStrategy,
  safeZone: { top_px: 150, bottom_px: 360, left_px: 48, right_px: 140 },
};

const dynamicCalc = (w: number, h: number) => ({ props }: { props: Record<string, unknown> }) => {
  const p = props as unknown as SegmentProps;
  return {
    durationInFrames: Math.max(30, Math.round(p.durationInFrames || 120)),
    fps: p.fps || 30,
    width: w,
    height: h,
  };
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* V2.0 Commercial Digital Human Reels */}
      <Composition
        id="DouyinCommercialReel"
        component={CommercialAvatarReel as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={120}
        defaultProps={{ ...defaultCommercialProps, platform: 'douyin' } as unknown as Record<string, unknown>}
        calculateMetadata={dynamicCalc(1080, 1920)}
      />
      <Composition
        id="BilibiliCommercialReel"
        component={CommercialAvatarReel as unknown as React.FC<Record<string, unknown>>}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={120}
        defaultProps={{ ...defaultCommercialProps, platform: 'bilibili' } as unknown as Record<string, unknown>}
        calculateMetadata={dynamicCalc(1920, 1080)}
      />
      <Composition
        id="XiaohongshuCommercialReel"
        component={CommercialAvatarReel as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1440}
        fps={30}
        durationInFrames={120}
        defaultProps={{ ...defaultCommercialProps, platform: 'xiaohongshu' } as unknown as Record<string, unknown>}
        calculateMetadata={dynamicCalc(1080, 1440)}
      />

      {/* Legacy V1.x Compositions (preserved for backwards compatibility) */}
      <Composition
        id="DouyinSceneSegment"
        component={DouyinSceneSegment as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={120}
        defaultProps={defaultSegmentProps as unknown as Record<string, unknown>}
        calculateMetadata={dynamicCalc(1080, 1920)}
      />
      <Still
        id="DouyinCover"
        component={DouyinCover as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1920}
        defaultProps={defaultCoverProps as unknown as Record<string, unknown>}
      />

      <Composition
        id="BilibiliSceneSegment"
        component={BilibiliSceneSegment as unknown as React.FC<Record<string, unknown>>}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={120}
        defaultProps={defaultSegmentProps as unknown as Record<string, unknown>}
        calculateMetadata={dynamicCalc(1920, 1080)}
      />
      <Still
        id="BilibiliCover"
        component={BilibiliCover as unknown as React.FC<Record<string, unknown>>}
        width={1920}
        height={1200}
        defaultProps={defaultCoverProps as unknown as Record<string, unknown>}
      />

      <Composition
        id="XiaohongshuSceneSegment"
        component={XiaohongshuSceneSegment as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1440}
        fps={30}
        durationInFrames={120}
        defaultProps={defaultSegmentProps as unknown as Record<string, unknown>}
        calculateMetadata={dynamicCalc(1080, 1440)}
      />
      <Still
        id="XiaohongshuCover"
        component={XiaohongshuCover as unknown as React.FC<Record<string, unknown>>}
        width={1080}
        height={1440}
        defaultProps={defaultCoverProps as unknown as Record<string, unknown>}
      />
    </>
  );
};
