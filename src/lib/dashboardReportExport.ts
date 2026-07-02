import { reportReviewStatusLabels, riskLevelLabels } from "@/lib/riskLabels";
import type { DashboardStats } from "@/lib/dashboardStats";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function overviewRows(stats: DashboardStats) {
  const items = [
    ["总检测内容", `${stats.totalReports} 条`],
    ["总风险问题", `${stats.totalIssues} 个`],
    ["高风险内容", `${stats.highRiskCount} 条`],
    ["平均风险分", `${stats.averageScore} 分`],
    ["已修改内容", `${stats.fixedCount} 条`],
    ["估算节省时间", `${stats.valueMetrics.estimatedReviewMinutesSaved} 分钟`],
  ];

  return items
    .map(
      ([label, value]) =>
        `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`,
    )
    .join("");
}

function riskLevelRows(stats: DashboardStats) {
  const total = Math.max(stats.totalReports, 1);
  const rows = [
    ["high", stats.highRiskCount],
    ["medium", stats.mediumRiskCount],
    ["low", stats.lowRiskCount],
  ] as const;

  return rows
    .map(([level, count]) => {
      const percent = Math.round((count / total) * 100);

      return `<tr><td>${escapeHtml(
        riskLevelLabels[level],
      )}</td><td>${count} 条</td><td>${percent}%</td></tr>`;
    })
    .join("");
}

function topCategoryRows(stats: DashboardStats) {
  if (stats.topRiskCategories.length === 0) {
    return `<tr><td colspan="3">暂无风险类型数据。</td></tr>`;
  }

  return stats.topRiskCategories
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.label)}</td><td>${item.count} 次</td><td>${item.percentage}%</td></tr>`,
    )
    .join("");
}

function platformRows(stats: DashboardStats) {
  if (stats.platformStats.length === 0) {
    return `<tr><td colspan="5">暂无平台统计数据。</td></tr>`;
  }

  return stats.platformStats
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.label)}</td>
        <td>${item.reportCount}</td>
        <td>${item.issueCount}</td>
        <td>${item.highRiskCount}</td>
        <td>${item.averageScore}</td>
      </tr>`,
    )
    .join("");
}

function contentTypeRows(stats: DashboardStats) {
  if (stats.contentTypeStats.length === 0) {
    return `<tr><td colspan="5">暂无内容类型统计数据。</td></tr>`;
  }

  return stats.contentTypeStats
    .map(
      (item) => `<tr>
        <td>${escapeHtml(item.label)}</td>
        <td>${item.reportCount}</td>
        <td>${item.issueCount}</td>
        <td>${item.highRiskCount}</td>
        <td>${item.averageScore}</td>
      </tr>`,
    )
    .join("");
}

function trendRows(stats: DashboardStats) {
  return stats.last7DaysStats
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.date)}</td><td>${item.reportCount}</td><td>${item.issueCount}</td></tr>`,
    )
    .join("");
}

function reviewStatusRows(stats: DashboardStats) {
  return Object.entries(stats.reviewStatusStats)
    .map(
      ([status, count]) =>
        `<tr><td>${escapeHtml(
          reportReviewStatusLabels[status as keyof typeof reportReviewStatusLabels],
        )}</td><td>${count}</td></tr>`,
    )
    .join("");
}

export function buildDashboardReportHtml(stats: DashboardStats) {
  const generatedAt = new Date().toLocaleString("zh-CN");

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Content Risk Guard 统计报告</title>
    <style>
      body {
        margin: 0;
        background: #f5f7f4;
        color: #16201f;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        line-height: 1.7;
      }
      main {
        max-width: 980px;
        margin: 0 auto;
        padding: 32px 20px;
      }
      section {
        margin-top: 18px;
        border: 1px solid #dce4df;
        border-radius: 8px;
        background: #ffffff;
        padding: 20px;
      }
      h1, h2, p {
        margin-top: 0;
      }
      h1 {
        font-size: 28px;
      }
      h2 {
        font-size: 18px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th, td {
        border: 1px solid #dce4df;
        padding: 10px;
        text-align: left;
        vertical-align: top;
      }
      th {
        background: #f5f7f4;
      }
      .meta {
        color: #57534e;
      }
      .note {
        color: #57534e;
        font-size: 14px;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Content Risk Guard 统计报告</h1>
      <p class="meta">导出时间：${escapeHtml(generatedAt)}</p>
      <section>
        <h2>总览指标</h2>
        <table><tbody>${overviewRows(stats)}</tbody></table>
      </section>
      <section>
        <h2>风险等级分布</h2>
        <table>
          <thead><tr><th>风险等级</th><th>数量</th><th>占比</th></tr></thead>
          <tbody>${riskLevelRows(stats)}</tbody>
        </table>
      </section>
      <section>
        <h2>风险类型排行</h2>
        <table>
          <thead><tr><th>风险类型</th><th>出现次数</th><th>占比</th></tr></thead>
          <tbody>${topCategoryRows(stats)}</tbody>
        </table>
      </section>
      <section>
        <h2>平台风险统计</h2>
        <table>
          <thead><tr><th>平台</th><th>报告数</th><th>风险问题数</th><th>高风险内容数</th><th>平均分</th></tr></thead>
          <tbody>${platformRows(stats)}</tbody>
        </table>
      </section>
      <section>
        <h2>内容类型统计</h2>
        <table>
          <thead><tr><th>内容类型</th><th>报告数</th><th>风险问题数</th><th>高风险内容数</th><th>平均分</th></tr></thead>
          <tbody>${contentTypeRows(stats)}</tbody>
        </table>
      </section>
      <section>
        <h2>最近7天趋势</h2>
        <table>
          <thead><tr><th>日期</th><th>检测数量</th><th>风险问题数量</th></tr></thead>
          <tbody>${trendRows(stats)}</tbody>
        </table>
      </section>
      <section>
        <h2>审核状态统计</h2>
        <table>
          <thead><tr><th>审核状态</th><th>数量</th></tr></thead>
          <tbody>${reviewStatusRows(stats)}</tbody>
        </table>
        <p class="note">审核状态仅用于团队流程管理，不代表平台审核结果。</p>
      </section>
      <section>
        <h2>价值估算</h2>
        <p>估算节省初筛时间：${stats.valueMetrics.estimatedReviewMinutesSaved} 分钟</p>
        <p>估算节省人工成本：¥${stats.valueMetrics.estimatedManualReviewCostSaved}</p>
        <p>已定位风险表达：${stats.valueMetrics.estimatedRiskItemsPrevented} 个</p>
        <p class="note">以下为基于本地记录的粗略估算，仅用于评估工具使用价值，不代表真实成本节省。</p>
      </section>
      <section>
        <h2>免责声明</h2>
        <p>本工具仅用于内容发布前风险自查、修改辅助和流程管理，不构成法律意见，不保证平台审核结果。用户应结合平台规则和人工判断独立决策。</p>
      </section>
    </main>
  </body>
</html>`;
}

export function downloadDashboardReportHtml(stats: DashboardStats) {
  const html = buildDashboardReportHtml(stats);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `content-risk-dashboard-report-${date}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}
