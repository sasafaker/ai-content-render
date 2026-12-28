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

export function extractEntities(topicTitle, background, domain, sources = [], verifiedFacts = []) {
  const combined = `${topicTitle || ''} ${background || ''} ${(verifiedFacts || []).map((f) => f.claim || '').join(' ')}`;
  const low = combined.toLowerCase();
  const repoM = String(topicTitle || '').match(/([a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+)/);
  const repoFull = repoM ? repoM[1] : '';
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
  const srcDisplay = cleanSourceDisplay(sources[0]?.name || '');
  const srcUrl = sources[0]?.url || '';
  const factClean = String(verifiedFacts[0]?.claim || background || topicTitle || '').replace(/^GitHub\s*飙升项目\s*/i, '').slice(0, 90);

  const domainHints = {
    '商业/财经': '大家看财报或新闻时习惯先找涨跌结论，却经常漏掉真正影响现金流和预期的细节。',
    '游戏': '玩家最烦的不是难，而是宣传片里看着过瘾，进游戏半小时才发现手感和节奏完全不是一回事。',
    '动漫': '观众追番时，第一集能不能留下，往往取决于一个具体的画面反差而不是宏大设定。',
    '生活': '普通人买工具或学方法，怕的不是花钱，而是折腾一晚上最后还是退回老办法。',
    '美食': '好吃与否藏在火候和配料比例里，不是靠一串夸张形容词堆出来的。',
    '旅行': '真正有用的攻略会提前告诉你哪里排队不值得，而不只是放几张滤镜拉满的风景图。',
  };
  return {
    subject, repo_full: repoFull, os_hits: osHits, os_summary: osHits.join('、'),
    is_github: isGithub, is_agent_gui: isAgentGui, is_paper: isPaper, is_code: isCode,
    src_display: srcDisplay, src_url: srcUrl, fact_clean: factClean,
    domain_hint: domainHints[domain] || '大家每天都在被各种新工具和新消息推着走，真正缺的不是信息，而是帮你挑重点的判断力。',
  };
}

export function analyzeTopicUnderstanding(topicTitle, domain, background, sources = [], verifiedFacts = []) {
  const e = extractEntities(topicTitle, background, domain, sources, verifiedFacts);
  const sn = e.subject;
  if (e.is_agent_gui && e.os_hits.length >= 3) {
    const desktop = e.os_hits.filter((x) => ['macOS', 'Windows', 'Linux'].includes(x));
    const mobile = e.os_hits.filter((x) => ['iPhone', '安卓'].includes(x));
    const span = desktop.length && mobile.length ? `${desktop.join('、')} 到 ${mobile.join(' 和 ')}` : e.os_summary;
    return {
      subject: sn, entities: e,
      interesting_core: `它没有再造一个更会聊天的模型，而是想把分散在 ${span} 上的 AI Agent 调度收进同一个图形客户端（${e.repo_full || sn}）。`,
      why_care: '很多高频使用 AI 的人正在遭遇同一种隐形消耗：电脑开着几个终端和网页，出门又得掏手机换另一个 App，任务一断上下文全丢。',
      real_problem_solved: '把命令行里难管的多端 Agent 调度，变成桌面和手机上都能直接点开查看的统一入口。',
      skeptical_angle: '跨平台桌面加移动端客户端最容易踩的坑是体验割裂、版本跟得太快导致配置常变，而且公开仓库说明目前还没给出长期稳定性验证。',
      cognitive_conflict: '大多数人以为效率瓶颈在模型还不够聪明，但真正拖慢节奏的，往往是我们在工具之间来回切换的动作。',
      concrete_case: '你在 macOS 上跑着一个长任务，临时出门换 iPhone 跟进，以往要记着各个工具的会话在哪；它想解决的就是这种「人走了、任务断了」的尴尬。',
      best_opening_detail: `从「电脑开着工具，出门又掏手机找会话」的切换动作切入，再亮出 ${sn} 覆盖 ${e.os_hits.length} 个系统的具体事实。`,
    };
  }
  if (e.is_code || e.is_github) {
    return {
      subject: sn, entities: e,
      interesting_core: `${sn} 直接把「${e.fact_clean.slice(0, 42)}」放到了开源仓库里，让普通开发者能亲自翻看实现而不是只听宣传。`,
      why_care: '每次新工具刷屏，最怕的是花一小时配环境，装完才发现核心功能跟自己日常干活对不上。',
      real_problem_solved: `围绕「${e.fact_clean.slice(0, 36)}」提供了一条公开可验证的新路径。`,
      skeptical_angle: '开源榜上的热度和日常能稳定用半年不是一回事；依赖环境、更新频率和许可范围都需要提前确认。',
      cognitive_conflict: '热榜上看着热闹的项目很多，但真正能留进主力工作流的，通常不是功能最多的那个，而是最省心、报错最少的那个。',
      concrete_case: '就像把新插件装进日常环境之前，老手总会先开一个临时测试目录跑一次最小任务，而不是直接改掉主力配置。',
      best_opening_detail: `直接点出「大家总怕装完吃灰」这个真实顾虑，再落到 ${sn} 到底能替你少做哪一步。`,
    };
  }
  return {
    subject: sn, entities: e,
    interesting_core: `这件事最值得留意的点在于「${e.fact_clean.slice(0, 48)}」，它踩中了 ${domain} 领域里一个一直存在却常被敷衍的痛点。`,
    why_care: e.domain_hint,
    real_problem_solved: `把「${sn}」背后真正影响普通人的利害和变化摆到台面上，而不是只重复新闻标题。`,
    skeptical_angle: '信息刚冒头时，最容易出现把个别案例放大成普遍结论的情况；公开还没确认的细节，必须先留个问号。',
    cognitive_conflict: '表面上看是又多了一条热门动态，往下翻一层其实是大家对原有做法累积已久的不耐烦。',
    concrete_case: e.domain_hint,
    best_opening_detail: `从人们在 ${domain} 里最常遇到的小麻烦切入，再把 ${sn} 作为证据带出来。`,
  };
}

function tailorCopy(platform, bid, sn, u) {
  if (bid === 'sharp_mythbuster') {
    if (platform === 'bilibili') return {
      hook: `每次热榜冒出新工具，评论区总有两派：一派喊革命，一派嫌折腾。${sn} 上线后我专门翻完原页，先说结论，它确实切中了一个老毛病，但也远没到能替你省掉所有麻烦的程度。`,
      close: '说白了，好东西不是没有缺点的东西，而是缺点你知道、收益也看得见的东西。你在用这类工具时最受不了哪一点？弹幕或者评论区留一句。',
      title: `冷静聊聊 ${sn}：它解决了真痛点，还是又一次热闹？`,
    };
    if (platform === 'xiaohongshu') return {
      hook: `刷到好几条都在夸 ${sn}，我忍不住先泼点温水。它确实有点东西，但未必每个人都该现在就装。`,
      close: '不想花时间试错的话，先照前面两步看一眼就够了。你平时最常用哪个替代品，评论区换换思路。',
      title: `${sn}先别急着跟风装`.slice(0, 20),
    };
    return {
      hook: `又多一个 AI 工具，你真的还装得下吗？${sn} 刚冒头就冲上热榜，我翻完原页发现，它这次打的其实是个反常识的算盘。`,
      close: '问题抛给你：你是宁愿多装一个工具统一管起来，还是干脆只留一个顺手的？评论区直接说选择。',
      title: `又多一个工具？拆开 ${sn} 看看真本事还是虚火`,
    };
  }
  if (bid === 'geek_benchmarker') {
    if (platform === 'bilibili') return {
      hook: `这期不聊情绪，直接看 ${sn} 的底子。它做的不是又套一层聊天壳，而是把底层调度和前端界面绑在了一起，下面按原理、场景和局限三段拆开说。`,
      close: '总体判断很清楚：如果你每天跨设备协作频率高，它值得放进测试环境盯一盯；如果只是偶尔问两个问题，暂时不用动。下期想拆哪个开源项目，留言给我。',
      title: `【锋线拆解】${sn} 到底做了什么？架构定位、真实场景与已知局限`,
    };
    if (platform === 'xiaohongshu') return {
      hook: `很多人问 ${sn} 到底算不算刚需，我直接把官方定位翻译成大白话，看完 30 秒你就能自己判断。`,
      close: '建议先放进收藏夹，等周末有整块时间按那 3 步试跑一轮，顺手再搬家。',
      title: `30秒看懂${sn}值不值`.slice(0, 20),
    };
    return {
      hook: `先把虚词拿掉，${sn} 到底干了哪一件事？一句话概括：${u.interesting_core}`,
      close: '结论就摆在这：它解决的是多端协同的摩擦，不是替你变聪明。你需要这种统一控制台吗？',
      title: `拿掉虚词看 ${sn}：它到底动了哪一层？`,
    };
  }
  if (bid === 'noir_storyteller') {
    if (platform === 'bilibili') return {
      hook: `不知道你有没有留意到一种奇怪的变化。过去两年大家都在追更强的新模型，可到了今天，不少人反而开始怀念桌面上只有一个干净窗口的日子。${sn} 就是在这个节点上冒出来的。`,
      close: '一个工具或许只是过渡，但它暴露的焦虑很真实：我们不想再为 AI 当调度员了。你觉得两年后，桌面上会剩下几个 AI 入口？',
      title: `当 AI 越来越聪明，人为什么反而开始嫌麻烦？从 ${sn} 说起`,
    };
    if (platform === 'xiaohongshu') return {
      hook: '你有没有这种瞬间：明明装了好几个提效工具，每天光是找刚才那个对话在哪，就先烦了一半。',
      close: '有时候不是我们懒，是入口真的太碎了。你现在手机和电脑上各留了几个 AI 应用？',
      title: `工具越多反而越累？聊聊${sn}`.slice(0, 20),
    };
    return {
      hook: `你有没有算过，自己今天为了问 AI 一句话，一共切了几个窗口？${sn} 之所以突然被这么多人盯上，答案就藏在这个小动作里。`,
      close: '如果明年电脑和手机只留一个入口，你最想先关掉现在桌面上哪一个？',
      title: '为了问 AI 一句话，你今天切了几个窗口？',
    };
  }
  if (platform === 'bilibili') return {
    hook: `跟聊熟的朋友一样，我先不给你画大饼。看 ${sn} 之前，我们先回答一个最实在的问题：它能不能帮你每天少折腾十分钟？`,
    close: '好工具是拿来省心的，不是拿来给自己加作业的。你最近有没有挖到真正留用超过三个月的效率工具，评论区互相推荐一下。',
    title: `说句实在话：${sn} 适合哪类人，又劝退哪类人？`,
  };
  if (platform === 'xiaohongshu') return {
    hook: `如果你和我一样不想折腾一堆冷门设置，看 ${sn} 之前先听我划三个重点，适不适合一眼就明白。`,
    close: '这条先存着不亏，周末试跑十分钟，顺手留下，不顺手直接关掉零成本。你现在最顺手的是哪款？',
    title: `${sn}谁该用？3个实在话`.slice(0, 20),
  };
  return {
    hook: `听我一句实在话，刷到 ${sn} 先别急着装。我帮你把原页看了一遍，就三件事，听完再决定。`,
    close: '省下来的时间才是自己的。你平时用得最顺手的那个工具叫什么，评论区聊聊。',
    title: `听句实在话：${sn} 值不值得花你十分钟？`,
  };
}

export function buildBranchVariant({ topicTitle, domain, background, sources = [], verifiedFacts = [], platform, branchId, understanding = null }) {
  const br = STYLE_BRANCHES[branchId] || STYLE_BRANCHES.sharp_mythbuster;
  const bid = br.branch_id;
  const u = understanding || analyzeTopicUnderstanding(topicTitle, domain, background, sources, verifiedFacts);
  const e = u.entities || extractEntities(topicTitle, background, domain, sources, verifiedFacts);
  const sn = u.subject || e.subject;
  const srcDisp = e.src_display;
  const tailor = tailorCopy(platform, bid, sn, u);
  const osNote = e.os_summary ? `官方目前明确写到的支持范围涵盖 ${e.os_summary}` : `据 ${srcDisp} 当前页面公开的说明`;

  const mk = (sid, idx, beat, role, visual_type, on_screen_title, on_screen_bullets, narration, sfx_cue) => {
    const clean = sanitizeMetaNarration(narration);
    return {
      scene_id: sid, index: idx, beat, role, visual_type, on_screen_title, on_screen_bullets,
      narration: clean, sfx_cue, duration_hint: Number(Math.max(4, clean.length / 4.2 + 0.8).toFixed(1)),
      speech_rate: br.base_speech_rate, speech_pitch: br.base_pitch, style_branch_id: bid,
    };
  };

  let scenes;
  if (bid === 'sharp_mythbuster') {
    scenes = [
      mk('a_1', 0, '反差定调', '抓矛盾', 'hook_impact', `又多一个工具？先看 ${sn}`, [br.code + ' · ' + br.name, u.cognitive_conflict.slice(0, 32)], tailor.hook, 'impact'),
      mk('a_2', 1, '原页证据', '看真实定位', 'source_evidence', `${sn} 到底干了什么`, [u.interesting_core.slice(0, 38), `参考页面：${srcDisp}`], `去翻了 ${srcDisp} 的原页说明，${sn} 其实没有瞎吹。${osNote}。它干的事很具体：${u.real_problem_solved}`, 'whoosh'),
      mk('a_3', 2, '痛点解剖', '用场景说话', 'data_compare', '大家真正嫌烦的是这件事', [u.concrete_case.slice(0, 36), '痛点不在模型笨，在切换太碎'], `说到底，它之所以有人讨论，是因为精准戳中了日常里那件烦心事。${u.concrete_case} 拿一个新工具来管原来的工具，听着有点讽刺，但大家确实被多窗口折腾够了。`, 'riser'),
      mk('a_4', 3, '转折泼温水', '讲清楚代价', 'pitfall_card', '先别急着夸，这几点得打问号', [u.skeptical_angle.slice(0, 36), '先试小任务，别碰主力流'], `不过，先别急着喊真香。${u.skeptical_angle} 讲道理，热榜项目更新快是好事，但对你来说，稳定干活永远排在尝鲜前面。`, 'alert'),
      mk('a_5', 4, '态度收束', '留一个选择题', 'summary_cta', '你怎么选？评论区聊一句', ['痛点真实存在', '长期稳定性先留观'], tailor.close, 'chime'),
    ];
  } else if (bid === 'geek_benchmarker') {
    scenes = [
      mk('b_1', 0, '结论前置', '直给核心定位', 'hook_impact', `拆开 ${sn}：它动了哪一层`, [br.code + ' · ' + br.name, u.real_problem_solved.slice(0, 34)], tailor.hook, 'impact'),
      mk('b_2', 1, '概念翻译', '把黑话讲成大白话', 'source_evidence', '翻成普通人能懂的话', [u.interesting_core.slice(0, 38), `依据：${srcDisp}`], `别被英文简介绕晕。${osNote}。说简单点，它把原本藏在命令背后的运行管理，包装成了一个桌面和手机都能直接点开看的界面。`, 'whoosh'),
      mk('b_3', 2, '具体场景', '演示它省掉哪一步', 'workflow_demo', '放到真实一天里怎么用', [u.concrete_case.slice(0, 36), '减少跨端找上下文的断层'], `放到真实工作里看，变化大概长这样：${u.concrete_case} 如果你只有一台电脑、一次只跑一个对话，感受不会太明显；可一旦任务多了、设备多了，统一入口的价值才浮出来。`, 'pop'),
      mk('b_4', 3, '局限与验证', '边界摊开说', 'pitfall_card', '已知短板和 3 步测试法', [u.skeptical_angle.slice(0, 34), '用非主力任务做最小测试'], `再说目前得注意的边界。${u.skeptical_angle} 我的建议很实在：先去仓库翻一下更新记录和协议，找一台备用环境跑一个小任务，确认顺手再谈迁移。`, 'alert'),
      mk('b_5', 4, '判断落点', '给明确结论', 'summary_cta', '谁适合跟进，谁可以先观望', ['高频跨端玩家：值得进测试清单', '轻度偶尔用户：现有工具够用'], tailor.close, 'chime'),
    ];
  } else if (bid === 'noir_storyteller') {
    scenes = [
      mk('c_1', 0, '画面切片', '从日常小动作起笔', 'hook_impact', '你今天切了几个窗口？', [br.code + ' · ' + br.name, u.best_opening_detail.slice(0, 34)], tailor.hook, 'impact'),
      mk('c_2', 1, '矛盾放大', '还原被忽略的疲惫', 'quote_reveal', '效率变高了，心反而更散了', [u.why_care.slice(0, 38), '每个工具都在争你的注意力'], `这其实挺反直觉的。${u.why_care} 你以为自己是在指挥助手，很多时候其实是在给几个互不认识的助手来回传话。`, 'whoosh'),
      mk('c_3', 2, '转折揭示', `${sn} 踩中的拐点`, 'data_compare', `为什么 ${sn} 在此时冒头`, [u.interesting_core.slice(0, 38), '重心正从模型转向入口'], `所以当你看到 ${srcDisp} 上冒出 ${sn} 时，就能理解它为什么会被记住。${u.interesting_core} 行业竞争的重心，正在从谁更聪明，慢慢往谁更顺手偏。`, 'riser'),
      mk('c_4', 3, '冷静留白', '先锋总伴随代价', 'pitfall_card', '等等，先别急着下定论', [u.skeptical_angle.slice(0, 34), '看清方向比抢第一天安装更重要'], `等等，先别急着高兴。${u.skeptical_angle} 每一轮工具洗牌里，最先冲出来的名字未必走到最后，但它指出的那个问题，通常不会再消失了。`, 'alert'),
      mk('c_5', 4, '余味发问', '留给观众思考', 'summary_cta', '如果只留一个入口呢', ['工具在变，人的注意力有限', '留下你的判断'], tailor.close, 'chime'),
    ];
  } else {
    scenes = [
      mk('d_1', 0, '老友开场', '先省你的时间', 'hook_impact', `听句实在话：看懂 ${sn}`, [br.code + ' · ' + br.name, '适不适合你 · 3步怎么试'], tailor.hook, 'pop'),
      mk('d_2', 1, '人话翻译', '先说清它能帮你啥', 'source_evidence', '一分钟听懂它到底有用吗', [u.real_problem_solved.slice(0, 36), `来源：${srcDisp}`], `我把 ${srcDisp} 的原话翻成咱平时聊天的说法。${osNote}，说白了就是：${u.real_problem_solved}你不用每次换个设备就重新找半天记录。`, 'whoosh'),
      mk('d_3', 2, '零成本试法', '3步照做不白折腾', 'workflow_demo', '真想试，按这 3 步走', ['先看支持系统和更新频率', '拿小任务试跑十分钟'], '如果你听着有点心动，也不用一头扎进去折腾一晚上。第一步先确认支持你手上的设备，第二步拿个小任务试跑十分钟，第三步回头看一眼是不是真的少切了几次窗口，顺手再留下来。', 'pop'),
      mk('d_4', 3, '坦诚劝退', '这两类人先别装', 'pitfall_card', '真诚说一句：这些人先别动', ['平时用得不频繁？老办法反而稳', u.skeptical_angle.slice(0, 32)], `另外有句实话也得放前面。${u.skeptical_angle} 所以要是你平时也就偶尔问两句问题，完全没必要跟风折腾，把手头顺手的用好就挺值。`, 'alert'),
      mk('d_5', 4, '轻松收尾', '像朋友交换心得', 'summary_cta', '你现在最顺手的是哪个', ['好工具是拿来省心的', '评论区互通有无'], tailor.close, 'chime'),
    ];
  }

  scenes = scenes.map((sc, idx) => ({
    ...sc,
    narration: enforceHumanCopy(sc.narration, { isHook: idx === 0 }),
  }));
  const fullScript = scenes.map((s) => s.narration).join('\n');
  return {
    branch_id: bid,
    branch_code: br.code,
    branch_name: br.name,
    branch_subtitle: br.subtitle,
    accent: br.accent,
    accent_secondary: br.accent_secondary,
    inspired_by: br.inspired_by,
    title: tailor.title,
    publish_caption: `${scenes[0].narration}\n${BRAND_PERSONA_DNA.name} · ${br.code}「${br.name}」｜参考页面：${srcDisp}`,
    hashtags: [String(domain || '科技AI').replace('/', ''), br.name, '锋线实验室', '工具观察'],
    cover_headline: (bid === 'sharp_mythbuster' ? `${sn}值不值？` : bid === 'geek_benchmarker' ? `拆解${sn}` : bid === 'noir_storyteller' ? '越强越累？' : `聊聊${sn}`).slice(0, 12),
    cover_subheadline: `${br.name} · ${u.cognitive_conflict.slice(0, 16)}`,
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
      inspired_by: br.inspired_by,
      target_duration_sec: Math.round(scenes.reduce((a, s) => a + s.duration_hint, 0)),
      shot_pacing_sec: br.shot_pacing_sec,
      default_voice: br.voice_id,
      default_speech_rate: br.base_speech_rate,
      bgm_style: br.bgm_style,
      visual_theme: { accent: br.accent },
      decision_reason: br.signature_hook,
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
