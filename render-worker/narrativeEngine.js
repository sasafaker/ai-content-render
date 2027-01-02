/**
 * Narrative Engine V2.0 (Node ESM mirror of backend/app/services/narrative_engine.py).
 * Original brand persona「锋线实验室」, 9 dynamic narrative structures, 4 refactored brand styles,
 * Director Shot Blueprint, Voice Director delivery cues, and domain-agnostic de-AI enforcement.
 */

export const BRAND_PERSONA_DNA = {
  id: 'frontline_lab',
  name: '锋线实验室',
  tagline: '有观点、有审美、有内容、有表达力。',
  core_identity: '冷静、懂行、说话像真朋友的内容导演——拆穿虚火，讲透细节，保留必要的不确定性。',
  forbidden_meta_terms: [
    '缺失的平台内部指标', '一律标未知', '标为未知', '严格区分事实与观点',
    '仅展示公开可验证维度', '仅看公开可验证维度', '事实核查', 'GitHub Trending API',
    '可信度评分', '选题综合分', '审核流程', 'AI 推测', '确定性基线', '系统说明', '数据来源级别',
  ],
  banned_ai_phrases: [
    '总而言之', '综上所述', '值得一提的是', '值得注意的是', '让我们一起来看看',
    '不妨来看看', '不可否认的是', '显而易见', '正如我们所见', '大家好，这期视频我们',
    '大家好，今天我们来聊聊', '先看这组刚刷屏的实锤', '先看这组核心重点',
    '只讲核实过的事实，看完不踩坑', '提醒三个避坑点：别信无来源二传', '别信无来源二传',
    '总结一下，好工具和好热点都值得冷静实测', '如果你觉得这种带来源',
    '欢迎点赞投币支持一下', '点赞收藏防走丢', '帮你把靠谱重点整理成一页笔记',
    '赋能', '助力', '全方位', '掀桌子了', '细思极恐', '泼一盆冷水', '保姆级', '绝绝子', 'YYDS', 'yyds',
  ],
};

export const NARRATIVE_STRUCTURES = [
  '观点驱动',
  '故事驱动',
  '实验驱动',
  '问题驱动',
  '纪录片式',
  '真实体验式',
  '深度拆解式',
  '反转式',
  '对比式',
];

export const BRANCH_ORDER = ['sharp_mythbuster', 'geek_benchmarker', 'noir_storyteller', 'insider_playbook'];

export const STYLE_BRANCHES = {
  sharp_mythbuster: {
    branch_id: 'sharp_mythbuster',
    code: '分支 A',
    name: '锋利观点型',
    subtitle: '有立场 · 有逻辑 · 有反差',
    inspired_by: '反差立论与逻辑拆穿技法（锋线实验室原创表达）',
    signature_hook: '拿大众默认表象和真实账本做对照，开场直给冲突与核心立场。',
    narrative_structures: ['观点驱动', '反转式', '对比式'],
    voice_id: 'zh-CN-YunxiNeural',
    voice_name: '云希 · 清醒锐评',
    base_speech_rate: '+4%',
    base_pitch: '+0Hz',
    pause_scale: 1.0,
    emotion_intensity: 0.62,
    bgm_style: 'upbeat_punch',
    bgm_volume: 0.16,
    shot_pacing_sec: 3.4,
    accent: '#E5A00D',
    accent_secondary: '#EF4444',
    strategy_override: { douyin: 'entertainment_punch', bilibili: 'bilibili_deep_tech', xiaohongshu: 'xhs_experience_note' },
  },
  geek_benchmarker: {
    branch_id: 'geek_benchmarker',
    code: '分支 B',
    name: '专业实测型',
    subtitle: '有证据 · 有过程 · 有结论',
    inspired_by: '实验对照与边界透明技法（锋线实验室原创表达）',
    signature_hook: '跳过情绪铺垫，直接亮测试条件、关键指标与适用局限。',
    narrative_structures: ['实验驱动', '深度拆解式', '对比式'],
    voice_id: 'zh-CN-YunjianNeural',
    voice_name: '云健 · 沉稳实测',
    base_speech_rate: '+2%',
    base_pitch: '-1Hz',
    pause_scale: 1.05,
    emotion_intensity: 0.48,
    bgm_style: 'tech_pulse',
    bgm_volume: 0.15,
    shot_pacing_sec: 4.0,
    accent: '#38BDF8',
    accent_secondary: '#10B981',
    strategy_override: { douyin: 'tech_fast_cut', bilibili: 'bilibili_deep_tech', xiaohongshu: 'xhs_practical_guide' },
  },
  noir_storyteller: {
    branch_id: 'noir_storyteller',
    code: '分支 C',
    name: '故事纪录型',
    subtitle: '有背景 · 有悬念 · 有余味',
    inspired_by: '纪实切片与情绪留白技法（锋线实验室原创表达）',
    signature_hook: '从具体人物、时间线或反常数字切入，留出 3 秒思考空间。',
    narrative_structures: ['故事驱动', '纪录片式', '反转式'],
    voice_id: 'zh-CN-YunyangNeural',
    voice_name: '云扬 · 纪实叙事',
    base_speech_rate: '-1%',
    base_pitch: '-1Hz',
    pause_scale: 1.22,
    emotion_intensity: 0.52,
    bgm_style: 'suspense_pulse',
    bgm_volume: 0.17,
    shot_pacing_sec: 4.6,
    accent: '#F59E0B',
    accent_secondary: '#94A3B8',
    strategy_override: { douyin: 'story_suspense', bilibili: 'bilibili_knowledge_doc', xiaohongshu: 'xhs_experience_note' },
  },
  insider_playbook: {
    branch_id: 'insider_playbook',
    code: '分支 D',
    name: '真实体验型',
    subtitle: '有场景 · 有利弊 · 有建议',
    inspired_by: '老友对话与按需取舍技法（锋线实验室原创表达）',
    signature_hook: '先替观众判断值不值得花时间，把优点、代价与劝退条件一次说清。',
    narrative_structures: ['真实体验式', '问题驱动', '对比式'],
    voice_id: 'zh-CN-XiaoxiaoNeural',
    voice_name: '晓晓 · 真诚老友',
    base_speech_rate: '+2%',
    base_pitch: '+0Hz',
    pause_scale: 1.08,
    emotion_intensity: 0.5,
    bgm_style: 'warm_lofi',
    bgm_volume: 0.15,
    shot_pacing_sec: 3.8,
    accent: '#10B981',
    accent_secondary: '#E5A00D',
    strategy_override: { douyin: 'lifestyle_warm', bilibili: 'bilibili_culture_essay', xiaohongshu: 'xhs_practical_guide' },
  },
};

export const CREATOR_ARCHETYPES = [
  {
    id: 'mask_report',
    name: '锋利观点型 · 快节奏反差拆解',
    short_label: 'A · 锋利观点',
    reference_creators: '高密度观点拆解方法（原创表达，零原句复刻）',
    craft_note: '零废话开场直抛反差结论与利益冲突，短句重音、数字锚定、观点有边界。',
    default_branch_id: 'sharp_mythbuster',
    recommended_visual_mode: 'masked_editorial',
    recommended_avatar_preset: 'masked_geek',
    recommended_voice_id: 'zh-CN-YunxiNeural',
    recommended_eq: 'studio_crisp',
    recommended_bgm: 'upbeat_punch',
    default_speed: 1.08,
    default_pitch_hz: 0,
    tag_color: '#E5A00D',
  },
  {
    id: 'fireship_fast',
    name: '专业实测型 · 证据对照拆解',
    short_label: 'B · 专业实测',
    reference_creators: '工程实验与对照叙事方法（原创表达）',
    craft_note: '先交待测试条件与对照样本，再拆解核心指标与真实短板，克制冷静不吹捧。',
    default_branch_id: 'geek_benchmarker',
    recommended_visual_mode: 'kinetic_broll',
    recommended_avatar_preset: 'tech_host',
    recommended_voice_id: 'zh-CN-YunjianNeural',
    recommended_eq: 'studio_crisp',
    recommended_bgm: 'tech_pulse',
    default_speed: 1.06,
    default_pitch_hz: -1,
    tag_color: '#38BDF8',
  },
  {
    id: 'xiaolin_story',
    name: '故事纪录型 · 纪实悬念切片',
    short_label: 'C · 故事纪录',
    reference_creators: '纪录片切片与人物时间线技法（原创表达）',
    craft_note: '从真实细节与时间节点切入，主动降速留白制造转折张力。',
    default_branch_id: 'noir_storyteller',
    recommended_visual_mode: 'digital_human_studio',
    recommended_avatar_preset: 'tech_host',
    recommended_voice_id: 'zh-CN-YunyangNeural',
    recommended_eq: 'documentary_deep',
    recommended_bgm: 'suspense_pulse',
    default_speed: 1.0,
    default_pitch_hz: -1,
    tag_color: '#F59E0B',
  },
  {
    id: 'qiuzhi_test',
    name: '真实体验型 · 坦诚取舍清单',
    short_label: 'D · 真实体验',
    reference_creators: '朋友视角实用体验与避坑技法（原创表达）',
    craft_note: '具体场景落地，同时交代优点与劝退条件，让观众带走清晰取舍建议。',
    default_branch_id: 'insider_playbook',
    recommended_visual_mode: 'digital_human_studio',
    recommended_avatar_preset: 'creator_female',
    recommended_voice_id: 'zh-CN-XiaoxiaoNeural',
    recommended_eq: 'podcast_warm',
    recommended_bgm: 'warm_lofi',
    default_speed: 1.04,
    default_pitch_hz: 0,
    tag_color: '#10B981',
  },
];

function cleanSourceDisplay(name) {
  const n = String(name || '').trim();
  if (!n || n.toUpperCase().includes('API')) {
    return n.toLowerCase().includes('github') ? 'GitHub 仓库主页' : '官方公开资料';
  }
  return n.replace(/API/gi, '').trim() || '官方公开资料';
}

const AI_CLICHE_REPLACEMENTS = [
  ['总而言之，', '说白了，'],
  ['总而言之', '说白了'],
  ['综上所述，', '合着一句话，'],
  ['综上所述', '合着一句话'],
  ['值得一提的是，', '你看，'],
  ['值得一提的是', '你看'],
  ['值得注意的是，', '但问题来了，'],
  ['值得注意的是', '但问题来了'],
  ['不仅如此，', '更绝的是，'],
  ['不仅如此', '更绝的是'],
  ['本质上，', '说白了，'],
  ['本质上', '说白了'],
  ['让我们一起来看看', '直接看'],
  ['让我们来看看', '直接看'],
  ['不得不说，', '真不是我吹，'],
  ['不得不说', '真不是我吹'],
  ['不可否认的是，', '有一说一，'],
  ['不可否认的是', '有一说一'],
  ['显而易见，', '摆明了，'],
  ['显而易见', '摆明了'],
  ['不妨来看看', '咱们直接看'],
];

function sanitizeMetaNarration(text) {
  let out = String(text || '');
  const pairs = [
    ['缺失的平台内部指标一律标未知', '内部数据官方没放出来，咱们不瞎猜'],
    ['仅看公开可验证维度', '从目前公开资料来看'],
    ['仅展示公开可验证维度', '从目前公开资料来看'],
    ['严格区分事实与观点', ''],
    ['事实核查', '核对一手资料'],
    ['GitHub Trending API', 'GitHub 趋势榜'],
    ['GitHub Trending', 'GitHub 趋势榜'],
    ['确定性基线', ''],
    ['系统说明', ''],
    ['审核流程', ''],
    ['可信度评分', '来源可靠度'],
    ['选题综合分', ''],
    ['数据来源级别', ''],
  ];
  for (const [b, g] of pairs) out = out.replaceAll(b, g);
  return out.replace(/[！!]{2,}/g, '！').replace(/\s{2,}/g, ' ').trim();
}

export function enforceHumanCopy(text, { isHook = false } = {}) {
  let out = sanitizeMetaNarration(text);
  if (isHook) {
    out = out.replace(/^(?:大家好[，,。！!]?\s*|今天我们来聊聊[，,。！!]?\s*|这期视频我们(?:一起来|将|会)?[，,。！!]?\s*|在开始之前[，,。！!]?\s*)+/, '');
  }
  const parts = out.split(/([。！？；])/);
  const rebuilt = [];
  for (let i = 0; i < parts.length; i += 2) {
    let sent = parts[i] || '';
    const delim = parts[i + 1] || '';
    let usedReplacement = false;
    for (const [bad, good] of AI_CLICHE_REPLACEMENTS) {
      if (!sent.includes(bad)) continue;
      if (!usedReplacement) {
        sent = sent.replace(bad, good).replaceAll(bad, '');
        usedReplacement = true;
      } else {
        sent = sent.replaceAll(bad, '');
      }
    }
    sent = sent
      .replace(/^[，,、\s]+/, '')
      .replace(/[，,、]{2,}/g, '，')
      .replace(/([^\s，。！？；]{12,20})(但是|不过|而且|其实|所以|但问题)/g, '$1，$2')
      .replace(/\s{2,}/g, ' ')
      .trim();
    if (sent) rebuilt.push(sent + delim);
  }
  for (let i = 1; i < rebuilt.length; i++) {
    if (rebuilt[i].length >= 4 && rebuilt[i - 1].length >= 4 && rebuilt[i].slice(0, 2) === rebuilt[i - 1].slice(0, 2)) {
      if (['它还', '它会', '我们', '此外', '同时'].includes(rebuilt[i].slice(0, 2))) {
        rebuilt[i] = rebuilt[i].replace(/^.{2}/, '再看');
      }
    }
  }
  // Collapse 3+ consecutive question marks to avoid interrogative spam
  let joined = rebuilt.join('').replace(/。。+/g, '。').replace(/[！!]{2,}/g, '！').trim();
  const qParts = joined.split(/([。！？])/);
  let qStreak = 0;
  for (let i = 1; i < qParts.length; i += 2) {
    if (qParts[i] === '？') {
      qStreak++;
      if (qStreak >= 3) {
        qParts[i] = '。';
        qStreak = 0;
      }
    } else {
      qStreak = 0;
    }
  }
  joined = qParts.join('');
  for (const bad of ['赋能', '助力', '全方位', '掀桌子了', '细思极恐', '泼一盆冷水', '保姆级', '绝绝子', 'YYDS', 'yyds']) {
    joined = joined.replaceAll(bad, '');
  }
  return joined.replace(/[，,]{2,}/g, '，').replace(/。。+/g, '。').trim();
}

export function smartShort(text, maxLen = 18) {
  const clean = String(text || '')
    .replace(/[「」『』]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[，。！？；：、,.!?·|—\-]+$/g, '');
  if (!clean || clean.length <= maxLen) return clean;
  const seps = [' · ', ' | ', '｜', '，', '；', '：', '、', '——', '—'];
  let best = -1;
  for (const sep of seps) {
    const idx = clean.indexOf(sep);
    if (idx >= 3 && idx <= maxLen && (best === -1 || idx < best)) best = idx;
  }
  if (best >= 3) return clean.slice(0, best).replace(/[\s·|｜—\-:：,，、]+$/g, '').trim();
  const sp = clean.lastIndexOf(' ', maxLen);
  if (sp >= 4) return clean.slice(0, sp).replace(/[\s·|｜—\-:：,，、]+$/g, '').trim();
  return clean.slice(0, maxLen).replace(/(的|了|和|与|在|就|而|或|把|被|向|从|让|及|等)$/, '').replace(/[\s·|｜—\-:：,，、]+$/g, '').trim();
}

function isInternalDirectorText(s) {
  return /(从人们在|最常遇到的小麻烦切入|作为证据带出来|切换动作切入|分支\s*[ABCD]|锋线实验室原创|平台内部指标|确定性基线|审核流程)/.test(String(s || ''));
}

function sanitizeBullet(raw, fallback, maxLen = 18) {
  const t = String(raw || '').trim();
  if (!t || isInternalDirectorText(t)) return smartShort(fallback, maxLen);
  return smartShort(t, maxLen);
}

export function extractEntities(topicTitle, background, domain, sources = [], verifiedFacts = [], webContext = null) {
  const extraCtx = webContext?.summary || '';
  const combined = `${topicTitle || ''} ${background || ''} ${extraCtx} ${(verifiedFacts || []).map((f) => f.claim || '').join(' ')}`;
  const repoM = String(topicTitle || '').match(/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/);
  const subject = repoM
    ? repoM[1]
    : smartShort(String(topicTitle || '').replace(/^(?:【[^】]{1,12}】|\[[^\]]{1,12}\])\s*/, '').replace(/^(GitHub\s*飙升项目|GitHub\s*热门项目|测试选题[:：]?)\s*/i, '').split(/[：:|｜？?]/)[0], 20) || smartShort(topicTitle, 18);
  const rawNums = Array.from(new Set(combined.match(/\d+(?:\.\d+)?(?:%|％|万|亿|美元|元|倍|年|月|日|天|款|股|pp)?/g) || []));
  const nonYearNums = rawNums.filter((n) => !/^(?:19|20)\d{2}年?$/.test(n));
  const nums = (nonYearNums.length > 0 ? nonYearNums : rawNums).slice(0, 6);
  const srcDisplay = cleanSourceDisplay(sources[0]?.name || (webContext?.kind === 'github_repo' ? 'GitHub 仓库主页' : '一手公开资料'));
  const srcUrl = sources[0]?.url || webContext?.url || '';
  const factClean = smartShort(String(verifiedFacts[0]?.claim || webContext?.description || background || topicTitle || ''), 62);
  return {
    subject,
    key_numbers: nums,
    src_display: srcDisplay,
    src_url: srcUrl,
    fact_clean: factClean,
    domain: domain || '综合',
  };
}

export function analyzeTopicUnderstanding(topicTitle, domain, background, sources = [], verifiedFacts = [], webContext = null, researchDossier = null) {
  const e = extractEntities(topicTitle, background, domain, sources, verifiedFacts, webContext);
  const sn = e.subject;
  const nums = researchDossier?.key_numbers || e.key_numbers || [];
  const controvers = researchDossier?.controversies || [];
  const concerns = researchDossier?.audience_concerns || [];
  const miscons = researchDossier?.misconceptions || [];
  return {
    subject: sn,
    entities: e,
    source_display: e.src_display,
    key_numbers: nums,
    interesting_core: researchDossier?.event_core || `「${sn}」背后真正的变量是：${e.fact_clean}`,
    why_care: concerns[0] || `它直接影响你在「${domain || '该领域'}」里的判断与时间成本。`,
    real_problem_solved: `把「${sn}」表面噪音剥开，只留经得起核对的证据与判断依据。`,
    skeptical_angle: controvers[0] || '公开样本有限，没看到长期对照前不宜把局部趋势外推为终局。',
    cognitive_conflict: miscons[0] || '大家容易被第一眼的热闹标题带偏，却忽略背后的约束条件。',
    concrete_case: e.fact_clean,
    best_opening_detail: nums[0] ? `先看「${nums[0]}」这个数字背后的反差。` : `围绕「${sn}」，最容易看反的恰恰是前提条件。`,
  };
}

const SHOT_MOTION_CYCLE = ['slow_push_in', 'evidence_pan_down', 'subtle_drift', 'rack_focus_hold', 'gentle_pull_out'];
const SHOT_SIZE_MAP = {
  hook_impact: '特写/主视觉',
  source_evidence: '中景分屏',
  data_compare: '信息图全景',
  workflow_demo: '分步演示景',
  pitfall_card: '近景聚焦',
  quote_reveal: '特写留白',
  summary_cta: '中景收束',
};

function attachDirectorBlueprint(scenes, { branch, platform, sourceUrl }) {
  const total = scenes.length;
  const subPos = platform === 'bilibili' ? 'bottom_center_safe' : platform === 'xiaohongshu' ? 'lower_third_editorial' : 'douyin_safe_lower';
  return scenes.map((sc, idx) => {
    const cleanNar = enforceHumanCopy(sc.narration || '', { isHook: idx === 0 });
    const vt = sc.visual_type || (idx === 0 ? 'hook_impact' : idx === 1 ? 'source_evidence' : idx === total - 1 ? 'summary_cta' : 'data_compare');
    const layout = sc.camera_layout || (idx === 0 ? 'full_host_hook' : idx === 1 ? 'split_evidence' : idx === total - 1 ? 'host_cta' : (idx === total - 2 ? 'closeup_turn' : 'pip_visual'));
    const dur = Number((sc.duration_sec || sc.duration_hint || Math.max(4.5, cleanNar.length / 4.2 + 0.8)).toFixed(1));
    const emo = idx === 0 ? 'sharp_hook' : vt === 'pitfall_card' ? 'measured_caution' : vt === 'summary_cta' ? 'grounded_close' : 'calm_conversational';
    const rateDelta = idx === 0 ? 4 : vt === 'pitfall_card' ? -4 : 0;
    const pitchDelta = vt === 'pitfall_card' ? -2 : idx === 0 ? 1 : 0;
    const anchor = smartShort((cleanNar.split(/[，。！？]/)[0] || cleanNar), 14);
    const out = {
      scene_id: sc.scene_id || `${branch.branch_id.slice(0, 2)}_${idx + 1}`,
      index: idx,
      beat: String(sc.beat || `第${idx + 1}拍`),
      role: String(sc.role || '讲解'),
      visual_type: vt,
      camera_layout: layout,
      on_screen_title: smartShort(sc.on_screen_title || anchor, 16),
      on_screen_bullets: (sc.on_screen_bullets || []).map((b) => sanitizeBullet(b, '', 18)).filter(Boolean).slice(0, 2),
      highlight_keywords: (sc.highlight_keywords || []).slice(0, 2),
      source_url: sc.source_url || (vt === 'source_evidence' ? sourceUrl : ''),
      narration: cleanNar,
      sfx_cue: sc.sfx_cue || (idx === 0 ? 'impact' : vt === 'pitfall_card' ? 'alert' : idx === total - 1 ? 'chime' : 'whoosh'),
      transition: sc.transition || (vt === 'pitfall_card' ? 'cut_on_beat' : idx === total - 1 ? 'soft_dissolve' : 'slide_gentle'),
      duration_sec: dur,
      duration_hint: dur,
      speech_rate: branch.base_speech_rate,
      speech_pitch: branch.base_pitch,
      style_branch_id: branch.branch_id,
      // Director Shot Blueprint (Part 8)
      shot_goal: sc.shot_goal || (idx === 0 ? '前3秒抛出反差或悬念' : vt === 'source_evidence' ? '出示一手证据建立信任' : vt === 'pitfall_card' ? '冷静揭示边界与代价' : '强化核心观点'),
      visual_subject: sc.visual_subject || sc.on_screen_title || anchor,
      visual_content: sc.visual_content || (sc.on_screen_bullets || []).join('；') || cleanNar.slice(0, 28),
      camera_motion: sc.camera_motion || SHOT_MOTION_CYCLE[idx % SHOT_MOTION_CYCLE.length],
      shot_size: sc.shot_size || SHOT_SIZE_MAP[vt] || '中景',
      subtitle_position: sc.subtitle_position || subPos,
      narration_sync_anchor: sc.narration_sync_anchor || anchor,
      // Voice Director (Part 7)
      delivery: sc.delivery || {
        emotion: emo,
        rate_delta_pct: rateDelta,
        pitch_delta_hz: pitchDelta,
        pause_before_ms: Math.round((idx === 0 ? 40 : vt === 'pitfall_card' ? 220 : 90) * (branch.pause_scale || 1.0)),
        pause_after_ms: Math.round((vt === 'summary_cta' ? 260 : 180) * (branch.pause_scale || 1.0)),
        bgm_cue: idx === 0 ? 'enter_low' : vt === 'pitfall_card' ? 'dip_under_turn' : idx === total - 1 ? 'resolve_fade' : 'hold_bed',
      },
    };
    return out;
  });
}

export function buildBranchVariant({
  topicTitle,
  domain,
  background,
  sources = [],
  verifiedFacts = [],
  platform = 'douyin',
  branchId = 'sharp_mythbuster',
  understanding = null,
  webContext = null,
  researchDossier = null,
  coreThesis = '',
  narrativeStructure = '',
  customScenes = null,
}) {
  const br = STYLE_BRANCHES[branchId] || STYLE_BRANCHES.sharp_mythbuster;
  const bid = br.branch_id;
  const u = understanding || analyzeTopicUnderstanding(topicTitle, domain, background, sources, verifiedFacts, webContext, researchDossier);
  const e = u.entities || extractEntities(topicTitle, background, domain, sources, verifiedFacts, webContext);
  const sn = u.subject || e.subject;
  const srcDisp = e.src_display;
  const nums = u.key_numbers || [];
  const numTag = nums[0] || sn;
  const f1 = smartShort(verifiedFacts[0]?.claim || e.fact_clean || background || topicTitle, 46);
  const f2 = smartShort(verifiedFacts[1]?.claim || u.skeptical_angle, 46);
  const f3 = smartShort(verifiedFacts[2]?.claim || u.why_care, 46);
  const contro = smartShort((researchDossier?.controversies || [u.skeptical_angle])[0], 42);
  const miscon = smartShort((researchDossier?.misconceptions || [u.cognitive_conflict])[0], 42);
  const chosenStruct = (narrativeStructure && NARRATIVE_STRUCTURES.includes(narrativeStructure)) ? narrativeStructure : br.narrative_structures[0];
  const chosenThesis = coreThesis || `判断「${sn}」别只看表面热度，先核对一手数据与适用边界。`;

  let title = '';
  let rawScenes = [];
  if (Array.isArray(customScenes) && customScenes.length >= 3) {
    title = platform === 'xiaohongshu' ? smartShort(topicTitle, 20) : smartShort(topicTitle, platform === 'bilibili' ? 72 : 40);
    rawScenes = customScenes;
  } else {
    const hookMap = {
      douyin: {
        sharp_mythbuster: `别再被「${sn}」的热闹带偏了。${nums[0] || '一手底稿'}摆在面前，逻辑完全反过来？`,
        geek_benchmarker: `不吹不黑，直接拆「${sn}」的关键证据。脱离前提条件，它到底赢在哪、输在哪？`,
        noir_storyteller: `把时间拨回「${sn}」刷屏前那一刻。真正改变走向的细节，为什么偏偏被忽略了？`,
        insider_playbook: `先别急着跟风「${sn}」，听我一句实在话。它真能帮你省事，还是又一阵白折腾？`,
      },
      bilibili: {
        sharp_mythbuster: `聊「${sn}」之前，我翻了一手资料，发现大家讨论最热的那条结论其实漏掉了前提。`,
        geek_benchmarker: `这期不念快讯，我们把「${sn}」的公开指标、对照条件和局限一次性拆开看清楚。`,
        noir_storyteller: `一件小事往往藏着结构变化。从「${sn}」最近公开的记录看，故事比热搜标题复杂得多。`,
        insider_playbook: `如果你最近一直在关注「${sn}」，我整理了一套不制造焦虑的判断框架。`,
      },
      xiaohongshu: {
        sharp_mythbuster: `先别急着站队！看懂「${sn}」，表面热闹和真实账本往往是两回事。`,
        geek_benchmarker: `整理完「${sn}」公开证据，最值得对照的结论都在这 3 张卡里。`,
        noir_storyteller: `刚刷到「${sn}」时我也有点意外，顺着时间线理了一遍才看懂。`,
        insider_playbook: `先说实话，「${sn}」不是所有人都需要跟风。我帮你把优缺点列明白了。`,
      },
    };
    const titleMap = {
      douyin: {
        sharp_mythbuster: `别被带偏！${sn}背后的真实账本`,
        geek_benchmarker: `硬核实测拆解：${sn}数据与边界`,
        noir_storyteller: `${numTag}背后：${sn}发生了什么拐点？`,
        insider_playbook: `普通人视角：${sn}到底该怎么选？`,
      },
      bilibili: {
        sharp_mythbuster: `【观点拆解】为什么多数人对「${sn}」的判断都反了？`,
        geek_benchmarker: `【深度实测】${sn}：完整数据、底层逻辑与真实边界`,
        noir_storyteller: `【纪实切片】从${numTag}读懂「${sn}」背后的结构变化`,
        insider_playbook: `【实用指南】抛开噪音，普通人怎么看懂「${sn}」？`,
      },
      xiaohongshu: {
        sharp_mythbuster: `${sn}真相：别看错重点`,
        geek_benchmarker: `${sn}核心证据对照卡`,
        noir_storyteller: `读懂${sn}的关键转折`,
        insider_playbook: `${sn}实用避坑与取舍`,
      },
    };
    title = (titleMap[platform] || titleMap.douyin)[bid];
    const pHook = (hookMap[platform] || hookMap.douyin)[bid];

    if (bid === 'sharp_mythbuster') {
      rawScenes = [
        { beat: '反差定调', role: '立论钩子', visual_type: 'hook_impact', on_screen_title: `${sn} · 反常识`, on_screen_bullets: [miscon.slice(0, 16), `焦点：${numTag}`], narration: pHook },
        { beat: '证据锚点', role: '一手底稿', visual_type: 'source_evidence', on_screen_title: '一手事实底稿', on_screen_bullets: [f1.slice(0, 18), `来源：${srcDisp}`], narration: `先看来自 ${srcDisp} 的公开记录。${f1}。单这一条，就足够打破第一眼的判断。` },
        { beat: '账本反转', role: '拆穿误区', visual_type: 'data_compare', on_screen_title: '表面 vs 现实', on_screen_bullets: [f2.slice(0, 18), contro.slice(0, 16)], narration: `再往下扒一层。${f2}。表面越热闹，越要看清谁在承担真实成本。` },
        { beat: '边界提醒', role: '冷静转折', visual_type: 'pitfall_card', on_screen_title: '容易忽略的前提', on_screen_bullets: [contro.slice(0, 18), '不把推断当官宣'], narration: `但我也不会把话说满。${contro}。短期情绪和长期趋势，必须拆开看。` },
        { beat: '观点落点', role: '锋利结论', visual_type: 'summary_cta', on_screen_title: '锋线判断', on_screen_bullets: [chosenThesis.slice(0, 18), `结构：${chosenStruct}`], narration: `我的判断很明确：${chosenThesis}。你怎么看？评论区留一句你的标准。` },
      ];
    } else if (bid === 'geek_benchmarker') {
      rawScenes = [
        { beat: '条件声明', role: '评测开场', visual_type: 'hook_impact', on_screen_title: `${sn} · 实测框架`, on_screen_bullets: [`核心指标：${numTag}`, '证据与边界并重'], narration: pHook },
        { beat: '实验数据', role: '基准证据', visual_type: 'source_evidence', on_screen_title: '公开基准数据', on_screen_bullets: [f1.slice(0, 18), `来源：${srcDisp}`], narration: `依据 ${srcDisp} 公开记录，第一组关键事实是：${f1}。出处清晰可复核。` },
        { beat: '变量比较', role: '对照拆解', visual_type: 'data_compare', on_screen_title: '关键指标对照', on_screen_bullets: [f2.slice(0, 18), `样本：${numTag}`], narration: `再放进对照维度里看。${f2}。单独挑一边出来夸，最容易得出失真结论。` },
        { beat: '翻车风险', role: '短板边界', visual_type: 'pitfall_card', on_screen_title: '适用局限与前提', on_screen_bullets: [f3.slice(0, 18), '警惕单一样本外推'], narration: `实测必须把边界讲在前头。${f3}。缺少独立对照时，漂亮数字先打问号。` },
        { beat: '决策清单', role: '实证结论', visual_type: 'summary_cta', on_screen_title: '实测结论', on_screen_bullets: [chosenThesis.slice(0, 18), `结构：${chosenStruct}`], narration: `合起来结论很清楚：${chosenThesis}。你最看重哪一项验证指标？` },
      ];
    } else if (bid === 'noir_storyteller') {
      rawScenes = [
        { beat: '悬念切口', role: '切片起兴', visual_type: 'hook_impact', on_screen_title: `${sn} · 纪实切片`, on_screen_bullets: [u.best_opening_detail.slice(0, 16), `线索：${numTag}`], narration: pHook },
        { beat: '背景铺垫', role: '回到现场', visual_type: 'source_evidence', on_screen_title: '关键时间线', on_screen_bullets: [f1.slice(0, 18), `档案：${srcDisp}`], narration: `顺着 ${srcDisp} 的时间线往回翻，拐点就落在这件事上：${f1}。` },
        { beat: '隐藏张力', role: '矛盾升级', visual_type: 'data_compare', on_screen_title: '表面与暗流', on_screen_bullets: [f2.slice(0, 18), miscon.slice(0, 16)], narration: `更有意思的细节还在后头。${f2}。放在同一张桌子上看，答案没那么简单。` },
        { beat: '命运拐点', role: '转折留白', visual_type: 'pitfall_card', on_screen_title: '安静的转折', on_screen_bullets: [contro.slice(0, 18), '停三秒想激励'], narration: `停下来想三秒。${contro}。决定走向的，往往不是最响亮的口号，而是背后的激励。` },
        { beat: '主题回扣', role: '余味收束', visual_type: 'summary_cta', on_screen_title: '回响与启示', on_screen_bullets: [chosenThesis.slice(0, 18), `结构：${chosenStruct}`], narration: `再回头看：${chosenThesis}。这变化比新闻标题本身更值得多记一笔。` },
      ];
    } else {
      rawScenes = [
        { beat: '痛点共鸣', role: '场景开场', visual_type: 'hook_impact', on_screen_title: `${sn} · 真实体感`, on_screen_bullets: [u.why_care.slice(0, 16), '先看适不适合你'], narration: pHook },
        { beat: '情况摸底', role: '真实背景', visual_type: 'source_evidence', on_screen_title: '省心划重点', on_screen_bullets: [f1.slice(0, 18), `出处：${srcDisp}`], narration: `我替你把 ${srcDisp} 过了一遍，核心就一句：${f1}。不用再啃一大堆长文。` },
        { beat: '两面清单', role: '优点代价', visual_type: 'data_compare', on_screen_title: '利弊清单对照', on_screen_bullets: [f2.slice(0, 18), '先看门槛再跟风'], narration: `拿来做参考时，两件事得一起看。${f2}。别光盯着优点，隐性门槛最劝退。` },
        { beat: '实操取舍', role: '避坑建议', visual_type: 'pitfall_card', on_screen_title: '拿走即用建议', on_screen_bullets: [f3.slice(0, 18), '按需上车不焦虑'], narration: `给个实在建议：${f3}。如果平时用不上这类场景，完全可以先观望省时间。` },
        { beat: '轻量互动', role: '朋友收尾', visual_type: 'summary_cta', on_screen_title: '真实建议', on_screen_bullets: [chosenThesis.slice(0, 18), `结构：${chosenStruct}`], narration: `说到底：${chosenThesis}。你更倾向马上试，还是再等等？评论区聊聊。` },
      ];
    }
    if (platform === 'bilibili') {
      rawScenes.splice(4, 0, {
        beat: '长期观察',
        role: '深度延伸',
        visual_type: 'workflow_demo',
        on_screen_title: '后续验证坐标',
        on_screen_bullets: ['坐标1：后续数据复核', '坐标2：实际成本变化'],
        narration: `放到更长周期看，我会盯紧两个坐标：一是后续公开资料能否印证「${f1.slice(0, 18)}」；二是普通人的使用门槛和成本是否真的下降。`,
      });
    }
  }

  const scenes = attachDirectorBlueprint(rawScenes, { branch: br, platform, sourceUrl: e.src_url });
  const fullScript = scenes.map((s) => s.narration).join('\n');
  const arch = CREATOR_ARCHETYPES.find((a) => a.default_branch_id === bid) || CREATOR_ARCHETYPES[0];

  let chapterStr = '';
  if (platform === 'bilibili') {
    let cSec = 0;
    chapterStr = '\n章节时间轴：\n' + scenes.map((sc) => {
      const m = String(Math.floor(cSec / 60)).padStart(2, '0');
      const s = String(Math.floor(cSec % 60)).padStart(2, '0');
      cSec += Number(sc.duration_sec || 7);
      return `${m}:${s} ${sc.role}`;
    }).join('\n');
  }

  return {
    branch_id: bid,
    branch_code: br.code,
    branch_name: br.name,
    branch_subtitle: br.subtitle,
    archetype_id: arch.id,
    archetype_label: arch.short_label,
    narrative_structure: chosenStruct,
    core_thesis: chosenThesis,
    accent: br.accent,
    accent_secondary: br.accent_secondary,
    inspired_by: br.inspired_by,
    title: platform === 'xiaohongshu' ? smartShort(title, 20) : platform === 'bilibili' ? title.slice(0, 80) : smartShort(title, 40),
    publish_caption: `${scenes[0].narration}\n核心观点：${chosenThesis}${chapterStr}\n${BRAND_PERSONA_DNA.name} · ${br.name}｜参考来源：${srcDisp}`,
    hashtags: [String(domain || '综合').replace('/', ''), br.name, '锋线实验室', chosenStruct],
    cover_headline: smartShort(bid === 'sharp_mythbuster' ? `${sn}真相` : bid === 'geek_benchmarker' ? `拆解${sn}` : bid === 'noir_storyteller' ? `${numTag}背后` : `${sn}避坑`, 12),
    cover_subheadline: smartShort(`${br.name} · ${chosenStruct}`, 16),
    hook_text: scenes[0].narration,
    full_script: fullScript,
    scenes,
    voice_config: {
      voice_id: br.voice_id,
      voice_name: br.voice_name,
      base_rate: br.base_speech_rate,
      base_pitch: br.base_pitch,
      pause_scale: br.pause_scale,
      emotion_intensity: br.emotion_intensity,
      eq_preset: arch.recommended_eq,
    },
    bgm_style: br.bgm_style,
    bgm_volume: br.bgm_volume,
    editing_strategy: {
      style_id: br.strategy_override[platform] || 'tech_fast_cut',
      style_name: `${br.code} · ${br.name}`,
      style_branch_id: bid,
      style_branch_code: br.code,
      style_branch_name: br.name,
      style_branch_subtitle: br.subtitle,
      narrative_structure: chosenStruct,
      archetype_id: arch.id,
      visual_mode: arch.recommended_visual_mode,
      avatar_preset: arch.recommended_avatar_preset,
      inspired_by: br.inspired_by,
      target_duration_sec: Math.round(scenes.reduce((a, s) => a + s.duration_sec, 0)),
      shot_pacing_sec: br.shot_pacing_sec,
      default_voice: br.voice_id,
      default_speech_rate: br.base_speech_rate,
      bgm_style: br.bgm_style,
      visual_theme: { accent: br.accent, accent_secondary: br.accent_secondary },
      decision_reason: br.signature_hook,
    },
    audio_full_path: '',
    audio_15s_path: '',
    audio_duration_sec: null,
    audio_15s_duration_sec: null,
    audio_quality_report: null,
    audio_cache_key: '',
    preview_mp4_path: '',
    hd_mp4_path: '',
    preview_cover_path: '',
    preview_srt_path: '',
    preview_duration_sec: null,
    preview_size_bytes: null,
    preview_cache_key: '',
    status: 'draft',
    is_selected: false,
    revision_no: 1,
    updated_at: new Date().toISOString(),
  };
}
