"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AuthRequired } from "@/components/auth-required";
import { getCurrentUser, getPlanConfig } from "@/lib/accountStorage";
import { createReviewItems } from "@/lib/reviewWorkflow";
import {
  clearReports,
  deleteReport,
  getReports,
  updateReportReviewStatus,
} from "@/lib/reportStorage";
import {
  contentTypeLabels,
  contentTypeOptions,
  platformLabels,
  reportReviewStatusLabels,
  reportReviewStatusOptions,
  riskLevelLabels,
} from "@/lib/riskLabels";
import type { SaaSUser } from "@/types/account";
import type {
  ContentType,
  ReportReviewStatus,
  ReviewItem,
  ReviewStatus,
  RiskLevel,
  RiskReport,
} from "@/types/risk";

const complianceText =
  "本工具仅用于内容发布前风险自查和表达优化，不构成法律意见，不代表平台最终审核结果，不保证内容一定通过平台审核。";

const levelClassName: Record<RiskLevel, string> = {
  low: "border-teal/25 bg-teal/10 text-teal",
  medium: "border-amber-500/25 bg-amber-50 text-amber-700",
  high: "border-coral/25 bg-coral/10 text-coral",
};

const changeReviewStatusLabels: Record<ReviewStatus, string> = {
  pending: "未处理",
  accepted: "已接受",
  ignored: "已忽略",
  edited: "已手动修改",
};

const changeReviewStatusClassName: Record<ReviewStatus, string> = {
  pending: "border-line bg-mist text-stone-600",
  accepted: "border-teal/25 bg-teal/10 text-teal",
  ignored: "border-stone-300 bg-white text-stone-600",
  edited: "border-amber-500/25 bg-amber-50 text-amber-700",
};

const reportReviewStatusClassName: Record<ReportReviewStatus, string> = {
  pending: "border-line bg-mist text-stone-600",
  reviewing: "border-amber-500/25 bg-amber-50 text-amber-700",
  fixed: "border-teal/25 bg-teal/10 text-teal",
  ignored: "border-stone-300 bg-white text-stone-600",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function contentSummary(content: string) {
  if (!content) return "无正文内容。";
  if (content.length <= 120) return content;

  return `${content.slice(0, 120)}...`;
}

function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${levelClassName[level]}`}
    >
      {riskLevelLabels[level]}
    </span>
  );
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-line bg-white p-8 text-center shadow-sm">
      <p className="text-lg font-semibold text-ink">暂无检测记录。</p>
      <p className="mx-auto mt-3 max-w-xl leading-7 text-stone-600">
        生成报告后会保存在本地浏览器中。当前版本数据仅保存在本机浏览器
        localStorage 中，不会上传服务器。
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link
          href="/check"
          className="inline-flex items-center justify-center rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
        >
          去生成报告
        </Link>
        <Link
          href="/dashboard"
          className="inline-flex items-center justify-center rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
        >
          查看仪表盘
        </Link>
      </div>
    </div>
  );
}

function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${changeReviewStatusClassName[status]}`}
    >
      {changeReviewStatusLabels[status]}
    </span>
  );
}

function ReportReviewStatusBadge({
  status,
}: {
  status: ReportReviewStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${reportReviewStatusClassName[status]}`}
    >
      {reportReviewStatusLabels[status]}
    </span>
  );
}

function adoptedText(item: ReviewItem) {
  if (item.status === "accepted") return item.suggestion;
  if (item.status === "edited") return item.editedText || item.suggestion;
  return item.original;
}

function ReviewItemsTable({ report }: { report: RiskReport }) {
  const reviewItems = report.reviewItems ?? createReviewItems(report);

  return (
    <section>
      <h3 className="text-sm font-semibold text-ink">逐条确认记录</h3>
      {reviewItems.length > 0 ? (
        <div className="mt-3 overflow-x-auto rounded-md border border-line">
          <table className="min-w-full divide-y divide-line text-left text-sm">
            <thead className="bg-mist text-ink">
              <tr>
                <th className="px-3 py-2 font-semibold">原表达</th>
                <th className="px-3 py-2 font-semibold">建议表达</th>
                <th className="px-3 py-2 font-semibold">处理状态</th>
                <th className="px-3 py-2 font-semibold">最终采用表达</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line bg-white text-stone-600">
              {reviewItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-3 align-top">{item.original}</td>
                  <td className="px-3 py-3 align-top">{item.suggestion}</td>
                  <td className="px-3 py-3 align-top">
                    <ReviewStatusBadge status={item.status} />
                  </td>
                  <td className="px-3 py-3 align-top">{adoptedText(item)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-3 rounded-md bg-mist p-4 text-sm leading-7 text-stone-600">
          暂无逐条确认记录。
        </p>
      )}
    </section>
  );
}

function ReportDetail({
  report,
  onCopy,
}: {
  report: RiskReport;
  onCopy: (value: string, label: string) => void;
}) {
  const rewrittenTitle = report.rewrittenTitle ?? report.title;
  const rewrittenContent = report.rewrittenContent ?? report.originalContent;
  const finalTitle = report.finalTitle ?? rewrittenTitle;
  const finalContent = report.finalContent ?? rewrittenContent;
  const fullDraft = `${finalTitle}\n\n${finalContent}`.trim();
  const reportReviewStatus = report.reviewStatus ?? "pending";

  return (
    <div className="mt-5 rounded-lg border border-line bg-white p-5 shadow-sm">
      <div className="border-b border-line pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-ink">报告详情</h2>
            <p className="mt-1 text-sm text-stone-500">
              {formatDate(report.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <RiskBadge level={report.overallRiskLevel} />
            <ReportReviewStatusBadge status={reportReviewStatus} />
            <button
              type="button"
              onClick={() => onCopy(fullDraft, "完整最终稿")}
              className="rounded-md border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              复制最终稿
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5">
        <section>
          <h3 className="text-sm font-semibold text-ink">原始标题</h3>
          <p className="mt-2 rounded-md bg-mist p-3 text-sm leading-7 text-stone-700">
            {report.title}
          </p>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-ink">原始内容摘要</h3>
          <p className="mt-2 rounded-md bg-mist p-3 text-sm leading-7 text-stone-700">
            {contentSummary(report.originalContent)}
          </p>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-ink">最终标题</h3>
          <p className="mt-2 rounded-md border border-teal/25 bg-teal/5 p-3 text-sm font-semibold leading-7 text-ink">
            {finalTitle || "暂无标题。"}
          </p>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-ink">最终正文</h3>
          <p className="mt-2 whitespace-pre-wrap rounded-md border border-teal/25 bg-teal/5 p-3 text-sm leading-7 text-stone-700">
            {finalContent || "暂无正文内容。"}
          </p>
        </section>

        <ReviewItemsTable report={report} />

        <section>
          <h3 className="text-sm font-semibold text-ink">改写说明</h3>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-stone-600">
            {(report.rewriteNotes ?? []).map((note) => (
              <li key={note} className="rounded-md bg-mist px-3 py-2">
                {note}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-ink">风险问题列表</h3>
          {report.issues.length > 0 ? (
            <div className="mt-3 space-y-3">
              {report.issues.map((issue) => (
                <article
                  key={issue.id}
                  className="rounded-md border border-line bg-mist p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p className="font-semibold text-ink">{issue.title}</p>
                    <RiskBadge level={issue.level} />
                  </div>
                  <p className="mt-2 text-sm text-stone-600">
                    命中内容：{issue.matchedText}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-stone-600">
                    {issue.description}
                  </p>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-md bg-mist p-4 text-sm text-stone-600">
              暂未命中本地规则风险。
            </p>
          )}
        </section>

        <section>
          <h3 className="text-sm font-semibold text-ink">修改建议</h3>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-stone-600">
            {report.rewriteSuggestions.map((suggestion) => (
              <li key={suggestion} className="rounded-md bg-mist px-3 py-2">
                {suggestion}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-ink">自查清单</h3>
          <ul className="mt-3 grid gap-2 text-sm text-stone-600">
            {report.checklist.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-md bg-teal" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function HistoryRecords() {
  const [user, setUser] = useState<SaaSUser | null>(null);
  const [reports, setReports] = useState<RiskReport[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [levelFilter, setLevelFilter] = useState<RiskLevel | "all">("all");
  const [statusFilter, setStatusFilter] = useState<
    ReportReviewStatus | "all"
  >("all");
  const [contentTypeFilter, setContentTypeFilter] = useState<
    ContentType | "all"
  >("all");
  const [dateFilter, setDateFilter] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");

  useEffect(() => {
    setUser(getCurrentUser());
    const storedReports = getReports();
    setReports(storedReports);
    setSelectedId(storedReports[0]?.id ?? null);
  }, []);

  const planConfig = user ? getPlanConfig(user.plan) : null;
  const visibleReports = useMemo(() => {
    const limit = planConfig?.historyLimit;

    return typeof limit === "number" ? reports.slice(0, limit) : reports;
  }, [planConfig?.historyLimit, reports]);

  const filteredReports = useMemo(() => {
    const keyword = searchKeyword.trim().toLocaleLowerCase();

    return visibleReports.filter((report) => {
      const matchesLevel =
        levelFilter === "all" || report.overallRiskLevel === levelFilter;
      const reportReviewStatus = report.reviewStatus ?? "pending";
      const matchesStatus =
        statusFilter === "all" || reportReviewStatus === statusFilter;
      const matchesContentType =
        contentTypeFilter === "all" || report.contentType === contentTypeFilter;
      const matchesDate =
        !dateFilter || report.createdAt.slice(0, 10) === dateFilter;
      const matchesKeyword =
        !keyword || report.title.toLocaleLowerCase().includes(keyword);

      return (
        matchesLevel &&
        matchesStatus &&
        matchesContentType &&
        matchesDate &&
        matchesKeyword
      );
    });
  }, [
    contentTypeFilter,
    dateFilter,
    levelFilter,
    searchKeyword,
    statusFilter,
    visibleReports,
  ]);

  useEffect(() => {
    if (filteredReports.length === 0) {
      setSelectedId(null);
      return;
    }

    if (!selectedId || !filteredReports.some((report) => report.id === selectedId)) {
      setSelectedId(filteredReports[0].id);
    }
  }, [filteredReports, selectedId]);

  const selectedReport = useMemo(
    () => filteredReports.find((report) => report.id === selectedId) ?? null,
    [filteredReports, selectedId],
  );

  function handleDelete(id: string) {
    deleteReport(id);
    const nextReports = getReports();
    setReports(nextReports);

    if (selectedId === id) {
      setSelectedId(nextReports[0]?.id ?? null);
    }
  }

  function handleClearAll() {
    const confirmed = window.confirm("确定要清空全部历史检测记录吗？");
    if (!confirmed) return;

    clearReports();
    setReports([]);
    setSelectedId(null);
    setNotice("历史检测记录已清空。");
  }

  function handleUpdateReviewStatus(
    id: string,
    reviewStatus: ReportReviewStatus,
  ) {
    updateReportReviewStatus(id, reviewStatus);
    const nextReports = getReports();
    setReports(nextReports);
    setNotice(`审核状态已更新为：${reportReviewStatusLabels[reviewStatus]}。`);
  }

  async function handleCopy(value: string, label: string) {
    if (!value.trim()) {
      setNotice(`${label}暂无可复制内容。`);
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.setAttribute("readonly", "true");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }

    setNotice(`${label}已复制。`);
  }

  if (!user) {
    return <AuthRequired feature="历史记录" />;
  }

  if (reports.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState />
        <div className="mt-6 rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
          {complianceText}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-stone-600">
          当前套餐：{planConfig?.label}；可查看历史：
          {planConfig?.historyLimit ? `最近 ${planConfig.historyLimit} 条` : "全部"}
          。数据仅保存在本机浏览器 localStorage 中。
        </p>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard"
            className="rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
          >
            查看仪表盘
          </Link>
          <button
            type="button"
            onClick={handleClearAll}
            className="rounded-md border border-coral/30 bg-coral/10 px-4 py-2 text-sm font-semibold text-coral transition hover:bg-coral/15 focus:outline-none focus:ring-2 focus:ring-coral/25"
          >
            清空全部记录
          </button>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-line bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-5">
          <label className="block">
            <span className="text-xs font-semibold text-stone-500">
              按风险等级筛选
            </span>
            <select
              value={levelFilter}
              onChange={(event) =>
                setLevelFilter(event.target.value as RiskLevel | "all")
              }
              className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15"
            >
              <option value="all">全部</option>
              <option value="high">高风险</option>
              <option value="medium">中风险</option>
              <option value="low">低风险</option>
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-stone-500">
              按审核状态筛选
            </span>
            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as ReportReviewStatus | "all",
                )
              }
              className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15"
            >
              <option value="all">全部</option>
              {reportReviewStatusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-stone-500">
              按内容类型筛选
            </span>
            <select
              value={contentTypeFilter}
              onChange={(event) =>
                setContentTypeFilter(event.target.value as ContentType | "all")
              }
              className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15"
            >
              <option value="all">全部</option>
              {contentTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-stone-500">
              按日期筛选
            </span>
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-stone-500">
              搜索标题关键词
            </span>
            <input
              type="search"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              placeholder="输入标题关键词"
              className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition placeholder:text-stone-400 focus:border-teal focus:ring-2 focus:ring-teal/15"
            />
          </label>
        </div>
      </div>

      {notice ? (
        <p className="mb-4 rounded-md bg-mist px-3 py-2 text-sm text-stone-600">
          {notice}
        </p>
      ) : null}

      <div className="grid gap-4">
        {filteredReports.length === 0 ? (
          <div className="rounded-lg border border-line bg-white p-8 text-center shadow-sm">
            <p className="text-sm text-stone-600">没有符合筛选条件的记录。</p>
          </div>
        ) : null}

        {filteredReports.map((report) => {
          const reportReviewStatus = report.reviewStatus ?? "pending";

          return (
          <article
            key={report.id}
            className="rounded-lg border border-line bg-white p-5 shadow-sm"
          >
            <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr_auto] lg:items-center">
              <div>
                <p className="text-sm text-stone-500">
                  {formatDate(report.createdAt)}
                </p>
                <h2 className="mt-2 text-lg font-semibold text-ink">
                  {report.title}
                </h2>
                <p className="mt-2 text-sm text-stone-600">
                  {platformLabels[report.platform]} ·{" "}
                  {contentTypeLabels[report.contentType]}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-stone-500">总体风险</p>
                  <div className="mt-2">
                    <RiskBadge level={report.overallRiskLevel} />
                  </div>
                </div>
                <div>
                  <p className="text-stone-500">风险分数</p>
                  <p className="mt-2 font-semibold text-ink">{report.score}</p>
                </div>
                <div>
                  <p className="text-stone-500">风险数量</p>
                  <p className="mt-2 font-semibold text-ink">
                    {report.issues.length}
                  </p>
                </div>
                <div>
                  <p className="text-stone-500">审核状态</p>
                  <div className="mt-2">
                    <ReportReviewStatusBadge status={reportReviewStatus} />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 lg:justify-end">
                <select
                  aria-label={`修改《${report.title}》审核状态`}
                  value={reportReviewStatus}
                  onChange={(event) =>
                    handleUpdateReviewStatus(
                      report.id,
                      event.target.value as ReportReviewStatus,
                    )
                  }
                  className="rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15"
                >
                  {reportReviewStatusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setSelectedId(report.id)}
                  className="rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
                >
                  查看详情
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(report.id)}
                  className="rounded-md border border-line bg-mist px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal/30"
                >
                  删除
                </button>
              </div>
            </div>
          </article>
          );
        })}
      </div>

      {selectedReport ? (
        <ReportDetail report={selectedReport} onCopy={handleCopy} />
      ) : null}

      <div className="mt-6 rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        {complianceText}
      </div>
    </div>
  );
}
