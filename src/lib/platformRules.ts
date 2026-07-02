import type {
  ContentType,
  Platform,
  RiskCategory,
  RiskLevel,
} from "@/types/risk";

export type PlatformRiskRule = {
  platform: Platform;
  title: string;
  focus: string;
  keywords: readonly string[];
  category: Exclude<RiskCategory, "data_missing" | "ai_labeling">;
  level: RiskLevel;
  contentTypes?: readonly ContentType[];
  description: string;
  suggestion: string;
};

export const platformRiskRules: readonly PlatformRiskRule[] = [
  {
    platform: "xiaohongshu",
    title: "小红书导流表达提示",
    focus: "私信、加微信、站外领取资料等导流表达",
    keywords: ["私信我", "加微信", "VX", "领取资料"],
    category: "contact_diversion",
    level: "high",
    description:
      "小红书内容中出现导流表达时，可能需要调整表达并建议人工复核。",
    suggestion:
      "建议改为平台内合规沟通表达，避免直接引导站外联系或领取。",
  },
  {
    platform: "xiaohongshu",
    title: "小红书营销表达提示",
    focus: "强营销、冲动式种草和绝对化推荐表达",
    keywords: ["全网最", "亲测有效", "姐妹们冲"],
    category: "absolute_terms",
    level: "medium",
    description:
      "小红书种草内容中的强营销表达可能需要更克制地描述，建议人工复核。",
    suggestion:
      "建议改为体验、场景和条件描述，减少绝对化或强刺激表达。",
  },
  {
    platform: "douyin",
    title: "抖音交易导流提示",
    focus: "站外交易、私下付款、加群领取等表达",
    keywords: ["站外交易", "私下付款", "加群领取"],
    category: "platform_sensitive",
    level: "high",
    description:
      "抖音内容中出现站外交易或私下付款表达时，可能需要调整表达并建议人工复核。",
    suggestion:
      "建议遵守平台交易和沟通流程，避免引导用户绕开平台。",
  },
  {
    platform: "douyin",
    title: "抖音直播话术承诺提示",
    focus: "直播话术中的绝对化承诺",
    keywords: ["绝对有效", "保证成功", "100%有效", "必过"],
    category: "exaggerated_claim",
    level: "high",
    contentTypes: ["livestream-script"],
    description:
      "抖音直播话术中出现绝对化承诺时，可能需要调整表达并建议人工复核。",
    suggestion:
      "建议使用更克制、可验证、带条件的说明，避免确定性承诺。",
  },
  {
    platform: "taobao",
    title: "淘宝/天猫商品详情风险提示",
    focus: "功效承诺、授权声明和绝对化商品描述",
    keywords: ["根治", "无副作用", "官方授权", "国家级", "最好"],
    category: "medical_health",
    level: "high",
    description:
      "商品详情页中的功效承诺、授权声明和绝对化表达可能需要调整表达，建议人工复核。",
    suggestion:
      "建议核验授权来源，弱化功效承诺，并改为可验证的商品信息或使用场景。",
  },
  {
    platform: "taobao",
    title: "淘宝/天猫详情页功效承诺提示",
    focus: "商品详情页中的功效承诺",
    keywords: ["治愈", "根治", "疗效", "药效", "无副作用"],
    category: "medical_health",
    level: "high",
    contentTypes: ["product-detail"],
    description:
      "商品详情页中出现功效承诺时，可能需要调整表达并建议人工复核。",
    suggestion:
      "建议改为成分、使用体验或适用场景描述，避免暗示确定功效。",
  },
  {
    platform: "amazon",
    title: "Amazon 英文广告词风险提示",
    focus: "英文绝对化、保证类、功效类和授权类表达",
    keywords: ["best", "guaranteed", "100%", "cure", "official authorized"],
    category: "absolute_terms",
    level: "high",
    description:
      "Amazon Listing 中出现英文绝对化广告词、功效承诺或授权表达时，可能需要调整表达并建议人工复核。",
    suggestion:
      "建议改为可验证、非绝对化的产品描述，并人工核验品牌授权和功效声明。",
  },
];

export const platformRuleCards = [
  {
    platform: "小红书",
    focus: "站外导流、强营销种草、绝对化推荐",
    examples: ["私信我", "加微信", "VX", "领取资料", "全网最", "亲测有效", "姐妹们冲"],
    suggestion:
      "建议改为平台内沟通、真实体验和限定场景描述，并人工复核平台规则。",
  },
  {
    platform: "抖音",
    focus: "站外交易、私下付款、直播话术绝对化承诺",
    examples: ["站外交易", "私下付款", "加群领取", "保证成功", "100%有效"],
    suggestion:
      "建议遵守平台交易和沟通流程，直播话术中减少确定性承诺。",
  },
  {
    platform: "淘宝/天猫",
    focus: "商品详情页功效承诺、授权声明、绝对化商品描述",
    examples: ["根治", "无副作用", "官方授权", "国家级", "最好"],
    suggestion:
      "建议核验授权来源，功效表达改为成分、体验或适用场景说明。",
  },
  {
    platform: "Amazon",
    focus: "英文绝对化广告词、品牌授权、功效承诺",
    examples: ["best", "guaranteed", "100%", "cure", "official authorized"],
    suggestion:
      "建议使用可验证、非绝对化的产品描述，并人工复核授权和声明。",
  },
  {
    platform: "通用平台",
    focus: "使用默认本地规则库进行基础风险提示",
    examples: ["绝对化用语", "功效承诺", "收益承诺", "站外导流"],
    suggestion:
      "建议结合目标平台最新规则和人工判断，对命中表达逐条复核。",
  },
] as const;

export function getPlatformRiskRules(
  platform: Platform,
  contentType: ContentType,
) {
  if (platform === "general") return [];

  return platformRiskRules.filter(
    (rule) =>
      rule.platform === platform &&
      (!rule.contentTypes || rule.contentTypes.includes(contentType)),
  );
}
