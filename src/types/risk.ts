export type Platform =
  | "xiaohongshu"
  | "douyin"
  | "wechat-video"
  | "taobao"
  | "amazon"
  | "general";

export type ContentType =
  | "note"
  | "short-video-script"
  | "product-detail"
  | "ad-copy"
  | "livestream-script"
  | "article";

export type RiskLevel = "low" | "medium" | "high";

export type RiskCategory =
  | "exaggerated_claim"
  | "medical_health"
  | "financial_investment"
  | "vulgar_sensitive"
  | "infringement_copy"
  | "ai_labeling"
  | "absolute_terms"
  | "platform_sensitive"
  | "contact_diversion"
  | "data_missing";

export type RiskIssue = {
  id: string;
  category: RiskCategory;
  title: string;
  level: RiskLevel;
  matchedText: string;
  description: string;
  suggestion: string;
};

export type ReviewStatus = "pending" | "accepted" | "ignored" | "edited";

export type ReportReviewStatus = "pending" | "reviewing" | "fixed" | "ignored";

export type ReviewItem = {
  id: string;
  original: string;
  suggestion: string;
  reason: string;
  status: ReviewStatus;
  editedText?: string;
};

export type RiskReport = {
  id: string;
  createdAt: string;
  title: string;
  platform: Platform;
  contentType: ContentType;
  originalContent: string;
  overallRiskLevel: RiskLevel;
  score: number;
  issues: RiskIssue[];
  rewriteSuggestions: string[];
  checklist: string[];
  disclaimer: string;
  reviewStatus?: ReportReviewStatus;
  rewrittenTitle?: string;
  rewrittenContent?: string;
  rewriteNotes?: string[];
  changedItems?: {
    original: string;
    replacement: string;
    reason: string;
  }[];
  finalTitle?: string;
  finalContent?: string;
  reviewItems?: ReviewItem[];
};

export type AnalyzeContentInput = {
  title: string;
  content: string;
  platform: Platform;
  contentType: ContentType;
};
