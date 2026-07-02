import {
  contentTypeLabels,
  platformLabels,
  riskLevelLabels,
} from "@/lib/riskLabels";
import { highlightRiskText } from "@/lib/highlightText";
import { createReviewItems } from "@/lib/reviewWorkflow";
import type { ReviewItem, ReviewStatus, RiskReport } from "@/types/risk";

const reviewStatusLabels: Record<ReviewStatus, string> = {
  pending: "未处理",
  accepted: "已接受",
  ignored: "已忽略",
  edited: "已手动修改",
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function listItems(items: readonly string[]) {
  return items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
}

function issueItems(report: RiskReport) {
  if (report.issues.length === 0) {
    return "<li>暂未命中本地规则风险，仍建议人工复核。</li>";
  }

  return report.issues
    .map(
      (issue) => `
        <li>
          <strong>${escapeHtml(issue.title)}（${escapeHtml(
            riskLevelLabels[issue.level],
          )}）</strong>
          <p>命中内容：${escapeHtml(issue.matchedText)}</p>
          <p>${escapeHtml(issue.description)}</p>
          <p>修改方向：${escapeHtml(issue.suggestion)}</p>
        </li>
      `,
    )
    .join("");
}

function highlightedTextHtml(value: string, report: RiskReport) {
  const parts = highlightRiskText(value, report.issues);
  const hasRiskPart = parts.some((part) => part.isRisk);

  if (!value) {
    return "<p class=\"empty\">暂无内容。</p>";
  }

  if (!hasRiskPart) {
    return `<p>${escapeHtml(value)}</p>`;
  }

  return `<p>${parts
    .map((part) => {
      if (!part.isRisk) return escapeHtml(part.text);

      return `<mark class=\"risk risk-${part.level}\">${escapeHtml(
        part.text,
      )}</mark>`;
    })
    .join("")}</p>`;
}

function changedItemsRows(report: RiskReport) {
  const changedItems = report.changedItems ?? [];

  if (changedItems.length === 0) {
    return `
      <tr>
        <td colspan="3">暂无自动替换项，建议结合风险提示人工复核。</td>
      </tr>
    `;
  }

  return changedItems
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.original)}</td>
          <td>${escapeHtml(item.replacement)}</td>
          <td>${escapeHtml(item.reason)}</td>
        </tr>
      `,
    )
    .join("");
}

function adoptedReviewText(item: ReviewItem) {
  if (item.status === "accepted") return item.suggestion;
  if (item.status === "edited") return item.editedText || item.suggestion;
  return item.original;
}

function reviewItemsRows(report: RiskReport) {
  const reviewItems = report.reviewItems ?? createReviewItems(report);

  if (reviewItems.length === 0) {
    return `
      <tr>
        <td colspan="4">暂无逐条确认记录。</td>
      </tr>
    `;
  }

  return reviewItems
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.original)}</td>
          <td>${escapeHtml(item.suggestion)}</td>
          <td>${escapeHtml(reviewStatusLabels[item.status])}</td>
          <td>${escapeHtml(adoptedReviewText(item))}</td>
        </tr>
      `,
    )
    .join("");
}

export function buildReportHtml(report: RiskReport) {
  const createdAt = new Date(report.createdAt).toLocaleString("zh-CN");
  const finalTitle = report.finalTitle ?? report.rewrittenTitle ?? report.title;
  const finalContent =
    report.finalContent ?? report.rewrittenContent ?? report.originalContent;

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Content Risk Guard 风险报告</title>
    <style>
      body {
        margin: 0;
        background: #f5f7f4;
        color: #16201f;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        line-height: 1.7;
      }
      main {
        max-width: 880px;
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
      ul {
        padding-left: 22px;
      }
      li + li {
        margin-top: 12px;
      }
      .meta {
        color: #57534e;
      }
      .badge {
        display: inline-block;
        border-radius: 6px;
        background: #f5f7f4;
        padding: 4px 10px;
        font-weight: 700;
      }
      .text-block {
        white-space: pre-wrap;
      }
      mark.risk {
        border-radius: 4px;
        padding: 1px 4px;
      }
      .risk-high {
        background: #fee2e2;
        color: #991b1b;
      }
      .risk-medium {
        background: #ffedd5;
        color: #9a3412;
      }
      .risk-low {
        background: #e0f2fe;
        color: #075985;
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
      .empty {
        color: #78716c;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>${escapeHtml(report.title)}</h1>
      <p class="meta">生成时间：${escapeHtml(createdAt)}</p>
      <section>
        <h2>报告概览</h2>
        <p>平台：${escapeHtml(platformLabels[report.platform])}</p>
        <p>内容类型：${escapeHtml(contentTypeLabels[report.contentType])}</p>
        <p>总体风险等级：<span class="badge">${escapeHtml(
          riskLevelLabels[report.overallRiskLevel],
        )}</span></p>
        <p>风险分数：${report.score}</p>
      </section>
      <section>
        <h2>风险问题列表</h2>
        <ul>${issueItems(report)}</ul>
      </section>
      <section>
        <h2>原文风险高亮摘要</h2>
        <h3>标题</h3>
        <div class="text-block">${highlightedTextHtml(report.title, report)}</div>
        <h3>正文</h3>
        <div class="text-block">${highlightedTextHtml(
          report.originalContent,
          report,
        )}</div>
      </section>
      <section>
        <h2>优化稿</h2>
        <h3>优化后标题</h3>
        <p class="text-block">${escapeHtml(report.rewrittenTitle ?? report.title)}</p>
        <h3>优化后正文</h3>
        <p class="text-block">${escapeHtml(
          report.rewrittenContent ?? report.originalContent,
        )}</p>
      </section>
      <section>
        <h2>最终发布稿</h2>
        <h3>最终标题</h3>
        <p class="text-block">${escapeHtml(finalTitle)}</p>
        <h3>最终正文</h3>
        <p class="text-block">${escapeHtml(finalContent)}</p>
      </section>
      <section>
        <h2>逐条修改确认表</h2>
        <table>
          <thead>
            <tr>
              <th>原表达</th>
              <th>建议表达</th>
              <th>用户处理状态</th>
              <th>最终采用表达</th>
            </tr>
          </thead>
          <tbody>${reviewItemsRows(report)}</tbody>
        </table>
      </section>
      <section>
        <h2>修改明细</h2>
        <table>
          <thead>
            <tr>
              <th>原表达</th>
              <th>建议替换</th>
              <th>修改原因</th>
            </tr>
          </thead>
          <tbody>${changedItemsRows(report)}</tbody>
        </table>
      </section>
      <section>
        <h2>改写说明</h2>
        <ul>${listItems(report.rewriteNotes ?? [])}</ul>
      </section>
      <section>
        <h2>修改建议</h2>
        <ul>${listItems(report.rewriteSuggestions)}</ul>
      </section>
      <section>
        <h2>发布前自查清单</h2>
        <ul>${listItems(report.checklist)}</ul>
      </section>
      <section>
        <h2>免责声明</h2>
        <p>${escapeHtml(report.disclaimer)}</p>
      </section>
    </main>
  </body>
</html>`;
}

export function downloadReportHtml(report: RiskReport) {
  const html = buildReportHtml(report);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `content-risk-report-${date}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}
