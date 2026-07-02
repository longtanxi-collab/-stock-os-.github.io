export const appName = "Content Risk Guard";
export const appNameCn = "内容发布前风控助手";

export const disclaimer =
  "本工具仅用于内容发布前风险自查、表达优化和流程辅助，不构成法律意见，不代表平台最终审核结果，用户应结合平台规则和实际情况自行判断。";

export const navItems = [
  { label: "首页", href: "/" },
  { label: "开始检测", href: "/check" },
  { label: "批量检测", href: "/batch" },
  { label: "仪表盘", href: "/dashboard" },
  { label: "定价", href: "/pricing" },
  { label: "申请内测", href: "/waitlist" },
] as const;

export const moreNavItems = [
  { label: "规则库", href: "/rules" },
  { label: "历史记录", href: "/history" },
  { label: "商业验证看板", href: "/lead-analytics" },
  { label: "线索记录", href: "/leads" },
  { label: "上线清单", href: "/launch-checklist" },
  { label: "关于", href: "/about" },
] as const;

export const valueProps = [
  {
    title: "平台风险自查",
    description:
      "围绕平台表达规范、敏感表达和发布前常见风险点，帮助创作者先做一轮基础排查。",
  },
  {
    title: "修改建议生成",
    description:
      "将高风险、易误解或过度承诺的表述转化为更稳妥的修改方向，便于人工复核。",
  },
  {
    title: "合规报告导出",
    description:
      "沉淀发布前自查记录，后续可扩展为团队复核、报告导出和流程管理。",
  },
  {
    title: "批量内容审核",
    description:
      "一次性检测多条文案、脚本或商品描述，适合内容团队和电商运营做发布前自查。",
  },
  {
    title: "风险数据仪表盘",
    description:
      "自动汇总历史检测记录，展示高频风险、平台风险分布和内容团队审核状态。",
  },
] as const;

export const workflowSteps = [
  "粘贴内容",
  "选择平台和内容类型",
  "生成风险报告",
  "根据建议修改后发布",
] as const;

export const platforms = [
  "小红书",
  "抖音",
  "视频号",
  "淘宝/天猫",
  "Amazon Listing",
  "通用平台",
] as const;

export const contentTypes = [
  "种草笔记",
  "短视频脚本",
  "商品详情页",
  "广告文案",
  "直播话术",
  "公众号文章",
] as const;

export const riskRules = [
  {
    title: "夸大承诺风险",
    description:
      "对效果、收益、结果或体验作出过强确定性表达时，可能触发平台风险提示，建议人工复核。",
    examples: ["保证有效", "立刻见效", "百分百解决", "永久不反弹"],
    suggestion:
      "改为基于场景、条件和体验的谨慎描述，避免对结果作绝对承诺。",
  },
  {
    title: "医疗健康功效风险",
    description:
      "涉及疾病、治疗、康复、药效或身体指标改善时，平台通常会进行更严格识别，建议人工复核。",
    examples: ["治愈", "降血糖", "消炎止痛", "替代药物"],
    suggestion:
      "优先改为普通体验、成分说明或使用感受描述，并避免暗示医疗功效。",
  },
  {
    title: "金融投资承诺风险",
    description:
      "涉及收益、回报、投资结果或资金安全承诺时，可能触发风险提示，建议人工复核。",
    examples: ["稳赚不赔", "保本高收益", "月入翻倍", "无风险投资"],
    suggestion:
      "保留事实信息和风险提示，避免承诺收益或弱化不确定性。",
  },
  {
    title: "低俗擦边风险",
    description:
      "带有低俗暗示、过度挑逗或引导不适联想的表达，可能影响平台推荐与审核，建议人工复核。",
    examples: ["成人暗示", "擦边福利", "撩人必备", "让人上头"],
    suggestion:
      "回到产品、内容或服务本身的价值描述，减少刺激性和暗示性措辞。",
  },
  {
    title: "侵权/搬运风险",
    description:
      "引用他人作品、品牌素材、影视片段或未授权内容时，可能产生版权与平台处置风险，建议人工复核。",
    examples: ["搬运爆款", "同款剪辑", "未经授权素材", "原视频二创"],
    suggestion:
      "标注来源、确认授权范围，或替换为自有素材与原创表达。",
  },
  {
    title: "AI生成内容标识风险",
    description:
      "内容明显由 AI 生成、合成或改写但缺少必要说明时，可能触发平台标识要求，建议人工复核。",
    examples: ["AI换脸", "AI生成真人", "合成声音", "虚拟人物口播"],
    suggestion:
      "根据平台要求补充清晰标识，并避免让用户误认为是真实人物或真实事件。",
  },
  {
    title: "绝对化用语风险",
    description:
      "包含极限化、唯一化或排名式表达时，可能被平台识别为高风险营销用语，建议人工复核。",
    examples: ["全网第一", "最高级", "唯一选择", "顶级效果"],
    suggestion:
      "改为可验证、可比较或限定场景的表达，减少无依据的绝对判断。",
  },
  {
    title: "平台敏感表达风险",
    description:
      "不同平台对引流、交易、站外跳转和特殊行业词汇的识别标准不同，建议人工复核。",
    examples: ["私信领", "加微信", "站外交易", "规避审核"],
    suggestion:
      "遵循目标平台规则，减少绕开平台流程或诱导站外操作的表达。",
  },
] as const;

export const pricingPlans = [
  {
    name: "Free",
    price: "¥0",
    summary: "适合个人试用",
    features: ["单条内容检测", "本地规则检测", "基础风险报告", "历史记录少量保存"],
    ctaLabel: "免费体验",
    ctaHref: "/check",
  },
  {
    name: "Starter",
    price: "¥29/月",
    summary: "适合个人创作者",
    features: ["单条检测", "批量检测", "优化稿生成", "历史记录", "HTML 报告导出"],
    ctaLabel: "申请内测",
    ctaHref: "/waitlist",
  },
  {
    name: "Pro",
    price: "¥99/月",
    summary: "适合电商运营 / 短视频运营",
    features: [
      "批量检测",
      "风险仪表盘",
      "平台差异化规则",
      "审核状态管理",
      "导出统计报告",
    ],
    ctaLabel: "申请内测",
    ctaHref: "/waitlist",
  },
  {
    name: "Team",
    price: "联系我们",
    summary: "适合团队 / 企业市场部 / MCN",
    features: ["多人审核流程", "团队内容库", "审核记录归档", "规则库定制", "后续可接入 API"],
    ctaLabel: "预约沟通",
    ctaHref: "/waitlist",
  },
] as const;

export const aboutSections = [
  {
    title: "这个工具解决什么问题",
    points: [
      "帮助内容团队在发布前发现夸大表达、敏感表达和平台规则相关风险。",
      "将发布前自查流程结构化，减少依赖个人经验的遗漏。",
      "为后续接入 AI 检测、团队审核和报告归档预留产品骨架。",
    ],
  },
  {
    title: "适合哪些人",
    points: [
      "自媒体创作者、短视频运营和直播团队。",
      "电商卖家、商品详情页编辑和广告投放人员。",
      "企业市场部、品牌内容团队和内容审核协作人员。",
    ],
  },
  {
    title: "不适合哪些用途",
    points: [
      "不适合作为法律意见、合规结论或平台审核结果预测。",
      "不适合替代人工复核、专业顾问或平台官方规则解读。",
      "不适合处理需要真实身份、支付、合同或外部平台授权的业务流程。",
    ],
  },
] as const;
