export interface VisualTheme {
  bg_primary: string;
  bg_secondary: string;
  accent: string;
  accent_secondary: string;
  danger: string;
  text_primary: string;
  text_muted: string;
  card_bg: string;
  card_border: string;
  font_family: string;
  heading_style: string;
  motion_energy: string;
}

export interface StrategyConfig {
  style_id: string;
  style_name: string;
  opening_pattern: string;
  subtitle_style: string;
  bgm_style: string;
  sfx_profile: string;
  transition_default: string;
  visual_theme: VisualTheme;
}

export interface SafeZone {
  top_px: number;
  bottom_px: number;
  left_px: number;
  right_px: number;
}

export interface MetricBar {
  label: string;
  value: number;
  max: number;
  note?: string;
}

export interface SubtitleCue {
  start: number;
  end: number;
  text: string;
}

export interface SceneItem {
  scene_id: string;
  index: number;
  role: string;
  narration: string;
  on_screen_title: string;
  on_screen_bullets: string[];
  visual_type:
    | 'hook_impact'
    | 'source_evidence'
    | 'data_compare'
    | 'quote_reveal'
    | 'workflow_demo'
    | 'pitfall_card'
    | 'summary_cta';
  camera_layout?: 'full_host_hook' | 'split_evidence' | 'pip_visual' | 'closeup_turn' | 'host_cta';
  source_url?: string;
  backdropRel?: string;
  assetRel?: string;
  isVideoAsset?: boolean;
  metric_bars?: MetricBar[];
  sfx_cue?: string;
  transition?: string;
  highlight_keywords?: string[];
  fact_tag?: string;
  beat?: string;
  shot_goal?: string;
  visual_subject?: string;
  camera_motion?: string;
  shot_size?: string;
  subtitle_position?: string;
  narration_sync_anchor?: string;
}

export interface SegmentProps {
  domain: string;
  topicTitle: string;
  strategy: StrategyConfig;
  safeZone: SafeZone;
  sceneIndex: number;
  totalScenes: number;
  durationInFrames: number;
  fps: number;
  globalStartRatio: number;
  globalEndRatio: number;
  scene: SceneItem;
  subtitles: SubtitleCue[];
}

export interface CommercialSegmentProps extends SegmentProps {
  platform?: 'douyin' | 'bilibili' | 'xiaohongshu';
  visualMode?: 'digital_human_studio' | 'masked_editorial' | 'kinetic_broll';
  creatorLabel?: string;
  brandName?: string;
  branchCode?: string;
  branchName?: string;
  narrativeStructure?: string;
  coreThesis?: string;
  avatarRel?: string;
  avatarIsVideo?: boolean;
  screenshotRel?: string;
  sourceDomain?: string;
  sourceUrl?: string;
  audioEnergy?: number[];
}

export interface CoverProps {
  domain: string;
  headline: string;
  subheadline: string;
  tag: string;
  strategy: StrategyConfig;
  backdropRel?: string;
  assetRel?: string;
  safeZone: SafeZone;
}
