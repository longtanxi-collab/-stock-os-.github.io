import { riskRules } from "@/lib/riskRules";
import { riskCategoryLabels } from "@/lib/riskLabels";
import { generateSafeRewrite } from "@/lib/rewriteEngine";
import { getPlatformRiskRules } from "@/lib/platformRules";
import { createReviewItems } from "@/lib/reviewWorkflow";
import type {
  AnalyzeContentInput,
  ContentType,
  RiskCategory,
  RiskIssue,
  RiskLevel,
  RiskReport,
} from "@/types/risk";

export const reportDisclaimer =
  "本报告仅用于内容发布前风险自查和修改辅助，不构成法律意见，不保证平台审核结果。请结合平台最新规则和人工判断独立决策。";

const checklist = [
  "是否存在绝对化用语",
  "是否存在功效承诺",
  "是否存在收益承诺",
  "是否存在站外导流",
  "是否涉及未授权素材或品牌",
  "是否需要补充 AI 生成内容标识",
  "是否需要人工复核平台规则",
] as const;

const aiLabelContentTypes = new Set<ContentType>([
  "article",
  "ad-copy",
  "product-detail",
  "short-video-script",
]);

const aiLabelMarkers = ["AI辅助生成", "AI生成", "由AI辅助创作"];

function createReportId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `report-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createIssueId(category: RiskCategory, index: number) {
  return `${category}-${Date.now()}-${index}`;
}

function uniqueMatches(source: string, keywords: readonly string[]) {
  const normalizedSource = source.toLocaleLowerCase();
  const matches: string[] = [];

  for (const keyword of keywords) {
    const normalizedKeyword = keyword.toLocaleLowerCase();

    if (
      normalizedKeyword &&
      normalizedSource.includes(normalizedKeyword) &&
      !matches.includes(keyword)
    ) {
      matches.push(keyword);
    }
  }

  return matches.slice(0, 5);
}

function calculateScore(issues: readonly RiskIssue[]) {
  const deduction = issues.reduce((total, issue) => {
    if (issue.level === "high") return total + 20;
    if (issue.level === "medium") return total + 10;
    return total + 5;
  }, 0);

  return Math.max(0, 100 - deduction);
}

function getOverallRiskLevel(score: number): RiskLevel {
  if (score >= 80) return "low";
  if (score >= 50) return "medium";
  return "high";
}

function buildRewriteSuggestions(issues: readonly RiskIssue[]) {
  const categories = new Set(issues.map((issue) => issue.category));
  const suggestions: string[] = [];

  if (categories.has("exaggerated_claim")) {
    suggestions.push("夸大承诺风险：建议改成更克制、可验证、非绝对化表达。");
  }

  if (categories.has("medical_health")) {
    suggestions.push(
      "医疗健康风险：建议删除治疗、治愈、功效承诺类表达，改成体验描述或使用场景。",
    );
  }

  if (categories.has("financial_investment")) {
    suggestions.push(
      "金融投资风险：建议删除收益承诺、带单、荐股、保证收益类表达。",
    );
  }

  if (categories.has("infringement_copy")) {
    suggestions.push("侵权/搬运风险：建议补充授权来源或改为原创描述。");
  }

  if (categories.has("ai_labeling")) {
    suggestions.push(
      "AI 标识风险：建议根据平台要求补充“本文/本内容由 AI 辅助生成”之类说明。",
    );
  }

  if (
    categories.has("platform_sensitive") ||
    categories.has("contact_diversion")
  ) {
    suggestions.push(
      "导流风险：建议避免直接引导站外交易，遵守平台沟通规则。",
    );
  }

  if (suggestions.length === 0) {
    suggestions.push("暂未命中本地规则风险，仍建议结合平台规则进行人工复核。");
  }

  return suggestions;
}

export function analyzeContent(input: AnalyzeContentInput): RiskReport {
  const title = input.title.trim();
  const content = input.content.trim();
  const mergedContent = `${title}\n${content}`.trim();
  const issues: RiskIssue[] = [];

  if (!mergedContent) {
    issues.push({
      id: createIssueId("data_missing", 0),
      category: "data_missing",
      title: riskCategoryLabels.data_missing,
      level: "high",
      matchedText: "标题和正文为空",
      description: "未检测到可分析的标题或正文内容，无法生成有效的发布前自查结果。",
      suggestion: "请先输入标题、正文、脚本、商品描述或广告文案后再生成报告。",
    });
  } else {
    if (!content) {
      issues.push({
        id: createIssueId("data_missing", 0),
        category: "data_missing",
        title: riskCategoryLabels.data_missing,
        level: "high",
        matchedText: "正文为空",
        description:
          "未检测到正文、脚本或商品描述内容，报告只能基于标题进行有限自查。",
        suggestion:
          "建议补充正文、脚本、商品描述或广告文案后再进行完整检测。",
      });
    }

    riskRules.forEach((rule, ruleIndex) => {
      if (rule.category === "ai_labeling") {
        const needsAiLabel = aiLabelContentTypes.has(input.contentType);
        const hasAiLabel = aiLabelMarkers.some((marker) =>
          mergedContent.toLocaleLowerCase().includes(marker.toLocaleLowerCase()),
        );

        if (needsAiLabel && !hasAiLabel) {
          issues.push({
            id: createIssueId(rule.category, ruleIndex),
            category: rule.category,
            title: riskCategoryLabels[rule.category],
            level: rule.defaultLevel,
            matchedText: "未发现 AI 生成内容标识",
            description: rule.description,
            suggestion: rule.suggestion,
          });
        }

        return;
      }

      const matches = uniqueMatches(mergedContent, rule.keywords);

      if (matches.length > 0) {
        issues.push({
          id: createIssueId(rule.category, ruleIndex),
          category: rule.category,
          title: riskCategoryLabels[rule.category],
          level: rule.defaultLevel,
          matchedText: matches.join("、"),
          description: rule.description,
          suggestion: rule.suggestion,
        });
      }
    });

    getPlatformRiskRules(input.platform, input.contentType).forEach(
      (rule, ruleIndex) => {
        const matches = uniqueMatches(mergedContent, rule.keywords);

        if (matches.length > 0) {
          issues.push({
            id: createIssueId(rule.category, riskRules.length + ruleIndex),
            category: rule.category,
            title: rule.title,
            level: rule.level,
            matchedText: matches.join("、"),
            description: rule.description,
            suggestion: rule.suggestion,
          });
        }
      },
    );
  }

  const score = calculateScore(issues);
  const safeRewrite = generateSafeRewrite({
    title,
    content,
    issues,
    platform: input.platform,
    contentType: input.contentType,
  });

  return {
    id: createReportId(),
    createdAt: new Date().toISOString(),
    title: title || "未命名内容",
    platform: input.platform,
    contentType: input.contentType,
    originalContent: content,
    overallRiskLevel: getOverallRiskLevel(score),
    score,
    issues,
    rewriteSuggestions: buildRewriteSuggestions(issues),
    checklist: [...checklist],
    disclaimer: reportDisclaimer,
    reviewStatus: "pending",
    rewrittenTitle: safeRewrite.rewrittenTitle,
    rewrittenContent: safeRewrite.rewrittenContent,
    rewriteNotes: safeRewrite.rewriteNotes,
    changedItems: safeRewrite.changedItems,
    reviewItems: createReviewItems({
      id: "",
      createdAt: "",
      title: title || "未命名内容",
      platform: input.platform,
      contentType: input.contentType,
      originalContent: content,
      overallRiskLevel: getOverallRiskLevel(score),
      score,
      issues,
      rewriteSuggestions: [],
      checklist: [],
      disclaimer: reportDisclaimer,
      changedItems: safeRewrite.changedItems,
    }),
  };
}
