/**
 * Narrative Engine V1.2 (Node ESM mirror of backend/app/services/narrative_engine.py).
 * Original brand persona「锋线实验室」, 7-question topic understanding, 4 independent branches.
 */

export const BRAND_PERSONA_DNA = {
  id: 'frontline_lab',
  name: '锋线实验室',
  tagline: '替你先看清真问题，再决定值不值得花时间。',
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

export const BRANCH_ORDER = ['sharp_mythbuster', 'geek_benchmarker', 'noir_storyteller', 'insider_playbook'];

export const STYLE_BRANCHES = {
  sharp_mythbuster: {
    branch_id: 'sharp_mythbuster',
    code: '分支 A',
    name: '锋利打脸流',
    subtitle: '戳破虚火 · 冷静给准话',
    inspired_by: '反差拆解与冷静锐评技法（锋线实验室原创表达）',
    signature_hook: '拿大众追捧的表象和实际体验代价做对照，用平静但锋利的疑问开场。',
    voice_id: 'zh-CN-YunxiNeural',
    voice_name: '云希 · 清醒锐评',
    base_speech_rate: '+4%',
    base_pitch: '+0Hz',
    pause_scale: 1.0,
    emotion_intensity: 0.62,
    bgm_style: 'upbeat_punch',
    bgm_volume: 0.16,
    shot_pacing_sec: 3.4,
    accent: '#F43F5E',
    accent_secondary: '#F59E0B',
    strategy_override: { douyin: 'entertainment_punch', bilibili: 'bilibili_deep_tech', xiaohongshu: 'xhs_experience_note' },
  },
  geek_benchmarker: {
    branch_id: 'geek_benchmarker',
    code: '分支 B',
    name: '硬核实测流',
    subtitle: '拆解逻辑 · 边界说清',
    inspired_by: '工程拆解与概念翻译技法（锋线实验室原创表达）',
    signature_hook: '跳过铺垫直接交代它动了哪一层架构，用具体使用场景说明到底值不值得折腾。',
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
    accent_secondary: '#2DD4BF',
    strategy_override: { douyin: 'tech_fast_cut', bilibili: 'bilibili_deep_tech', xiaohongshu: 'xhs_practical_guide' },
  },
  noir_storyteller: {
    branch_id: 'noir_storyteller',
    code: '分支 C',
    name: '悬念故事流',
    subtitle: '细节切口 · 趋势拐点',
    inspired_by: '叙事切片与悬念留白技法（锋线实验室原创表达）',
    signature_hook: '从一个再普通不过的工作瞬间切入，层层揭开现象背后的结构变化。',
    voice_id: 'zh-CN-YunyangNeural',
    voice_name: '云扬 · 纪实叙事',
    base_speech_rate: '-1%',
    base_pitch: '-1Hz',
    pause_scale: 1.2,
    emotion_intensity: 0.52,
    bgm_style: 'suspense_pulse',
    bgm_volume: 0.17,
    shot_pacing_sec: 4.6,
    accent: '#E11D48',
    accent_secondary: '#FBBF24',
    strategy_override: { douyin: 'story_suspense', bilibili: 'bilibili_knowledge_doc', xiaohongshu: 'xhs_experience_note' },
  },
  insider_playbook: {
    branch_id: 'insider_playbook',
    code: '分支 D',
    name: '老友推荐流',
    subtitle: '坦诚筛坑 · 按需拿走',
    inspired_by: '内行对话与实用取舍技法（锋线实验室原创表达）',
    signature_hook: '像聊熟了的同事直接替你划重点：先说适不适合你，再给能立刻上手的验证办法。',
    voice_id: 'zh-CN-XiaoxiaoNeural',
    voice_name: '晓晓 · 真诚老友',
    base_speech_rate: '+2%',
    base_pitch: '+0Hz',
    pause_scale: 1.08,
    emotion_intensity: 0.5,
    bgm_style: 'warm_lofi',
    bgm_volume: 0.15,
    shot_pacing_sec: 3.8,
    accent: '#F59E0B',
    accent_secondary: '#34D399',
    strategy_override: { douyin: 'lifestyle_warm', bilibili: 'bilibili_culture_essay', xiaohongshu: 'xhs_practical_guide' },
  },
};

function cleanSourceDisplay(name) {
  const n = String(name || '').trim();
  if (!n || n.toUpperCase().includes('API')) {
    return n.toLowerCase().includes('github') ? 'GitHub 仓库主页' : '官方公开页面';
  }
  return n.replace(/API/gi, '').trim() || '官方公开页面';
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

/**
 * Post-generation de-AI interceptor:
 * 1) Strips robotic background-preamble openers when isHook=true
 * 2) Per sentence, keeps AT MOST 1 conversational transition replacement; subsequent AI clichés are deleted outright (no stacking!)
 * 3) Gently breaks overly long flat clauses (> 20 chars) and avoids repetitive 2-char starters
 */
export function enforceHumanCopy(text, { isHook = false } = {}) {
  let out = sanitizeMetaNarration(text);
  if (isHook) {
    out = out.replace(/^(?:大家好[，,。！!]?\s*|今天我们来聊聊[，,。！!]?\s*|这期视频我们(?:一起来|将|会)?[，,。！!]?\s*|在开始之前[，,。！!]?\s*)+/, '');
  }

  // Split by sentence-ending punctuation while keeping delimiters
  const parts = out.split(/([。！？；])/);
  const rebuilt = [];
  for (let i = 0; i < parts.length; i += 2) {
    let sent = parts[i] || '';
    const delim = parts[i + 1] || '';
    let usedReplacement = false;

    for (const [bad, good] of AI_CLICHE_REPLACEMENTS) {
      if (!sent.includes(bad)) continue;
      if (!usedReplacement) {
        sent = sent.replace(bad, good);
        usedReplacement = true;
        // Remove any additional occurrences of the same cliché in the same sentence
        sent = sent.replaceAll(bad, '');
      } else {
        sent = sent.replaceAll(bad, '');
      }
    }

    // Also handle any cliché already swapped inside sanitizeMetaNarration — collapse stacked connectors
    sent = sent
      .replace(/^[，,、\s]+/, '')
      .replace(/[，,、]{2,}/g, '，')
      .replace(/([^\s，。！？；]{12,20})(但是|不过|而且|其实|所以|但问题)/g, '$1，$2')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (sent) rebuilt.push(sent + delim);
  }

  // Avoid consecutive identical 2-char starters creating robotic parallelism
  for (let i = 1; i < rebuilt.length; i++) {
    if (rebuilt[i].length >= 4 && rebuilt[i - 1].length >= 4 && rebuilt[i].slice(0, 2) === rebuilt[i - 1].slice(0, 2)) {
      if (['它还', '它会', '我们', '此外', '同时'].includes(rebuilt[i].slice(0, 2))) {
        rebuilt[i] = rebuilt[i].replace(/^.{2}/, '再看');
      }
    }
  }
  return rebuilt.join('').replace(/。。+/g, '。').replace(/[！!]{2,}/g, '！').trim();
}

function sanitizeMetaNarration(text) {
  let out = String(text || '');
  const pairs = [
    ['缺失的平台内部指标一律标未知', '内部数据官方没放出来，咱们不瞎猜'],
    ['仅看公开可验证维度', '从仓库公开说明来看'],
    ['严格区分事实与观点', ''],
    ['事实核查', '核对原页'],
    ['GitHub Trending API', 'GitHub 趋势榜'],
    ['GitHub Trending', 'GitHub 趋势榜'],
  ];
  for (const [b, g] of pairs) out = out.replaceAll(b, g);
  return out.replace(/[！!]{2,}/g, '！').replace(/\s{2,}/g, ' ').trim();
}

export const CREATOR_ARCHETYPES = [
  {
    id: 'mask_report',
    name: '口罩哥式 · 60秒研报爆破流',
    short_label: '口罩哥 · 快拆锐评',
    reference_creators: '口罩哥（研报60秒快拆结构）',
    craft_note: '零废话开场直接抛利益冲突与反常识结论，短句连击、数字锚定、一针见血拆虚火。不抄原句和口头禅，只用节奏与视角。',
    default_branch_id: 'sharp_mythbuster',
    recommended_visual_mode: 'masked_editorial',
    recommended_avatar_preset: 'masked_geek',
    recommended_voice_id: 'zh-CN-YunxiNeural',
    recommended_eq: 'studio_crisp',
    recommended_bgm: 'upbeat_punch',
    default_speed: 1.12,
    default_pitch_hz: 0,
    tag_color: '#F43F5E',
  },
  {
    id: 'fireship_fast',
    name: 'Fireship/极客湾式 · 100秒极速拆解',
    short_label: 'Fireship · 极速拆解',
    reference_creators: 'Fireship / 极客湾（高密度冷幽默拆解）',
    craft_note: '开场 2 秒直接讲清它动了哪一层架构，用冷幽默点破行业通病，快节奏图文证据轰炸，边界摊开讲。',
    default_branch_id: 'geek_benchmarker',
    recommended_visual_mode: 'kinetic_broll',
    recommended_avatar_preset: 'tech_host',
    recommended_voice_id: 'zh-CN-YunjianNeural',
    recommended_eq: 'studio_crisp',
    recommended_bgm: 'tech_pulse',
    default_speed: 1.14,
    default_pitch_hz: -1,
    tag_color: '#38BDF8',
  },
  {
    id: 'xiaolin_story',
    name: '小Lin说式 · 悬念切片反差流',
    short_label: '小Lin说 · 悬念切片',
    reference_creators: '小Lin说（生活画面切入＋层层反转）',
    craft_note: '从普通人每天碰到的一个尴尬瞬间切入，把枯燥变化翻译成人话故事，中间主动降速留白制造拐点。',
    default_branch_id: 'noir_storyteller',
    recommended_visual_mode: 'digital_human_studio',
    recommended_avatar_preset: 'tech_host',
    recommended_voice_id: 'zh-CN-YunyangNeural',
    recommended_eq: 'documentary_deep',
    recommended_bgm: 'suspense_pulse',
    default_speed: 1.05,
    default_pitch_hz: -1,
    tag_color: '#E11D48',
  },
  {
    id: 'qiuzhi_test',
    name: '秋芝2046式 · 实操体感种草流',
    short_label: '秋芝 · 实操种草',
    reference_creators: '秋芝2046（第一人称实测＋省心结论）',
    craft_note: '像身边懂行的朋友直接帮你试完排坑：先说适不适合你，再给能立刻照做的 3 步验证法，坦诚劝退不需要的人。',
    default_branch_id: 'insider_playbook',
    recommended_visual_mode: 'digital_human_studio',
    recommended_avatar_preset: 'creator_female',
    recommended_voice_id: 'zh-CN-XiaoxiaoNeural',
    recommended_eq: 'podcast_warm',
    recommended_bgm: 'warm_lofi',
    default_speed: 1.07,
    default_pitch_hz: 0,
    tag_color: '#F59E0B',
  },
];

/**
 * Smart Chinese/English truncation that cuts at punctuation or word boundaries
 * instead of slicing a Chinese phrase in half.
 */
export function smartShort(text, maxLen = 18) {
  const clean = String(text || '')
    .replace(/[「」『』]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[，。！？；：、,.!?]+$/g, '');
  if (!clean || clean.length <= maxLen) return clean;

  // Prefer natural clause boundaries before maxLen
  const punctPositions = [];
  for (let i = 0; i < Math.min(clean.length, maxLen + 1); i++) {
    if ('，。！？；：、|｜—'.includes(clean[i])) punctPositions.push(i);
  }
  const bestPunct = punctPositions.filter((p) => p >= Math.floor(maxLen * 0.48) && p <= maxLen).pop();
  if (bestPunct) {
    return clean.slice(0, bestPunct).replace(/[\s·|｜—\-:：,，、]+$/g, '').trim();
  }

  // Try whitespace boundary for mixed Chinese/English phrases
  const spaceIdx = clean.lastIndexOf(' ', maxLen);
  if (spaceIdx >= Math.floor(maxLen * 0.5)) {
    return clean.slice(0, spaceIdx).replace(/[\s·|｜—\-:：,，、]+$/g, '').trim();
  }

  // Look just slightly past maxLen for a closing clause delimiter (<= +2 chars) to avoid cutting a word
  for (let i = maxLen; i < Math.min(clean.length, maxLen + 3); i++) {
    if ('，。！？；：、'.includes(clean[i])) {
      return clean.slice(0, i).replace(/[\s·|｜—\-:：,，、]+$/g, '').trim();
    }
  }

  // Otherwise drop trailing orphan 1-char connector before cutting cleanly
  let cut = clean.slice(0, maxLen).replace(/(的|了|和|与|在|就|而|或|把|被|向|从|让|及|等)$/, '').replace(/[\s·|｜—\-:：,，、]+$/g, '');
  if (cut.length < 4) cut = clean.slice(0, maxLen);
  return cut.trim();
}

function isInternalDirectorText(s) {
  const t = String(s || '');
  return /(从人们在|最常遇到的小麻烦切入|作为证据带出来|切换动作切入|分支\s*[ABCD]|锋线实验室原创|平台内部指标|确定性基线|审核流程)/.test(t);
}

function sanitizeBullet(raw, fallback, maxLen = 16) {
  const t = String(raw || '').trim();
  if (!t || isInternalDirectorText(t)) return smartShort(fallback, maxLen);
  return smartShort(t, maxLen);
}

export function extractEntities(topicTitle, background, domain, sources = [], verifiedFacts = [], webContext = null) {
  const extraCtx = webContext?.summary || '';
  const combined = `${topicTitle || ''} ${background || ''} ${extraCtx} ${(verifiedFacts || []).map((f) => f.claim || '').join(' ')}`;
  const low = combined.toLowerCase();
  const repoM = String(topicTitle || '').match(/([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)/);
  const repoFull = repoM ? repoM[1] : (webContext?.kind === 'github_repo' ? webContext.title : '');
  const subject = repoFull
    ? repoFull.split('/').pop()
    : String(topicTitle || '').replace(/^(GitHub\s*飙升项目|GitHub\s*热门项目|测试选题[:：]?)\s*/i, '').split(/[：:|｜—-]/)[0].trim().slice(0, 14) || String(topicTitle || '').slice(0, 12);

  const osHits = [];
  if (/macos|\bmac\b/.test(low)) osHits.push('macOS');
  if (/windows/.test(low)) osHits.push('Windows');
  if (/linux/.test(low)) osHits.push('Linux');
  if (/iphone|\bios\b/.test(low)) osHits.push('iPhone');
  if (/android|安卓/.test(low)) osHits.push('安卓');

  const isGithub = Boolean(repoFull) || low.includes('github');
  const isAgentGui = /(agent|智能体|harness|herdr)/.test(low) && /(gui|client|客户端|桌面|app)/.test(low);
  const isPaper = /(paper|arxiv|huggingface|论文|benchmark)/.test(low);
  const isCode = /(代码|编程|code|ide|插件|cli|本地运行)/.test(low);
  const srcDisplay = cleanSourceDisplay(sources[0]?.name || (webContext?.kind === 'github_repo' ? 'GitHub 仓库主页' : ''));
  const srcUrl = sources[0]?.url || webContext?.url || '';
  const rawFact = String(verifiedFacts[0]?.claim || webContext?.description || background || topicTitle || '')
    .replace(/^GitHub\s*飙升项目\s*/i, '')
    .trim();
  const factClean = smartShort(rawFact, 60);

  const domainHints = {
    '商业/财经': '大家看消息习惯先找涨跌，却漏掉真正影响现金流和预期的细节。',
    '游戏': '宣传片看着过瘾没用，进游戏半小时手感和节奏才决定留不留。',
    '动漫': '第一集能不能留住人，靠的是具体的画面反差，不是宏大设定。',
    '生活': '买工具最怕折腾一晚上，最后还是退回老办法。',
    '美食': '好吃藏在火候和比例里，不是靠一串夸张形容词堆出来的。',
    '旅行': '真正有用的攻略先告诉你哪里排队不值，而不只是放滤镜风景图。',
  };
  const starsText = typeof webContext?.stars === 'number' && webContext.stars > 0
    ? `${webContext.stars.toLocaleString('en-US')} Star`
    : '';
  return {
    subject,
    repo_full: repoFull,
    os_hits: osHits,
    os_summary: osHits.join('、'),
    stars_text: starsText,
    language: webContext?.language || '',
    license: webContext?.license || '',
    is_github: isGithub,
    is_agent_gui: isAgentGui,
    is_paper: isPaper,
    is_code: isCode,
    src_display: srcDisplay,
    src_url: srcUrl,
    fact_clean: factClean,
    domain_hint: domainHints[domain] || '新消息天天刷屏，真正稀缺的是帮你省时间的判断力。',
  };
}

export function analyzeTopicUnderstanding(topicTitle, domain, background, sources = [], verifiedFacts = [], webContext = null) {
  const e = extractEntities(topicTitle, background, domain, sources, verifiedFacts, webContext);
  const sn = e.subject;
  const statsTag = [e.stars_text, e.language, e.license].filter(Boolean).join(' · ');

  if (e.is_agent_gui && e.os_hits.length >= 3) {
    const desktop = e.os_hits.filter((x) => ['macOS', 'Windows', 'Linux'].includes(x));
    const mobile = e.os_hits.filter((x) => ['iPhone', '安卓'].includes(x));
    const span = desktop.length && mobile.length ? `${desktop.join('、')} 到 ${mobile.join(' 和 ')}` : e.os_summary;
    return {
      subject: sn, entities: e, stats_tag: statsTag,
      interesting_core: `它没再卷更聪明的模型，而是把 ${span} 的智能体调度收进了同一个界面。`,
      why_care: '电脑开着几个窗口，出门又换手机找会话，任务一断上下文全丢。',
      real_problem_solved: '把难管的多端任务，收成桌面手机都能点的统一入口。',
      skeptical_angle: '跨五端最容易体验割裂，仓库目前还没给长期稳定性验证。',
      cognitive_conflict: '卡住效率的不是模型笨，而是我们在工具之间来回切窗口。',
      concrete_case: '电脑上跑着长任务，出门掏手机接着盯，不用再翻五六个网页。',
      best_opening_detail: '电脑刚切完窗口，出门又掏手机找记录。',
    };
  }
  if (e.is_code || e.is_github) {
    const starLine = e.stars_text ? `目前公开仓库已经冲到 ${e.stars_text}` : '最近在开源圈讨论度窜得很快';
    return {
      subject: sn, entities: e, stats_tag: statsTag,
      interesting_core: `${sn} ${starLine}，直接把「${smartShort(e.fact_clean, 24)}」摊开在源码里。`,
      why_care: '最怕花一小时配完环境，跑起来才发现根本不适合日常干活。',
      real_problem_solved: `给「${smartShort(e.fact_clean, 22)}」一条能亲自验证的开源路线。`,
      skeptical_angle: '榜单热度和能稳用半年不是一回事，依赖、更新和协议都得先核对。',
      cognitive_conflict: '留进主力流程的往往不是功能最多的，而是报错最少的。',
      concrete_case: '老手不会直接改主力环境，而是开个临时目录先跑十分钟最小任务。',
      best_opening_detail: '先问自己一句：装完它，我真能少切几次窗口？',
    };
  }
  return {
    subject: sn, entities: e, stats_tag: statsTag,
    interesting_core: `${sn} 最值得盯的是「${smartShort(e.fact_clean, 28)}」，踩中了老痛点。`,
    why_care: e.domain_hint,
    real_problem_solved: `把 ${sn} 背后真正影响你的变化拆开讲，不复读标题。`,
    skeptical_angle: '热搜刚起时最容易把个例说成趋势，没确认的细节先打问号。',
    cognitive_conflict: '表面又多了条新闻，底下其实是大家对老办法早烦透了。',
    concrete_case: e.domain_hint,
    best_opening_detail: `${sn} 突然被盯上，戳中的是老痛点。`,
  };
}

function tailorCopy(platform, bid, sn, u) {
  const starHook = u.entities?.stars_text ? `开源刚拿到 ${u.entities.stars_text}，` : '';
  if (bid === 'sharp_mythbuster') {
    if (platform === 'bilibili') return {
      hook: `热榜一冒新工具，评论区就两派：一派喊革命，一派嫌折腾。${starHook}我把 ${sn} 原页翻了一遍。先说结论：它踩中了真痛点，但也远没到闭眼替你干活的程度。`,
      close: '好工具不是没缺点，而是收益清清楚楚、代价你也接得住。你现在最受不了哪一点？弹幕直接打出来。',
      title: `冷静拆 ${sn}：真痛点，还是又一次虚火？`,
    };
    if (platform === 'xiaohongshu') return {
      hook: `好几条都在猛夸 ${sn}，我先泼点温水。确实有点东西，但不代表每个人都该现在就装。`,
      close: '不想浪费时间试错，照前面两步先看一眼就够。你在用哪个平替，评论区换换思路。',
      title: `${sn}先别急着跟风装`.slice(0, 20),
    };
    return {
      hook: `又冒出个 ${sn}，你手机电脑真还装得下？${starHook}我翻完原页发现，它打的其实是笔反常识的账。`,
      close: '选择题留给你：多装一个统一控制台，还是死守一个顺手老工具？评论区见。',
      title: `别急着装！拆穿 ${sn} 真本事还是虚火`,
    };
  }
  if (bid === 'geek_benchmarker') {
    if (platform === 'bilibili') return {
      hook: `不聊情绪，直接看 ${sn} 的底子。${starHook}它没再套一层聊天壳，而是动了底层调度和入口。按原理、场景、短板三段拆。`,
      close: '结论很直白：天天跨端协作的值得进测试清单；偶尔问两句的，现在别折腾。下期拆谁，留言点名。',
      title: `【极速拆解】${sn} 到底动了哪一层？原理、场景与短板`,
    };
    if (platform === 'xiaohongshu') return {
      hook: `${sn} 到底是不是刚需？把英文介绍翻成大白话，30 秒帮你做完决定。`,
      close: '先存着，周末腾十分钟按三步跑一轮，顺手再搬主力。',
      title: `30秒看懂${sn}值不值`.slice(0, 20),
    };
    return {
      hook: `拿掉虚词，${sn} 就干了一件事。${u.interesting_core}`,
      close: '一句话：它省的是来回切换的摩擦，不是替你变聪明。你需要这个统一入口吗？',
      title: `100秒拆透 ${sn}：它到底省了哪一步？`,
    };
  }
  if (bid === 'noir_storyteller') {
    if (platform === 'bilibili') return {
      hook: `有没有发现一个怪现象？模型越来越强，不少人却开始怀念桌面只有一个窗口的日子。${sn} 就是卡在这个节点冒出来的。`,
      close: '单个工具也许只是过渡，但它戳破的焦虑是真的：没人想继续给 AI 当传话筒。明年你的桌面还会留几个入口？',
      title: `AI 越强人越累？从 ${sn} 看入口洗牌`,
    };
    if (platform === 'xiaohongshu') return {
      hook: '明明装了好几个提效软件，光找刚才那段对话在哪，就已经烦了一半。',
      close: '不是我们懒，是入口太碎了。你手机和电脑上各留了几个 AI？',
      title: `工具越多越累？聊聊${sn}`.slice(0, 20),
    };
    return {
      hook: `算过没，今天为了问 AI 一句话，你一共切了几个窗口？${sn} 突然被盯上，答案就藏在这个小动作里。`,
      close: '如果明年只留一个 AI 入口，你最先关掉现在桌面上哪一个？',
      title: '问 AI 一句话，你今天切了几个窗口？',
    };
  }
  if (platform === 'bilibili') return {
    hook: `像聊熟了的同事一样，我不画大饼。看 ${sn} 之前先问一句：它能不能让你每天少折腾十分钟？`,
    close: '工具是拿来省心的，不是给自己加作业的。你留用超过三个月的效率神器是什么，评论区互相安利。',
    title: `说句实在话：${sn} 适合谁，又劝退谁？`,
  };
  if (platform === 'xiaohongshu') return {
    hook: `不想折腾一堆复杂设置的话，看 ${sn} 前先听这三个实在话，一眼判断适不适合你。`,
    close: '先存着不亏，周末试跑十分钟，顺手留，不顺手直接删。你平时最顺手哪款？',
    title: `${sn}谁该用？3个实在话`.slice(0, 20),
  };
  return {
    hook: `听句实在话，刷到 ${sn} 先别急着装。原页我帮你过完了，就三件事。`,
    close: '省下来的时间才是自己的。你现在最顺手的是哪个工具？评论区聊聊。',
    title: `听句实在话：${sn} 值不值得花十分钟？`,
  };
}

function buildKeywords(subject, fallbackA, fallbackB) {
  const kws = [];
  const s = String(subject || '').trim();
  if (s && s.length <= 8) kws.push(s);
  if (fallbackA && !kws.includes(fallbackA)) kws.push(fallbackA);
  if (fallbackB && kws.length < 2 && !kws.includes(fallbackB)) kws.push(fallbackB);
  return kws.slice(0, 2);
}

export function buildBranchVariant({
  topicTitle,
  domain,
  background,
  sources = [],
  verifiedFacts = [],
  platform,
  branchId,
  understanding = null,
  webContext = null,
}) {
  const br = STYLE_BRANCHES[branchId] || STYLE_BRANCHES.sharp_mythbuster;
  const bid = br.branch_id;
  const u = understanding || analyzeTopicUnderstanding(topicTitle, domain, background, sources, verifiedFacts, webContext);
  const e = u.entities || extractEntities(topicTitle, background, domain, sources, verifiedFacts, webContext);
  const sn = u.subject || e.subject;
  const srcDisp = e.src_display;
  const tailor = tailorCopy(platform, bid, sn, u);
  const osNote = e.os_summary ? `目前公开写明覆盖 ${e.os_summary}` : `按 ${srcDisp} 的公开说明`;
  const statBullet = u.stats_tag ? smartShort(u.stats_tag, 16) : `来源：${smartShort(srcDisp, 12)}`;

  const mk = (sid, idx, beat, role, visual_type, camera_layout, on_screen_title, on_screen_bullets, narration, sfx_cue, kwA, kwB) => {
    const clean = enforceHumanCopy(sanitizeMetaNarration(narration), { isHook: idx === 0 });
    const cleanTitle = smartShort(on_screen_title, 14);
    const cleanBullets = (on_screen_bullets || [])
      .map((b) => sanitizeBullet(b, '', 16))
      .filter(Boolean)
      .slice(0, 2);
    return {
      scene_id: sid,
      index: idx,
      beat,
      role,
      visual_type,
      camera_layout,
      on_screen_title: cleanTitle,
      on_screen_bullets: cleanBullets,
      highlight_keywords: buildKeywords(sn, kwA, kwB),
      source_url: e.src_url || '',
      narration: clean,
      sfx_cue,
      duration_hint: Number(Math.max(4, clean.length / 4.4 + 0.6).toFixed(1)),
      speech_rate: br.base_speech_rate,
      speech_pitch: br.base_pitch,
      style_branch_id: bid,
    };
  };

  let scenes;
  if (bid === 'sharp_mythbuster') {
    scenes = [
      mk('a_1', 0, '反差定调', '抓矛盾', 'hook_impact', 'full_host_hook', `先别跟风装 ${sn}`, [statBullet, '反常识拆穿虚火'], tailor.hook, 'impact', '反常识', '虚火'),
      mk('a_2', 1, '原页证据', '亮真凭据', 'source_evidence', 'split_evidence', `${sn} 到底干了啥`, [u.real_problem_solved, statBullet], `翻完 ${srcDisp} 的原页，${sn} 确实没瞎吹。${osNote}。核心就一件事：${u.real_problem_solved}`, 'whoosh', '原页', '核心'),
      mk('a_3', 2, '痛点解剖', '直戳场景', 'data_compare', 'pip_visual', '真正让人烦的是什么', ['不是模型笨', '是切换太碎'], `它被热议，是因为戳中了那个烦人动作。${u.concrete_case} 拿新工具管旧工具，听着讽刺，但大家确实被折腾够了。`, 'pop', '切换', '折腾'),
      mk('a_4', 3, '转折冷水', '讲清代价', 'pitfall_card', 'closeup_turn', '等等，先打两个问号', ['短期热点≠长期稳', '主力环境别硬上'], `不过别急着喊真香。${u.skeptical_angle} 稳定干活，永远排在尝鲜前面。`, 'alert', '问号', '稳定'),
      mk('a_5', 4, '态度收束', '留选择题', 'summary_cta', 'host_cta', '你怎么选？评论区见', ['统一控制台', '单工具深用'], tailor.close, 'chime', '选择题', '评论区'),
    ];
  } else if (bid === 'geek_benchmarker') {
    scenes = [
      mk('b_1', 0, '结论前置', '直给架构', 'hook_impact', 'full_host_hook', `拆透 ${sn} 底层`, [statBullet, '原理 · 场景 · 边界'], tailor.hook, 'impact', '底层', '调度'),
      mk('b_2', 1, '概念翻译', '讲成人话', 'source_evidence', 'split_evidence', '翻成普通人听懂的话', [u.real_problem_solved, statBullet], `跳过英文黑话。${osNote}。它把藏在命令行背后的管理动作，包装成了直接能点开的界面。`, 'whoosh', '命令行', '界面'),
      mk('b_3', 2, '实测场景', '算省几步', 'workflow_demo', 'pip_visual', '放进日常能省哪一步', ['单机轻用无感', '多端重度刚需'], `放到真实一天里：${u.concrete_case} 你只开一个窗口感受不强；任务一多、设备一杂，统一入口才真香。`, 'pop', '多端', '入口'),
      mk('b_4', 3, '边界验证', '坦白短板', 'pitfall_card', 'closeup_turn', '已知短板与测试法', ['先查协议与更新', '临时目录试小活'], `再摊开短板。${u.skeptical_angle} 建议先翻更新记录和协议，开个备用环境跑小任务，稳了再迁。`, 'alert', '短板', '备用'),
      mk('b_5', 4, '明确落点', '分人群判断', 'summary_cta', 'host_cta', '谁跟进，谁观望', ['重度玩家进清单', '轻度用户先观望'], tailor.close, 'chime', '跟进', '观望'),
    ];
  } else if (bid === 'noir_storyteller') {
    scenes = [
      mk('c_1', 0, '画面切片', '日常起笔', 'hook_impact', 'full_host_hook', '今天切了几个窗口', ['模型越强', '注意力越碎'], tailor.hook, 'impact', '窗口', '小动作'),
      mk('c_2', 1, '矛盾放大', '点破疲惫', 'quote_reveal', 'split_evidence', '效率高了，心更散了', ['工具互相不认', '人成了传话筒'], `这挺反直觉。${u.why_care} 你以为自己在指挥 AI，其实是在给几个互不认识的工具来回传话。`, 'whoosh', '传话筒', '反直觉'),
      mk('c_3', 2, '拐点揭示', '行业转向', 'data_compare', 'pip_visual', `${sn} 踩中的拐点`, [statBullet, '重心转向入口体验'], `所以 ${sn} 被记住毫不奇怪。${u.interesting_core} 竞争的重心，正从谁更聪明，转向谁更顺手。`, 'pop', '拐点', '顺手'),
      mk('c_4', 3, '冷静留白', '先锋代价', 'pitfall_card', 'closeup_turn', '先别急着下定论', ['先跑者未必终局', '但痛点不会消失'], `等等，先冷静两秒。${u.skeptical_angle} 每一轮洗牌里，最先冒头的未必走到最后，但问题不会消失。`, 'alert', '冷静', '洗牌'),
      mk('c_5', 4, '余味发问', '留给思考', 'summary_cta', 'host_cta', '只留一个入口选谁', ['工具会更迭', '注意力有限'], tailor.close, 'chime', '入口', '关掉'),
    ];
  } else {
    scenes = [
      mk('d_1', 0, '老友开场', '替你省时', 'hook_impact', 'full_host_hook', `先听这三句实在话`, [statBullet, '看完决定装不装'], tailor.hook, 'pop', '实在话', '三件事'),
      mk('d_2', 1, '人话翻译', '说清用处', 'source_evidence', 'split_evidence', '它到底能帮你啥', [u.real_problem_solved, statBullet], `我替你把 ${srcDisp} 看完了。${osNote}，说白了就是：${u.real_problem_solved} 换设备不用再翻半天记录。`, 'whoosh', '说白了', '换设备'),
      mk('d_3', 2, '三步试法', '零成本照做', 'workflow_demo', 'pip_visual', '真想试按这 3 步', ['先查系统与更新', '小任务跑十分钟'], '真想试也不用熬夜折腾。第一步看支不支持你的设备，第二步拿小任务试十分钟，第三步觉得真省事再留下。', 'pop', '十分钟', '三步'),
      mk('d_4', 3, '坦诚劝退', '这两类别动', 'pitfall_card', 'closeup_turn', '这些人可以先省了', ['低频使用没必要', '老办法一样够稳'], `有句实话提前说。${u.skeptical_angle} 平时也就偶尔问两句的话，把手头顺手的用好就挺值。`, 'alert', '劝退', '够稳'),
      mk('d_5', 4, '轻松收尾', '交换心得', 'summary_cta', 'host_cta', '你最顺手的是哪个', ['省心比追新重要', '评论区聊聊'], tailor.close, 'chime', '省心', '顺手'),
    ];
  }

  const fullScript = scenes.map((s) => s.narration).join('\n');
  const arch = CREATOR_ARCHETYPES.find((a) => a.default_branch_id === bid) || CREATOR_ARCHETYPES[0];

  return {
    branch_id: bid,
    branch_code: br.code,
    branch_name: br.name,
    branch_subtitle: br.subtitle,
    archetype_id: arch.id,
    archetype_label: arch.short_label,
    accent: br.accent,
    accent_secondary: br.accent_secondary,
    inspired_by: arch.name,
    title: tailor.title,
    publish_caption: `${scenes[0].narration}\n${BRAND_PERSONA_DNA.name} · ${arch.short_label}｜参考页面：${srcDisp}`,
    hashtags: [String(domain || '科技AI').replace('/', ''), br.name, '锋线实验室', '工具观察'],
    cover_headline: smartShort(bid === 'sharp_mythbuster' ? `${sn}值不值` : bid === 'geek_benchmarker' ? `拆透${sn}` : bid === 'noir_storyteller' ? '越强越累' : `聊聊${sn}`, 10),
    cover_subheadline: smartShort(`${arch.short_label} · ${u.cognitive_conflict}`, 16),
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
      style_name: `${arch.short_label} · ${br.name}`,
      style_branch_id: bid,
      style_branch_code: br.code,
      style_branch_name: br.name,
      style_branch_subtitle: br.subtitle,
      archetype_id: arch.id,
      visual_mode: arch.recommended_visual_mode,
      avatar_preset: arch.recommended_avatar_preset,
      inspired_by: arch.name,
      target_duration_sec: Math.round(scenes.reduce((a, s) => a + s.duration_hint, 0)),
      shot_pacing_sec: br.shot_pacing_sec,
      default_voice: br.voice_id,
      default_speech_rate: br.base_speech_rate,
      bgm_style: br.bgm_style,
      visual_theme: { accent: br.accent, accent_secondary: br.accent_secondary },
      decision_reason: arch.craft_note,
    },
    audio_full_path: '',
    audio_15s_path: '',
    audio_duration_sec: null,
    audio_15s_duration_sec: null,
    audio_quality_report: null,
    audio_cache_key: '',
    preview_mp4_path: '',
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

