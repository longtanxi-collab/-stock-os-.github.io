"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AuthRequired, UpgradeRequired } from "@/components/auth-required";
import {
  getCurrentUser,
  getPlanConfig,
  getRemainingUsage,
  getUsageOverview,
} from "@/lib/accountStorage";
import {
  calculateDashboardStats,
  getDashboardStats,
  type ContentTypeRiskStat,
  type DashboardStats,
  type PlatformRiskStat,
  type TopRiskCategoryStat,
} from "@/lib/dashboardStats";
import { downloadDashboardReportHtml } from "@/lib/dashboardReportExport";
import {
  reportReviewStatusLabels,
  riskLevelLabels,
} from "@/lib/riskLabels";
import type { SaaSUser } from "@/types/account";
import type { ReportReviewStatus, RiskLevel } from "@/types/risk";

const complianceText =
  "本工具仅用于内容发布前风险自查和表达优化，不构成法律意见，不代表平台最终审核结果，不保证内容一定通过平台审核。";

const levelClassName: Record<RiskLevel, string> = {
  low: "bg-teal",
  medium: "bg-amber-500",
  high: "bg-coral",
};

const levelTextClassName: Record<RiskLevel, string> = {
  low: "text-teal",
  medium: "text-amber-700",
  high: "text-coral",
};

function percentage(value: number, total: number) {
  if (total <= 0) return 0;

  return Math.round((value / total) * 100);
}

function formatCurrency(value: number) {
  return `¥${value.toLocaleString("zh-CN")}`;
}

function StatCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <article className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-stone-500">{label}</p>
      <p className="mt-3 text-2xl font-semibold text-ink">{value}</p>
      <p className="mt-2 text-sm leading-6 text-stone-600">{description}</p>
    </article>
  );
}

function ProgressBar({
  value,
  className = "bg-teal",
}: {
  value: number;
  className?: string;
}) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-mist">
      <div
        className={`h-full rounded-full ${className}`}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-line bg-white p-8 text-center shadow-sm">
      <p className="text-lg font-semibold text-ink">暂无统计数据</p>
      <p className="mx-auto mt-3 max-w-2xl leading-7 text-stone-600">
        请先在「开始检测」或「批量检测」中生成并保存报告，仪表盘会基于本地历史记录生成统计。
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/check"
          className="inline-flex items-center justify-center rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
        >
          去开始检测
        </Link>
        <Link
          href="/batch"
          className="inline-flex items-center justify-center rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
        >
          去批量检测
        </Link>
      </div>
    </div>
  );
}

function RiskLevelDistribution({ stats }: { stats: DashboardStats }) {
  const items = [
    { level: "high", count: stats.highRiskCount },
    { level: "medium", count: stats.mediumRiskCount },
    { level: "low", count: stats.lowRiskCount },
  ] as const;

  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">风险等级分布</h2>
      <div className="mt-5 grid gap-4">
        {items.map((item) => {
          const ratio = percentage(item.count, stats.totalReports);

          return (
            <div key={item.level}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <p className={`font-semibold ${levelTextClassName[item.level]}`}>
                  {riskLevelLabels[item.level]}
                </p>
                <p className="text-stone-600">
                  {item.count}条，占比{ratio}%
                </p>
              </div>
              <ProgressBar
                value={ratio}
                className={levelClassName[item.level]}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}

function RiskCategoryRanking({
  categories,
}: {
  categories: TopRiskCategoryStat[];
}) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">风险类型排行</h2>
      {categories.length > 0 ? (
        <div className="mt-5 grid gap-4">
          {categories.map((item) => (
            <div key={item.category}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <p className="font-semibold text-ink">{item.label}</p>
                <p className="text-stone-600">
                  {item.count}次，占比{item.percentage}%
                </p>
              </div>
              <ProgressBar value={item.percentage} className="bg-teal" />
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-md bg-mist p-4 text-sm leading-7 text-stone-600">
          暂无风险类型数据。
        </p>
      )}
    </section>
  );
}

function platformTip(stat: PlatformRiskStat) {
  if (stat.highRiskCount > 0) return "该平台存在较多需复核内容";
  if (stat.issueCount > 0) return "建议发布前持续自查";

  return "暂未发现明显集中风险";
}

function PlatformStatsTable({ stats }: { stats: PlatformRiskStat[] }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">平台风险统计</h2>
      <div className="mt-5 overflow-x-auto rounded-md border border-line">
        <table className="min-w-full divide-y divide-line text-left text-sm">
          <thead className="bg-mist text-ink">
            <tr>
              <th className="px-3 py-2 font-semibold">平台</th>
              <th className="px-3 py-2 font-semibold">报告数</th>
              <th className="px-3 py-2 font-semibold">风险问题数</th>
              <th className="px-3 py-2 font-semibold">高风险内容数</th>
              <th className="px-3 py-2 font-semibold">平均分</th>
              <th className="px-3 py-2 font-semibold">主要提示</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white text-stone-600">
            {stats.map((item) => (
              <tr key={item.platform}>
                <td className="px-3 py-3 font-semibold text-ink">
                  {item.label}
                </td>
                <td className="px-3 py-3">{item.reportCount}</td>
                <td className="px-3 py-3">{item.issueCount}</td>
                <td className="px-3 py-3">{item.highRiskCount}</td>
                <td className="px-3 py-3">{item.averageScore}</td>
                <td className="min-w-44 px-3 py-3">{platformTip(item)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function contentTypeAdvice(stat: ContentTypeRiskStat) {
  const medicalCount = stat.categoryCounts.medical_health ?? 0;
  const diversionCount =
    (stat.categoryCounts.contact_diversion ?? 0) +
    (stat.categoryCounts.platform_sensitive ?? 0);
  const financialCount = stat.categoryCounts.financial_investment ?? 0;

  if (stat.contentType === "product-detail" && medicalCount > 0) {
    return "建议重点检查功效承诺";
  }

  if (
    (stat.contentType === "short-video-script" ||
      stat.contentType === "livestream-script") &&
    diversionCount > 0
  ) {
    return "建议重点检查站外引导表达";
  }

  if (financialCount > 0) {
    return "建议重点检查收益承诺";
  }

  return "建议人工复核平台规则";
}

function ContentTypeStatsTable({ stats }: { stats: ContentTypeRiskStat[] }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">内容类型风险统计</h2>
      <div className="mt-5 overflow-x-auto rounded-md border border-line">
        <table className="min-w-full divide-y divide-line text-left text-sm">
          <thead className="bg-mist text-ink">
            <tr>
              <th className="px-3 py-2 font-semibold">内容类型</th>
              <th className="px-3 py-2 font-semibold">报告数</th>
              <th className="px-3 py-2 font-semibold">风险问题数</th>
              <th className="px-3 py-2 font-semibold">高风险内容数</th>
              <th className="px-3 py-2 font-semibold">平均分</th>
              <th className="px-3 py-2 font-semibold">建议</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white text-stone-600">
            {stats.map((item) => (
              <tr key={item.contentType}>
                <td className="px-3 py-3 font-semibold text-ink">
                  {item.label}
                </td>
                <td className="px-3 py-3">{item.reportCount}</td>
                <td className="px-3 py-3">{item.issueCount}</td>
                <td className="px-3 py-3">{item.highRiskCount}</td>
                <td className="px-3 py-3">{item.averageScore}</td>
                <td className="min-w-44 px-3 py-3">
                  {contentTypeAdvice(item)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Last7DaysTrend({ stats }: { stats: DashboardStats }) {
  const maxReportCount = Math.max(
    1,
    ...stats.last7DaysStats.map((item) => item.reportCount),
  );

  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">最近7天检测趋势</h2>
      <div className="mt-5 grid gap-3">
        {stats.last7DaysStats.map((item) => {
          const barWidth = Math.round((item.reportCount / maxReportCount) * 100);

          return (
            <div
              key={item.date}
              className="grid gap-3 rounded-md border border-line bg-mist p-3 sm:grid-cols-[120px_1fr_170px] sm:items-center"
            >
              <p className="text-sm font-semibold text-ink">{item.date}</p>
              <ProgressBar value={barWidth} className="bg-teal" />
              <p className="text-sm text-stone-600">
                检测 {item.reportCount} 条 · 风险 {item.issueCount} 个
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ReviewStatusStats({ stats }: { stats: DashboardStats }) {
  const items = Object.entries(stats.reviewStatusStats) as [
    ReportReviewStatus,
    number,
  ][];

  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">审核状态统计</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        {items.map(([status, count]) => (
          <div key={status} className="rounded-md border border-line bg-mist p-4">
            <p className="text-sm font-semibold text-stone-500">
              {reportReviewStatusLabels[status]}
            </p>
            <p className="mt-2 text-2xl font-semibold text-ink">{count}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 rounded-md bg-amber-50 p-4 text-sm leading-7 text-stone-700">
        审核状态仅用于团队流程管理，不代表平台审核结果。
      </p>
    </section>
  );
}

function ValueMetrics({ stats }: { stats: DashboardStats }) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">价值估算</h2>
      <p className="mt-2 text-sm leading-7 text-stone-600">
        以下为基于本地记录的粗略估算，仅用于评估工具使用价值，不代表真实成本节省。
      </p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <StatCard
          label="估算节省初筛时间"
          value={`${stats.valueMetrics.estimatedReviewMinutesSaved} 分钟`}
          description="按每条报告 3 分钟初筛、每个风险问题 1 分钟定位估算。"
        />
        <StatCard
          label="估算节省人工成本"
          value={formatCurrency(stats.valueMetrics.estimatedManualReviewCostSaved)}
          description="按人工审核时间 30 元/小时进行粗略估算。"
        />
        <StatCard
          label="已定位风险表达"
          value={`${stats.valueMetrics.estimatedRiskItemsPrevented} 个`}
          description="等于本地历史报告中的风险问题总数。"
        />
      </div>
    </section>
  );
}

export function DashboardPanel() {
  const [user, setUser] = useState<SaaSUser | null>(null);
  const [stats, setStats] = useState<DashboardStats>(() =>
    calculateDashboardStats([]),
  );
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setUser(getCurrentUser());
    setStats(getDashboardStats());
  }, []);
  const planConfig = user ? getPlanConfig(user.plan) : null;
  const usageOverview = user ? getUsageOverview(user) : null;
  const remainingSingle = user ? getRemainingUsage("single", user) : 0;
  const totalReports = Math.max(stats.totalReports, 1);
  const highRiskRatio = Math.round((stats.highRiskCount / totalReports) * 100);
  const mediumRiskRatio = Math.round(
    (stats.mediumRiskCount / totalReports) * 100,
  );
  const lowRiskRatio = Math.round((stats.lowRiskCount / totalReports) * 100);

  const overviewCards = useMemo(
    () => [
      {
        label: "总检测内容",
        value: `${stats.totalReports} 条`,
        description: "已保存到本地历史记录的检测报告数量。",
      },
      {
        label: "总风险问题",
        value: `${stats.totalIssues} 个`,
        description: "本地规则在历史报告中定位到的风险问题数量。",
      },
      {
        label: "高风险内容",
        value: `${stats.highRiskCount} 条`,
        description: "整体风险等级为高风险的内容数量。",
      },
      {
        label: "平均风险分",
        value: `${stats.averageScore} 分`,
        description: "基于历史检测报告风险分的平均值。",
      },
      {
        label: "已修改内容",
        value: `${stats.fixedCount} 条`,
        description: "审核状态标记为已修改的报告数量。",
      },
      {
        label: "估算节省时间",
        value: `${stats.valueMetrics.estimatedReviewMinutesSaved} 分钟`,
        description: "按初筛和风险定位时间进行粗略估算。",
      },
    ],
    [stats],
  );

  const operatingCards = useMemo(
    () => [
      {
        label: "今日检测次数",
        value: `${usageOverview?.todayTotal ?? 0} 次`,
        description: "包含单条检测和批量检测触发次数。",
      },
      {
        label: "累计检测次数",
        value: `${usageOverview?.total ?? 0} 次`,
        description: "基于本机浏览器记录的累计使用次数。",
      },
      {
        label: "高风险内容占比",
        value: `${highRiskRatio}%`,
        description: "按当前历史报告数量估算。",
      },
      {
        label: "中风险内容占比",
        value: `${mediumRiskRatio}%`,
        description: "按当前历史报告数量估算。",
      },
      {
        label: "低风险内容占比",
        value: `${lowRiskRatio}%`,
        description: "按当前历史报告数量估算。",
      },
      {
        label: "当前用户套餐",
        value: planConfig?.label ?? "未登录",
        description: "套餐状态仅保存在本机浏览器。",
      },
      {
        label: "剩余单条检测次数",
        value: `${remainingSingle} 次`,
        description: "每日次数会按本地日期自动重置。",
      },
    ],
    [
      highRiskRatio,
      lowRiskRatio,
      mediumRiskRatio,
      planConfig?.label,
      remainingSingle,
      usageOverview?.todayTotal,
      usageOverview?.total,
    ],
  );

  function handleExport() {
    if (stats.totalReports === 0) {
      setNotice("暂无可导出的统计数据。");
      return;
    }

    downloadDashboardReportHtml(stats);
    setNotice("统计 HTML 报告已生成下载。");
  }

  if (!user) {
    return <AuthRequired feature="风控仪表盘" />;
  }

  if (!planConfig?.canAccessDashboard) {
    return (
      <UpgradeRequired
        title="当前套餐暂不可访问仪表盘"
        description="风控仪表盘属于 Pro 及以上套餐能力。你可以前往定价页模拟升级套餐后再查看。"
      />
    );
  }

  if (stats.totalReports === 0) {
    return (
      <div className="mt-8">
        <section className="mb-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {operatingCards.map((item) => (
              <StatCard
                key={item.label}
                label={item.label}
                value={item.value}
                description={item.description}
              />
            ))}
          </div>
        </section>
        <EmptyState />
        <div className="mt-6 rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
          <p className="font-semibold text-ink">免责声明</p>
          <p className="mt-2">{complianceText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-7 text-stone-600">
          当前统计基于本机浏览器 localStorage 中的历史检测记录，不上传服务器。
        </p>
        <button
          type="button"
          onClick={handleExport}
          className="rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
        >
          导出统计报告
        </button>
      </div>

      {notice ? (
        <p className="rounded-md bg-mist px-3 py-2 text-sm text-stone-600">
          {notice}
        </p>
      ) : null}

      <section>
        <h2 className="mb-4 text-lg font-semibold text-ink">SaaS 运营指标</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {operatingCards.map((item) => (
            <StatCard
              key={item.label}
              label={item.label}
              value={item.value}
              description={item.description}
            />
          ))}
        </div>
      </section>

      <section>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {overviewCards.map((item) => (
            <StatCard
              key={item.label}
              label={item.label}
              value={item.value}
              description={item.description}
            />
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <RiskLevelDistribution stats={stats} />
        <RiskCategoryRanking categories={stats.topRiskCategories} />
      </div>

      <PlatformStatsTable stats={stats.platformStats} />
      <ContentTypeStatsTable stats={stats.contentTypeStats} />
      <Last7DaysTrend stats={stats} />
      <ReviewStatusStats stats={stats} />
      <ValueMetrics stats={stats} />

      <section className="rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        <p className="font-semibold text-ink">免责声明</p>
        <p className="mt-2">{complianceText}</p>
      </section>
    </div>
  );
}
