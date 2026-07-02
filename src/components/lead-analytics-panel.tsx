"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getLeads } from "@/lib/leadStorage";
import type { WaitlistLead } from "@/types/lead";

type CountItem = {
  label: string;
  count: number;
  percentage: number;
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function percentage(value: number, total: number) {
  if (total <= 0) return 0;

  return Math.round((value / total) * 100);
}

function countValues(values: readonly string[], total: number): CountItem[] {
  const counts = new Map<string, number>();

  values.forEach((value) => {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  });

  return Array.from(counts.entries())
    .map(([label, count]) => ({
      label,
      count,
      percentage: percentage(count, total),
    }))
    .sort((left, right) => right.count - left.count);
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-mist">
      <div
        className="h-full rounded-full bg-teal"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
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

function RankingCard({
  title,
  items,
}: {
  title: string;
  items: CountItem[];
}) {
  return (
    <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {items.length > 0 ? (
        <div className="mt-5 grid gap-4">
          {items.map((item) => (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <p className="font-semibold text-ink">{item.label}</p>
                <p className="text-stone-600">
                  {item.count} 条，占比 {item.percentage}%
                </p>
              </div>
              <ProgressBar value={item.percentage} />
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-md bg-mist p-4 text-sm text-stone-600">
          暂无数据。
        </p>
      )}
    </section>
  );
}

function htmlRows(title: string, items: CountItem[]) {
  const rows =
    items.length > 0
      ? items
          .map(
            (item) =>
              `<tr><td>${escapeHtml(item.label)}</td><td>${item.count}</td><td>${item.percentage}%</td></tr>`,
          )
          .join("")
      : `<tr><td colspan="3">暂无数据</td></tr>`;

  return `
    <section>
      <h2>${escapeHtml(title)}</h2>
      <table>
        <thead><tr><th>项目</th><th>数量</th><th>占比</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </section>
  `;
}

function downloadAnalyticsReport({
  totalLeads,
  paidIntentCount,
  teamCandidateCount,
  userTypeStats,
  platformStats,
  painPointStats,
  payStats,
}: {
  totalLeads: number;
  paidIntentCount: number;
  teamCandidateCount: number;
  userTypeStats: CountItem[];
  platformStats: CountItem[];
  painPointStats: CountItem[];
  payStats: CountItem[];
}) {
  const generatedAt = new Date().toLocaleString("zh-CN");
  const html = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Content Risk Guard 商业验证报告</title>
    <style>
      body { margin: 0; background: #f5f7f4; color: #16201f; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; line-height: 1.7; }
      main { max-width: 980px; margin: 0 auto; padding: 32px 20px; }
      section { margin-top: 18px; border: 1px solid #dce4df; border-radius: 8px; background: #fff; padding: 20px; }
      h1, h2, p { margin-top: 0; }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #dce4df; padding: 10px; text-align: left; }
      th { background: #f5f7f4; }
      .meta { color: #57534e; }
    </style>
  </head>
  <body>
    <main>
      <h1>Content Risk Guard 商业验证报告</h1>
      <p class="meta">导出时间：${escapeHtml(generatedAt)}</p>
      <section>
        <h2>总览</h2>
        <p>内测申请总数：${totalLeads}</p>
        <p>有付费意愿线索：${paidIntentCount}</p>
        <p>团队型潜在线索：${teamCandidateCount}</p>
      </section>
      ${htmlRows("身份类型分布", userTypeStats)}
      ${htmlRows("主要平台分布", platformStats)}
      ${htmlRows("高频痛点排行", painPointStats)}
      ${htmlRows("付费意愿分布", payStats)}
      <section>
        <h2>说明</h2>
        <p>本报告基于本机浏览器 localStorage 中的内测申请记录生成，仅用于产品商业化验证和需求分析。</p>
      </section>
    </main>
  </body>
</html>`;
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `content-risk-lead-analytics-${date}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function LeadAnalyticsPanel() {
  const [leads, setLeads] = useState<WaitlistLead[]>([]);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLeads(getLeads());
  }, []);

  const stats = useMemo(() => {
    const totalLeads = leads.length;
    const paidIntentCount = leads.filter(
      (lead) => lead.willingnessToPay !== "暂时不付费，只想试用",
    ).length;
    const teamCandidateCount = leads.filter(
      (lead) =>
        lead.weeklyVolume === "21-50条" ||
        lead.weeklyVolume === "50条以上" ||
        lead.painPoints.includes("团队审核效率低"),
    ).length;

    return {
      totalLeads,
      paidIntentCount,
      teamCandidateCount,
      userTypeStats: countValues(
        leads.map((lead) => lead.userType),
        totalLeads,
      ),
      platformStats: countValues(
        leads.flatMap((lead) => lead.platforms),
        Math.max(1, leads.reduce((sum, lead) => sum + lead.platforms.length, 0)),
      ),
      painPointStats: countValues(
        leads.flatMap((lead) => lead.painPoints),
        Math.max(
          1,
          leads.reduce((sum, lead) => sum + lead.painPoints.length, 0),
        ),
      ).slice(0, 8),
      payStats: countValues(
        leads.map((lead) => lead.willingnessToPay),
        totalLeads,
      ),
    };
  }, [leads]);

  function handleExport() {
    if (stats.totalLeads === 0) {
      setNotice("暂无可导出的商业验证数据。");
      return;
    }

    downloadAnalyticsReport(stats);
    setNotice("商业验证 HTML 报告已生成下载。");
  }

  if (stats.totalLeads === 0) {
    return (
      <div className="mt-8 rounded-lg border border-line bg-white p-8 text-center shadow-sm">
        <p className="text-lg font-semibold text-ink">暂无商业验证数据</p>
        <p className="mx-auto mt-3 max-w-2xl leading-7 text-stone-600">
          请先在「申请内测」页面提交本地线索，商业验证看板会基于浏览器
          localStorage 汇总需求、平台、痛点和付费意愿。
        </p>
        <Link
          href="/waitlist"
          className="mt-6 inline-flex items-center justify-center rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
        >
          去申请内测
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-7 text-stone-600">
          当前看板基于本机浏览器中的内测申请记录生成，不上传服务器。
        </p>
        <button
          type="button"
          onClick={handleExport}
          className="rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
        >
          导出商业验证报告
        </button>
      </div>

      {notice ? (
        <p className="rounded-md bg-mist px-3 py-2 text-sm text-stone-600">
          {notice}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="内测申请总数"
          value={`${stats.totalLeads} 条`}
          description="本机浏览器保存的等候名单线索数量。"
        />
        <StatCard
          label="有付费意愿线索"
          value={`${stats.paidIntentCount} 条`}
          description="选择非纯试用价格选项的线索数量。"
        />
        <StatCard
          label="团队型潜在线索"
          value={`${stats.teamCandidateCount} 条`}
          description="内容量较大或关注团队审核效率的线索。"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <RankingCard title="身份类型分布" items={stats.userTypeStats} />
        <RankingCard title="主要平台分布" items={stats.platformStats} />
        <RankingCard title="高频痛点排行" items={stats.painPointStats} />
        <RankingCard title="付费意愿分布" items={stats.payStats} />
      </div>

      <div className="rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        <p className="font-semibold text-ink">说明</p>
        <p className="mt-2">
          商业验证看板只用于观察试用、咨询和付费意愿，不代表真实成交数据。正式上线后可接入数据库、表单工具或
          CRM。
        </p>
      </div>
    </div>
  );
}
