import type {
  ContentType,
  Platform,
  RiskCategory,
  RiskIssue,
} from "@/types/risk";

export type SafeRewriteInput = {
  title: string;
  content: string;
  issues: RiskIssue[];
  platform: Platform;
  contentType: ContentType;
};

export type ChangedItem = {
  original: string;
  replacement: string;
  reason: string;
};

export type SafeRewriteResult = {
  rewrittenTitle: string;
  rewrittenContent: string;
  rewriteNotes: string[];
  changedItems: ChangedItem[];
};

type ReplacementRule = {
  category: RiskCategory;
  reason: string;
  replacements: Record<string, string>;
};

const replacementRules: readonly ReplacementRule[] = [
  {
    category: "exaggerated_claim",
    reason: "弱化确定性承诺，改为更克制、可验证的表达。",
    replacements: {
      "100%有效": "可能有一定帮助",
      绝对有效: "可能适合部分人参考",
      永久解决: "帮助改善相关问题",
      一次见效: "需要结合实际情况持续使用",
      立刻见效: "可能需要一定时间观察",
      保证成功: "提供参考方向",
      包过: "提高准备充分度",
      必过: "增加通过准备",
      不反弹: "效果因人而异",
      无副作用: "使用前建议结合自身情况判断",
    },
  },
  {
    category: "medical_health",
    reason: "减少治疗、治愈和功效承诺，改为体验或日常管理表达。",
    replacements: {
      治愈: "改善",
      根治: "缓解",
      疗效: "使用体验",
      药效: "产品体验",
      治疗疾病: "辅助日常管理",
      降血糖: "关注血糖管理",
      降血压: "关注血压管理",
      抗癌: "健康支持",
      消炎: "舒缓不适",
      排毒: "帮助日常代谢",
      修复细胞: "支持肌肤/身体状态维护",
    },
  },
  {
    category: "financial_investment",
    reason: "删除或弱化收益承诺，保留风险不确定性。",
    replacements: {
      稳赚: "需自行判断风险",
      保本: "注意本金风险",
      无风险: "存在不确定性",
      翻倍: "可能出现波动",
      暴富: "提升认知参考",
      必涨: "存在波动可能",
      跟着买: "可作为学习案例",
      带单: "复盘参考",
      荐股: "案例分析",
      收益保证: "风险提示",
    },
  },
  {
    category: "absolute_terms",
    reason: "降低绝对化和排名式表达，改为更稳妥的描述。",
    replacements: {
      最好: "较适合",
      第一: "代表性较强",
      顶级: "高质量",
      极致: "更充分",
      全网最: "相对突出",
      史上最: "比较有代表性",
      国家级: "专业级",
      唯一: "重要",
      首选: "可优先参考",
      绝无仅有: "较少见",
    },
  },
  {
    category: "platform_sensitive",
    reason: "减少站外导流和绕开平台流程的表达。",
    replacements: {
      私信我: "可在平台内咨询",
      加微信: "按平台规则联系",
      VX: "平台内联系",
      V信: "平台内联系",
      引流: "咨询",
      站外交易: "按平台规则交易",
      绕过平台: "遵守平台流程",
      私下付款: "使用平台认可方式",
    },
  },
  {
    category: "contact_diversion",
    reason: "减少联系方式和站外成交引导，改为平台内沟通表达。",
    replacements: {
      微信号: "平台内联系方式",
      电话联系: "平台内咨询",
      私聊下单: "按平台规则下单",
      加群领取: "按平台规则领取",
      站外购买: "按平台规则购买",
      私域成交: "按平台流程沟通",
    },
  },
];

const aiMarkers = ["AI辅助生成", "AI生成", "由AI辅助创作"];

function replaceAllText(value: string, original: string, replacement: string) {
  return value.split(original).join(replacement);
}

function hasAiMarker(value: string) {
  const normalized = value.toLocaleLowerCase();

  return aiMarkers.some((marker) =>
    normalized.includes(marker.toLocaleLowerCase()),
  );
}

function pushUniqueNote(notes: string[], note: string) {
  if (!notes.includes(note)) {
    notes.push(note);
  }
}

function pushUniqueChange(
  changedItems: ChangedItem[],
  item: ChangedItem,
) {
  const exists = changedItems.some(
    (current) =>
      current.original === item.original &&
      current.replacement === item.replacement,
  );

  if (!exists) {
    changedItems.push(item);
  }
}

export function generateSafeRewrite(
  input: SafeRewriteInput,
): SafeRewriteResult {
  let rewrittenTitle = input.title.trim();
  let rewrittenContent = input.content.trim();
  const rewriteNotes: string[] = [];
  const changedItems: ChangedItem[] = [];
  const categories = new Set(input.issues.map((issue) => issue.category));

  if (input.issues.length === 0) {
    rewriteNotes.push(
      "暂未命中明显风险词，但仍建议结合平台规则人工复核。",
    );
  }

  for (const rule of replacementRules) {
    if (!categories.has(rule.category)) continue;

    for (const [original, replacement] of Object.entries(rule.replacements)) {
      const titleHasOriginal = rewrittenTitle.includes(original);
      const contentHasOriginal = rewrittenContent.includes(original);

      if (!titleHasOriginal && !contentHasOriginal) continue;

      rewrittenTitle = replaceAllText(rewrittenTitle, original, replacement);
      rewrittenContent = replaceAllText(
        rewrittenContent,
        original,
        replacement,
      );
      pushUniqueChange(changedItems, {
        original,
        replacement,
        reason: rule.reason,
      });
    }
  }

  if (categories.has("infringement_copy")) {
    pushUniqueNote(
      rewriteNotes,
      "涉及授权、品牌、搬运或转载表达，建议人工核验来源，不建议自动改写为已授权。",
    );
  }

  if (categories.has("vulgar_sensitive")) {
    pushUniqueNote(
      rewriteNotes,
      "涉及低俗擦边或成人暗示表达时，建议人工改为产品、内容或服务本身的价值描述。",
    );
  }

  if (categories.has("ai_labeling")) {
    const combinedRewrite = `${rewrittenTitle}\n${rewrittenContent}`;

    if (!hasAiMarker(combinedRewrite)) {
      const aiNote = "说明：本文内容由 AI 辅助整理，仅供参考。";
      rewrittenContent = rewrittenContent
        ? `${rewrittenContent}\n\n${aiNote}`
        : aiNote;
      pushUniqueChange(changedItems, {
        original: "未发现 AI 生成内容标识",
        replacement: aiNote,
        reason: "根据平台规则可能需要补充 AI 生成内容说明。",
      });
    }
  }

  if (changedItems.length > 0) {
    rewriteNotes.push(
      "优化稿由本地固定规则生成，仅作为发布前修改参考，建议人工逐条确认。",
    );
  }

  if (categories.has("data_missing")) {
    pushUniqueNote(
      rewriteNotes,
      "当前内容为空，无法生成有效优化稿，请先补充标题或正文。",
    );
  }

  return {
    rewrittenTitle,
    rewrittenContent,
    rewriteNotes,
    changedItems,
  };
}
