import {
  contentTypeLabels,
  platformLabels,
  riskLevelLabels,
} from "@/lib/riskLabels";
import type { ContentType, Platform, RiskLevel, RiskReport } from "@/types/risk";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function countByLevel(reports: readonly RiskReport[], level: RiskLevel) {
  return reports.filter((report) => report.overallRiskLevel === level).length;
}

function issueSummary(report: RiskReport) {
  if (report.issues.length === 0) {
    return "<li>暂未命中本地规则风险，仍建议人工复核。</li>";
  }

  return report.issues
    .slice(0, 5)
    .map(
      (issue) =>
        `<li>${escapeHtml(issue.title)}：${escapeHtml(issue.matchedText)}</li>`,
    )
    .join("");
}

function suggestionSummary(report: RiskReport) {
  if (report.rewriteSuggestions.length === 0) {
    return "<li>暂无自动修改建议，建议人工复核。</li>";
  }

  return report.rewriteSuggestions
    .map((suggestion) => `<li>${escapeHtml(suggestion)}</li>`)
    .join("");
}

function reportSections(reports: readonly RiskReport[]) {
  return reports
    .map(
      (report, index) => `
        <section>
          <h2>${index + 1}. ${escapeHtml(report.title)}</h2>
          <p>总体风险等级：<strong>${escapeHtml(
            riskLevelLabels[report.overallRiskLevel],
          )}</strong></p>
          <p>风险分数：${report.score}</p>
          <p>问题数量：${report.issues.length}</p>
          <h3>主要风险问题</h3>
          <ul>${issueSummary(report)}</ul>
          <h3>修改建议</h3>
          <ul>${suggestionSummary(report)}</ul>
        </section>
      `,
    )
    .join("");
}

export function buildBatchReportHtml({
  reports,
  platform,
  contentType,
  generatedAt,
}: {
  reports: RiskReport[];
  platform: Platform;
  contentType: ContentType;
  generatedAt: Date;
}) {
  const disclaimer =
    reports[0]?.disclaimer ??
    "本报告仅用于内容发布前风险自查和修改辅助，不构成法律意见，不保证平台审核结果。请结合平台最新规则和人工判断独立决策。";
  const highCount = countByLevel(reports, "high");
  const mediumCount = countByLevel(reports, "medium");
  const lowCount = countByLevel(reports, "low");

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Content Risk Guard 批量风险报告</title>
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
      h1, h2, h3, p {
        margin-top: 0;
      }
      h1 {
        font-size: 28px;
      }
      h2 {
        font-size: 18px;
      }
      h3 {
        margin-bottom: 8px;
        font-size: 15px;
      }
      ul {
        padding-left: 22px;
      }
      li + li {
        margin-top: 8px;
      }
      .meta {
        color: #57534e;
      }
      .summary {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
        gap: 12px;
      }
      .summary div {
        border: 1px solid #dce4df;
        border-radius: 8px;
        background: #f5f7f4;
        padding: 12px;
      }
      .number {
        font-size: 24px;
        font-weight: 700;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Content Risk Guard 批量风险报告</h1>
      <p class="meta">批量检测时间：${escapeHtml(
        generatedAt.toLocaleString("zh-CN"),
      )}</p>
      <section>
        <h2>检测概览</h2>
        <p>平台：${escapeHtml(platformLabels[platform])}</p>
        <p>内容类型：${escapeHtml(contentTypeLabels[contentType])}</p>
        <div class="summary">
          <div><p>总检测条数</p><p class="number">${reports.length}</p></div>
          <div><p>高风险数量</p><p class="number">${highCount}</p></div>
          <div><p>中风险数量</p><p class="number">${mediumCount}</p></div>
          <div><p>低风险数量</p><p class="number">${lowCount}</p></div>
        </div>
      </section>
      ${reportSections(reports)}
      <section>
        <h2>统一免责声明</h2>
        <p>${escapeHtml(disclaimer)}</p>
      </section>
    </main>
  </body>
</html>`;
}

export function downloadBatchReportHtml(
  reports: RiskReport[],
  platform: Platform,
  contentType: ContentType,
) {
  const html = buildBatchReportHtml({
    reports,
    platform,
    contentType,
    generatedAt: new Date(),
  });
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `content-risk-batch-report-${date}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}
