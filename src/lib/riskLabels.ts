import type {
  ContentType,
  Platform,
  ReportReviewStatus,
  RiskCategory,
  RiskLevel,
} from "@/types/risk";

export const platformLabels: Record<Platform, string> = {
  xiaohongshu: "小红书",
  douyin: "抖音",
  "wechat-video": "视频号",
  taobao: "淘宝/天猫",
  amazon: "Amazon Listing",
  general: "通用平台",
};

export const platformOptions = [
  { value: "xiaohongshu", label: platformLabels.xiaohongshu },
  { value: "douyin", label: platformLabels.douyin },
  { value: "wechat-video", label: platformLabels["wechat-video"] },
  { value: "taobao", label: platformLabels.taobao },
  { value: "amazon", label: platformLabels.amazon },
  { value: "general", label: platformLabels.general },
] as const satisfies readonly { value: Platform; label: string }[];

export const contentTypeLabels: Record<ContentType, string> = {
  note: "种草笔记",
  "short-video-script": "短视频脚本",
  "product-detail": "商品详情页",
  "ad-copy": "广告文案",
  "livestream-script": "直播话术",
  article: "公众号文章",
};

export const contentTypeOptions = [
  { value: "note", label: contentTypeLabels.note },
  {
    value: "short-video-script",
    label: contentTypeLabels["short-video-script"],
  },
  { value: "product-detail", label: contentTypeLabels["product-detail"] },
  { value: "ad-copy", label: contentTypeLabels["ad-copy"] },
  {
    value: "livestream-script",
    label: contentTypeLabels["livestream-script"],
  },
  { value: "article", label: contentTypeLabels.article },
] as const satisfies readonly { value: ContentType; label: string }[];

export const riskLevelLabels: Record<RiskLevel, string> = {
  low: "低风险",
  medium: "中风险",
  high: "高风险",
};

export const riskCategoryLabels: Record<RiskCategory, string> = {
  exaggerated_claim: "夸大承诺风险",
  medical_health: "医疗健康功效风险",
  financial_investment: "金融投资承诺风险",
  vulgar_sensitive: "低俗擦边风险",
  infringement_copy: "侵权/搬运风险",
  ai_labeling: "AI生成内容标识风险",
  absolute_terms: "绝对化用语风险",
  platform_sensitive: "平台敏感表达风险",
  contact_diversion: "联系方式/导流风险",
  data_missing: "内容缺失风险",
};

export const reportReviewStatusLabels: Record<ReportReviewStatus, string> = {
  pending: "待处理",
  reviewing: "复核中",
  fixed: "已修改",
  ignored: "已忽略",
};

export const reportReviewStatusOptions = [
  { value: "pending", label: reportReviewStatusLabels.pending },
  { value: "reviewing", label: reportReviewStatusLabels.reviewing },
  { value: "fixed", label: reportReviewStatusLabels.fixed },
  { value: "ignored", label: reportReviewStatusLabels.ignored },
] as const satisfies readonly { value: ReportReviewStatus; label: string }[];
