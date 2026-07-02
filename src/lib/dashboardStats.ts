import { getReports } from "@/lib/reportStorage";
import {
  contentTypeLabels,
  platformLabels,
  reportReviewStatusLabels,
} from "@/lib/riskLabels";
import type {
  ContentType,
  Platform,
  ReportReviewStatus,
  RiskCategory,
  RiskReport,
} from "@/types/risk";

export type TopRiskCategoryStat = {
  category: RiskCategory;
  label: string;
  count: number;
  percentage: number;
};

export type PlatformRiskStat = {
  platform: Platform;
  label: string;
  reportCount: number;
  issueCount: number;
  highRiskCount: number;
  averageScore: number;
};

export type ContentTypeRiskStat = {
  contentType: ContentType;
  label: string;
  reportCount: number;
  issueCount: number;
  highRiskCount: number;
  averageScore: number;
  categoryCounts: Partial<Record<RiskCategory, number>>;
};

export type Last7DaysStat = {
  date: string;
  reportCount: number;
  issueCount: number;
};

export type ReviewStatusStats = Record<ReportReviewStatus, number>;

export type ValueMetrics = {
  estimatedReviewMinutesSaved: number;
  estimatedManualReviewCostSaved: number;
  estimatedRiskItemsPrevented: number;
};

export type DashboardStats = {
  totalReports: number;
  totalIssues: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  averageScore: number;
  fixedCount: number;
  pendingCount: number;
  topRiskCategories: TopRiskCategoryStat[];
  platformStats: PlatformRiskStat[];
  contentTypeStats: ContentTypeRiskStat[];
  last7DaysStats: Last7DaysStat[];
  reviewStatusStats: ReviewStatusStats;
  valueMetrics: ValueMetrics;
};

export const dashboardRiskCategoryLabels: Record<RiskCategory, string> = {
  exaggerated_claim: "夸大承诺",
  medical_health: "医疗健康功效",
  financial_investment: "金融投资承诺",
  vulgar_sensitive: "低俗擦边",
  infringement_copy: "侵权/搬运",
  ai_labeling: "AI生成内容标识",
  absolute_terms: "绝对化用语",
  platform_sensitive: "平台敏感表达",
  contact_diversion: "联系方式/导流",
  data_missing: "内容缺失",
};

function percentage(value: number, total: number) {
  if (total <= 0) return 0;

  return Math.round((value / total) * 100);
}

function averageScore(reports: readonly RiskReport[]) {
  if (reports.length === 0) return 0;

  const totalScore = reports.reduce((sum, report) => sum + report.score, 0);
  return Math.round(totalScore / reports.length);
}

function normalizeReviewStatus(report: RiskReport): ReportReviewStatus {
  return report.reviewStatus ?? "pending";
}

function formatDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getLast7DateKeys() {
  const today = new Date();
  const keys: string[] = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - offset);
    keys.push(formatDateKey(date));
  }

  return keys;
}

function buildCategoryCounts(reports: readonly RiskReport[]) {
  const counts = new Map<RiskCategory, number>();

  reports.forEach((report) => {
    report.issues.forEach((issue) => {
      counts.set(issue.category, (counts.get(issue.category) ?? 0) + 1);
    });
  });

  return counts;
}

function buildTopRiskCategories(
  reports: readonly RiskReport[],
  totalIssues: number,
): TopRiskCategoryStat[] {
  const categoryCounts = buildCategoryCounts(reports);

  return Array.from(categoryCounts.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, 8)
    .map(([category, count]) => ({
      category,
      label: dashboardRiskCategoryLabels[category],
      count,
      percentage: percentage(count, totalIssues),
    }));
}

function buildPlatformStats(reports: readonly RiskReport[]) {
  const groups = new Map<Platform, RiskReport[]>();

  reports.forEach((report) => {
    groups.set(report.platform, [...(groups.get(report.platform) ?? []), report]);
  });

  return Array.from(groups.entries())
    .map(([platform, platformReports]) => ({
      platform,
      label: platformLabels[platform],
      reportCount: platformReports.length,
      issueCount: platformReports.reduce(
        (sum, report) => sum + report.issues.length,
        0,
      ),
      highRiskCount: platformReports.filter(
        (report) => report.overallRiskLevel === "high",
      ).length,
      averageScore: averageScore(platformReports),
    }))
    .sort((left, right) => {
      if (right.issueCount !== left.issueCount) {
        return right.issueCount - left.issueCount;
      }

      return right.highRiskCount - left.highRiskCount;
    });
}

function buildContentTypeStats(reports: readonly RiskReport[]) {
  const groups = new Map<ContentType, RiskReport[]>();

  reports.forEach((report) => {
    groups.set(report.contentType, [
      ...(groups.get(report.contentType) ?? []),
      report,
    ]);
  });

  return Array.from(groups.entries())
    .map(([contentType, contentReports]) => {
      const categoryCounts = Object.fromEntries(
        buildCategoryCounts(contentReports),
      ) as Partial<Record<RiskCategory, number>>;

      return {
        contentType,
        label: contentTypeLabels[contentType],
        reportCount: contentReports.length,
        issueCount: contentReports.reduce(
          (sum, report) => sum + report.issues.length,
          0,
        ),
        highRiskCount: contentReports.filter(
          (report) => report.overallRiskLevel === "high",
        ).length,
        averageScore: averageScore(contentReports),
        categoryCounts,
      };
    })
    .sort((left, right) => {
      if (right.issueCount !== left.issueCount) {
        return right.issueCount - left.issueCount;
      }

      return right.highRiskCount - left.highRiskCount;
    });
}

function buildLast7DaysStats(reports: readonly RiskReport[]) {
  const keys = getLast7DateKeys();
  const counts = new Map<string, Last7DaysStat>();

  keys.forEach((date) => {
    counts.set(date, { date, reportCount: 0, issueCount: 0 });
  });

  reports.forEach((report) => {
    const createdAt = new Date(report.createdAt);
    if (Number.isNaN(createdAt.getTime())) return;

    const key = formatDateKey(createdAt);
    const current = counts.get(key);
    if (!current) return;

    counts.set(key, {
      date: key,
      reportCount: current.reportCount + 1,
      issueCount: current.issueCount + report.issues.length,
    });
  });

  return keys.map((date) => counts.get(date) ?? { date, reportCount: 0, issueCount: 0 });
}

function buildReviewStatusStats(
  reports: readonly RiskReport[],
): ReviewStatusStats {
  const stats = {
    pending: 0,
    reviewing: 0,
    fixed: 0,
    ignored: 0,
  } satisfies ReviewStatusStats;

  reports.forEach((report) => {
    stats[normalizeReviewStatus(report)] += 1;
  });

  return stats;
}

function buildValueMetrics(totalReports: number, totalIssues: number) {
  const estimatedReviewMinutesSaved = totalReports * 3 + totalIssues;
  const estimatedManualReviewCostSaved = Math.round(
    (estimatedReviewMinutesSaved / 60) * 30,
  );

  return {
    estimatedReviewMinutesSaved,
    estimatedManualReviewCostSaved,
    estimatedRiskItemsPrevented: totalIssues,
  };
}

export function calculateDashboardStats(reports: RiskReport[]): DashboardStats {
  const totalReports = reports.length;
  const totalIssues = reports.reduce(
    (sum, report) => sum + report.issues.length,
    0,
  );
  const reviewStatusStats = buildReviewStatusStats(reports);

  return {
    totalReports,
    totalIssues,
    highRiskCount: reports.filter(
      (report) => report.overallRiskLevel === "high",
    ).length,
    mediumRiskCount: reports.filter(
      (report) => report.overallRiskLevel === "medium",
    ).length,
    lowRiskCount: reports.filter((report) => report.overallRiskLevel === "low")
      .length,
    averageScore: averageScore(reports),
    fixedCount: reviewStatusStats.fixed,
    pendingCount: reviewStatusStats.pending,
    topRiskCategories: buildTopRiskCategories(reports, totalIssues),
    platformStats: buildPlatformStats(reports),
    contentTypeStats: buildContentTypeStats(reports),
    last7DaysStats: buildLast7DaysStats(reports),
    reviewStatusStats,
    valueMetrics: buildValueMetrics(totalReports, totalIssues),
  };
}

export function getDashboardStats() {
  return calculateDashboardStats(getReports());
}

export { reportReviewStatusLabels };
