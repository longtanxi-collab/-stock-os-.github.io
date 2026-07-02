import type { RiskCategory, RiskLevel } from "@/types/risk";
import { riskCategoryLabels } from "@/lib/riskLabels";

export type LocalRiskRule = {
  category: Exclude<RiskCategory, "data_missing">;
  keywords: readonly string[];
  defaultLevel: RiskLevel;
  description: string;
  suggestion: string;
  detectionMethod: string;
};

export const riskRules: readonly LocalRiskRule[] = [
  {
    category: "exaggerated_claim",
    keywords: [
      "100%有效",
      "绝对有效",
      "永久解决",
      "一次见效",
      "立刻见效",
      "保证成功",
      "包过",
      "必过",
      "不反弹",
      "无副作用",
    ],
    defaultLevel: "high",
    description:
      "对效果、结果或通过率作出过强承诺时，可能触发内容平台风险提示，建议人工复核。",
    suggestion:
      "建议改成更克制、可验证、非绝对化表达，避免对结果作确定承诺。",
    detectionMethod: "本地关键词匹配；同一分类最多展示前 5 个命中词。",
  },
  {
    category: "medical_health",
    keywords: [
      "治愈",
      "根治",
      "疗效",
      "药效",
      "治疗疾病",
      "降血糖",
      "降血压",
      "抗癌",
      "消炎",
      "排毒",
      "修复细胞",
    ],
    defaultLevel: "high",
    description:
      "涉及治疗、疾病、药效或身体指标改善时，平台通常会更谨慎识别，建议人工复核。",
    suggestion:
      "建议删除治疗、治愈、功效承诺类表达，改成体验描述或使用场景。",
    detectionMethod: "本地关键词匹配；命中医疗健康相关表达后提示复核。",
  },
  {
    category: "financial_investment",
    keywords: [
      "稳赚",
      "保本",
      "无风险",
      "翻倍",
      "暴富",
      "必涨",
      "跟着买",
      "带单",
      "荐股",
      "收益保证",
    ],
    defaultLevel: "high",
    description:
      "涉及收益、回报、投资结果或资金安全承诺时，可能触发平台风险提示，建议人工复核。",
    suggestion:
      "建议删除收益承诺、带单、荐股、保证收益类表达，并保留必要风险提示。",
    detectionMethod: "本地关键词匹配；命中投资承诺相关表达后提示复核。",
  },
  {
    category: "vulgar_sensitive",
    keywords: ["性感诱惑", "暴露", "私密服务", "成人暗示", "擦边", "约会暗示"],
    defaultLevel: "medium",
    description:
      "带有低俗暗示、挑逗或引导不适联想的表达，可能影响平台推荐与审核，建议人工复核。",
    suggestion:
      "建议回到产品、内容或服务本身的价值描述，减少刺激性和暗示性措辞。",
    detectionMethod: "本地关键词匹配；命中低俗擦边相关表达后提示复核。",
  },
  {
    category: "infringement_copy",
    keywords: [
      "全网搬运",
      "直接复制",
      "原图搬运",
      "未授权转载",
      "明星同款",
      "大牌平替",
      "官方授权",
      "独家授权",
    ],
    defaultLevel: "medium",
    description:
      "涉及搬运、转载、品牌或授权声明时，不一定违规，但需要确认素材来源与授权范围，建议人工复核。",
    suggestion: "建议补充授权来源或改为原创描述，避免使用无法核验的授权表述。",
    detectionMethod:
      "本地关键词匹配；授权类表述按中风险提示，提醒人工核验。",
  },
  {
    category: "ai_labeling",
    keywords: ["AI辅助生成", "AI生成", "由AI辅助创作"],
    defaultLevel: "medium",
    description:
      "当文章、广告文案、商品详情页或短视频脚本缺少 AI 生成内容说明时，可能需要根据平台规则补充标识。",
    suggestion:
      "建议根据平台要求补充“本文/本内容由 AI 辅助生成”等清晰说明。",
    detectionMethod:
      "本地条件判断；指定内容类型中未出现 AI 辅助生成说明时提示复核。",
  },
  {
    category: "absolute_terms",
    keywords: [
      "最好",
      "第一",
      "顶级",
      "极致",
      "全网最",
      "史上最",
      "国家级",
      "唯一",
      "首选",
      "绝无仅有",
    ],
    defaultLevel: "medium",
    description:
      "极限化、唯一化或排名式表达可能被平台识别为高风险营销用语，建议人工复核。",
    suggestion:
      "建议改为可验证、可比较或限定场景的表达，减少无依据的绝对判断。",
    detectionMethod: "本地关键词匹配；命中绝对化表达后提示复核。",
  },
  {
    category: "platform_sensitive",
    keywords: [
      "私信我",
      "加微信",
      "VX",
      "V信",
      "引流",
      "站外交易",
      "绕过平台",
      "私下付款",
    ],
    defaultLevel: "medium",
    description:
      "不同平台对引流、交易、站外跳转和特殊表达的识别标准不同，建议人工复核。",
    suggestion:
      "建议遵守目标平台沟通规则，避免直接引导站外交易或绕开平台流程。",
    detectionMethod: "本地关键词匹配；命中平台敏感表达后提示复核。",
  },
  {
    category: "contact_diversion",
    keywords: ["微信号", "电话联系", "私聊下单", "加群领取", "站外购买", "私域成交"],
    defaultLevel: "medium",
    description:
      "直接引导联系方式、私聊下单或站外购买时，可能触发平台导流相关风险提示，建议人工复核。",
    suggestion:
      "建议避免直接引导站外交易，遵守平台沟通规则与交易流程。",
    detectionMethod: "本地关键词匹配；命中联系方式或导流表达后提示复核。",
  },
];

export const ruleCards = riskRules.map((rule) => ({
  ...rule,
  title: riskCategoryLabels[rule.category],
}));
