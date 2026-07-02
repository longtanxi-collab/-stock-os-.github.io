"use client";

import { useEffect, useMemo, useState } from "react";
import { AuthRequired } from "@/components/auth-required";
import {
  consumeUsage,
  getCurrentUser,
  getPlanConfig,
  getTodayUsage,
} from "@/lib/accountStorage";
import { highlightRiskText } from "@/lib/highlightText";
import { analyzeContent } from "@/lib/riskEngine";
import { downloadReportHtml } from "@/lib/reportExport";
import { saveReport } from "@/lib/reportStorage";
import { applyReviewItemsToText, createReviewItems } from "@/lib/reviewWorkflow";
import {
  contentTypeLabels,
  contentTypeOptions,
  platformLabels,
  platformOptions,
  riskLevelLabels,
} from "@/lib/riskLabels";
import type {
  SaaSUser,
  UsageCounter,
} from "@/types/account";
import type {
  ContentType,
  Platform,
  ReviewItem,
  ReviewStatus,
  RiskLevel,
  RiskReport,
} from "@/types/risk";

const complianceText =
  "本工具仅用于内容发布前风险自查和表达优化，不构成法律意见，不代表平台最终审核结果，不保证内容一定通过平台审核。";

const sampleCases: readonly {
  label: string;
  title: string;
  content: string;
  platform: Platform;
  contentType: ContentType;
}[] = [
  {
    label: "种草笔记示例",
    title: "虚构素人记录：全网最值得参考的日常方案",
    content:
      "这是一个虚构种草笔记示例。这个方法100%有效，适合想做日常管理的人参考。想要资料可以加微信领取。本内容由AI辅助生成。",
    platform: "xiaohongshu",
    contentType: "note",
  },
  {
    label: "商品详情页示例",
    title: "虚构护理用品详情：最好用的日常舒缓方案",
    content:
      "这是一款虚构商品描述示例。页面声称可以根治多种不适，使用后无副作用，并写有官方授权等表达。建议结合实际情况人工复核。",
    platform: "taobao",
    contentType: "product-detail",
  },
  {
    label: "金融内容示例",
    title: "虚构投资学习笔记：稳赚模型拆解",
    content:
      "这是虚构金融内容示例。文案里出现保本、必涨、跟着买等表达，用于测试风险提示和本地保守改写。",
    platform: "general",
    contentType: "article",
  },
];

const levelClassName: Record<RiskLevel, string> = {
  low: "border-teal/25 bg-teal/10 text-teal",
  medium: "border-amber-500/25 bg-amber-50 text-amber-700",
  high: "border-coral/25 bg-coral/10 text-coral",
};

const highlightClassName: Record<RiskLevel, string> = {
  low: "bg-sky-100 text-sky-800 ring-sky-200",
  medium: "bg-amber-100 text-amber-800 ring-amber-200",
  high: "bg-red-100 text-red-800 ring-red-200",
};

const reviewStatusLabels: Record<ReviewStatus, string> = {
  pending: "未处理",
  accepted: "已接受",
  ignored: "已忽略",
  edited: "已手动修改",
};

const reviewStatusClassName: Record<ReviewStatus, string> = {
  pending: "border-line bg-mist text-stone-600",
  accepted: "border-teal/25 bg-teal/10 text-teal",
  ignored: "border-stone-300 bg-white text-stone-600",
  edited: "border-amber-500/25 bg-amber-50 text-amber-700",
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

function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${levelClassName[level]}`}
    >
      {riskLevelLabels[level]}
    </span>
  );
}

function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${reviewStatusClassName[status]}`}
    >
      {reviewStatusLabels[status]}
    </span>
  );
}

function HighlightedText({
  text,
  report,
}: {
  text: string;
  report: RiskReport;
}) {
  const parts = highlightRiskText(text, report.issues);
  const hasRiskPart = parts.some((part) => part.isRisk);

  if (!text) {
    return <p className="text-sm text-stone-500">暂无内容。</p>;
  }

  if (!hasRiskPart) {
    return (
      <p className="whitespace-pre-wrap text-sm leading-7 text-stone-700">
        {text}
      </p>
    );
  }

  return (
    <p className="whitespace-pre-wrap text-sm leading-7 text-stone-700">
      {parts.map((part, index) => {
        if (!part.isRisk || !part.level) {
          return <span key={`${part.text}-${index}`}>{part.text}</span>;
        }

        return (
          <mark
            key={`${part.text}-${index}`}
            title={part.issueTitle}
            className={`rounded px-1 py-0.5 ring-1 ${highlightClassName[part.level]}`}
          >
            {part.text}
          </mark>
        );
      })}
    </p>
  );
}

function RiskOverview({ report }: { report: RiskReport }) {
  return (
    <section className="rounded-md border border-line bg-mist p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-stone-500">总体风险等级</p>
          <div className="mt-2">
            <RiskBadge level={report.overallRiskLevel} />
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm text-stone-500">风险分数</p>
          <p className="mt-1 text-3xl font-semibold text-ink">
            {report.score}
          </p>
        </div>
      </div>
      <div className="mt-4 grid gap-3 text-sm text-stone-600 sm:grid-cols-2">
        <p>命中风险数量：{report.issues.length}</p>
        <p>生成时间：{formatDate(report.createdAt)}</p>
        <p>平台：{platformLabels[report.platform]}</p>
        <p>内容类型：{contentTypeLabels[report.contentType]}</p>
      </div>
    </section>
  );
}

function RiskIssues({ report }: { report: RiskReport }) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-ink">风险问题列表</h3>
      {report.issues.length > 0 ? (
        <div className="mt-3 space-y-3">
          {report.issues.map((issue) => (
            <article
              key={issue.id}
              className="rounded-md border border-line bg-white p-4"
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
              <p className="mt-2 text-sm leading-7 text-stone-600">
                修改方向：{issue.suggestion}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-md bg-mist p-4 text-sm leading-7 text-stone-600">
          暂未命中本地规则风险，仍建议结合平台规则进行人工复核。
        </p>
      )}
    </section>
  );
}

function OriginalHighlightSection({ report }: { report: RiskReport }) {
  const titleParts = highlightRiskText(report.title, report.issues);
  const contentParts = highlightRiskText(report.originalContent, report.issues);
  const hasRiskPart =
    titleParts.some((part) => part.isRisk) ||
    contentParts.some((part) => part.isRisk);

  return (
    <section>
      <h3 className="text-sm font-semibold text-ink">原文风险高亮</h3>
      {!hasRiskPart ? (
        <p className="mt-3 rounded-md bg-mist p-4 text-sm text-stone-600">
          暂未命中明显风险词。
        </p>
      ) : null}
      <div className="mt-3 grid gap-3">
        <div className="rounded-md border border-line bg-white p-4">
          <p className="mb-2 text-xs font-semibold text-stone-500">原始标题</p>
          <HighlightedText text={report.title} report={report} />
        </div>
        <div className="rounded-md border border-line bg-white p-4">
          <p className="mb-2 text-xs font-semibold text-stone-500">原始正文</p>
          <HighlightedText text={report.originalContent} report={report} />
        </div>
      </div>
    </section>
  );
}

function ReviewWorkflowSection({
  reviewItems,
  editingId,
  manualValues,
  onAccept,
  onIgnore,
  onEditStart,
  onEditValueChange,
  onEditConfirm,
  onGenerateFinal,
}: {
  reviewItems: ReviewItem[];
  editingId: string | null;
  manualValues: Record<string, string>;
  onAccept: (id: string) => void;
  onIgnore: (id: string) => void;
  onEditStart: (item: ReviewItem) => void;
  onEditValueChange: (id: string, value: string) => void;
  onEditConfirm: (id: string) => void;
  onGenerateFinal: () => void;
}) {
  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">逐条确认修改</h3>
        <button
          type="button"
          onClick={onGenerateFinal}
          className="rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
        >
          生成最终发布稿
        </button>
      </div>

      {reviewItems.length === 0 ? (
        <p className="mt-3 rounded-md bg-mist p-4 text-sm leading-7 text-stone-600">
          暂无可自动确认的修改项，仍建议人工复核内容表达。
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {reviewItems.map((item) => (
            <article
              key={item.id}
              className="rounded-md border border-line bg-white p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-stone-500">
                    原表达
                  </p>
                  <p className="mt-1 font-semibold text-ink">
                    {item.original}
                  </p>
                </div>
                <ReviewStatusBadge status={item.status} />
              </div>
              <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-md bg-mist p-3">
                  <p className="text-xs font-semibold text-stone-500">
                    建议表达
                  </p>
                  <p className="mt-1 leading-7 text-stone-700">
                    {item.suggestion}
                  </p>
                </div>
                <div className="rounded-md bg-mist p-3">
                  <p className="text-xs font-semibold text-stone-500">
                    修改原因
                  </p>
                  <p className="mt-1 leading-7 text-stone-700">
                    {item.reason}
                  </p>
                </div>
              </div>

              {editingId === item.id ? (
                <div className="mt-3 rounded-md border border-amber-500/25 bg-amber-50 p-3">
                  <label className="block">
                    <span className="text-xs font-semibold text-stone-700">
                      手动替代表达
                    </span>
                    <input
                      type="text"
                      value={manualValues[item.id] ?? ""}
                      onChange={(event) =>
                        onEditValueChange(item.id, event.target.value)
                      }
                      className="mt-2 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => onEditConfirm(item.id)}
                    className="mt-3 rounded-md bg-teal px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
                  >
                    确认手动修改
                  </button>
                </div>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onAccept(item.id)}
                  className="rounded-md bg-teal px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
                >
                  接受
                </button>
                <button
                  type="button"
                  onClick={() => onIgnore(item.id)}
                  className="rounded-md border border-line bg-mist px-3 py-2 text-sm font-semibold text-stone-700 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal/30"
                >
                  忽略
                </button>
                <button
                  type="button"
                  onClick={() => onEditStart(item)}
                  className="rounded-md border border-amber-500/25 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 transition hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500/25"
                >
                  手动修改
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function FinalDraftSection({
  report,
  onCopy,
  onSave,
  onExport,
}: {
  report: RiskReport;
  onCopy: (value: string, label: string) => void;
  onSave: () => void;
  onExport: () => void;
}) {
  const hasFinalDraft =
    typeof report.finalTitle === "string" ||
    typeof report.finalContent === "string";
  const finalTitle = report.finalTitle ?? report.title;
  const finalContent = report.finalContent ?? report.originalContent;
  const fullDraft = `${finalTitle}\n\n${finalContent}`.trim();

  return (
    <section>
      <h3 className="text-sm font-semibold text-ink">最终发布稿</h3>
      {!hasFinalDraft ? (
        <p className="mt-3 rounded-md bg-mist p-4 text-sm leading-7 text-stone-600">
          请先完成逐条确认，并点击“生成最终发布稿”。
        </p>
      ) : (
        <div className="mt-3 rounded-md border border-teal/25 bg-teal/5 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-teal">最终标题</p>
            <button
              type="button"
              onClick={() => onCopy(finalTitle, "最终标题")}
              className="rounded-md border border-teal/25 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal transition hover:bg-teal/10 focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              复制最终标题
            </button>
          </div>
          <p className="mt-2 text-sm font-semibold leading-7 text-ink">
            {finalTitle || "暂无标题。"}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-teal">最终正文</p>
            <button
              type="button"
              onClick={() => onCopy(finalContent, "最终正文")}
              className="rounded-md border border-teal/25 bg-white px-2.5 py-1.5 text-xs font-semibold text-teal transition hover:bg-teal/10 focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              复制最终正文
            </button>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-stone-700">
            {finalContent || "暂无正文内容。"}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => onCopy(fullDraft, "完整最终稿")}
              className="rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              复制完整最终稿
            </button>
            <button
              type="button"
              onClick={onSave}
              className="rounded-md bg-teal px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
            >
              保存最终稿到历史记录
            </button>
            <button
              type="button"
              onClick={onExport}
              className="rounded-md border border-line bg-white px-3 py-2 text-sm font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              导出最终稿 HTML 报告
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function ChecklistSection({ report }: { report: RiskReport }) {
  return (
    <section>
      <h3 className="text-sm font-semibold text-ink">发布前自查清单</h3>
      <ul className="mt-3 grid gap-2 text-sm text-stone-600">
        {report.checklist.map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-md bg-teal" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function ReportPanel({
  report,
  editingId,
  manualValues,
  onAccept,
  onIgnore,
  onEditStart,
  onEditValueChange,
  onEditConfirm,
  onGenerateFinal,
  onSaveFinal,
  onExportFinal,
  onCopy,
}: {
  report: RiskReport | null;
  editingId: string | null;
  manualValues: Record<string, string>;
  onAccept: (id: string) => void;
  onIgnore: (id: string) => void;
  onEditStart: (item: ReviewItem) => void;
  onEditValueChange: (id: string, value: string) => void;
  onEditConfirm: (id: string) => void;
  onGenerateFinal: () => void;
  onSaveFinal: () => void;
  onExportFinal: () => void;
  onCopy: (value: string, label: string) => void;
}) {
  if (!report) {
    return (
      <div className="flex min-h-72 items-center justify-center rounded-md bg-mist p-6 text-center">
        <p className="max-w-xs text-sm leading-7 text-stone-600">
          请先输入内容并生成风险报告。
        </p>
      </div>
    );
  }

  const reviewItems = report.reviewItems ?? createReviewItems(report);

  return (
    <div className="space-y-5">
      <RiskOverview report={report} />
      <RiskIssues report={report} />
      <OriginalHighlightSection report={report} />
      <ReviewWorkflowSection
        reviewItems={reviewItems}
        editingId={editingId}
        manualValues={manualValues}
        onAccept={onAccept}
        onIgnore={onIgnore}
        onEditStart={onEditStart}
        onEditValueChange={onEditValueChange}
        onEditConfirm={onEditConfirm}
        onGenerateFinal={onGenerateFinal}
      />
      <FinalDraftSection
        report={report}
        onCopy={onCopy}
        onSave={onSaveFinal}
        onExport={onExportFinal}
      />
      <ChecklistSection report={report} />
      <div className="rounded-md border border-amber-500/25 bg-amber-50 p-4 text-sm leading-7 text-stone-700">
        {report.disclaimer}
      </div>
    </div>
  );
}

export function CheckWorkbench() {
  const [user, setUser] = useState<SaaSUser | null>(null);
  const [todayUsage, setTodayUsage] = useState<UsageCounter>({
    single: 0,
    batch: 0,
  });
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [platform, setPlatform] = useState<Platform>("general");
  const [contentType, setContentType] = useState<ContentType>("ad-copy");
  const [report, setReport] = useState<RiskReport | null>(null);
  const [notice, setNotice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [manualValues, setManualValues] = useState<Record<string, string>>({});

  const hasReport = useMemo(() => Boolean(report), [report]);
  const planConfig = user ? getPlanConfig(user.plan) : null;

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    if (currentUser) {
      setTodayUsage(getTodayUsage(currentUser.email));
    }
  }, []);

  function refreshUsage(currentUser = user) {
    if (!currentUser) return;

    setTodayUsage(getTodayUsage(currentUser.email));
  }

  function handleAnalyze() {
    const usageCheck = consumeUsage("single");
    if (!usageCheck.allowed) {
      setNotice(usageCheck.message);
      refreshUsage(usageCheck.user ?? user);
      return;
    }

    refreshUsage(usageCheck.user);

    const nextReport = analyzeContent({
      title,
      content,
      platform,
      contentType,
    });

    setReport(nextReport);
    setEditingId(null);
    setManualValues({});
    setNotice("风险报告已生成，可逐条确认修改建议。");
  }

  function handleSample(sample: (typeof sampleCases)[number]) {
    setTitle(sample.title);
    setContent(sample.content);
    setPlatform(sample.platform);
    setContentType(sample.contentType);
    setReport(null);
    setEditingId(null);
    setManualValues({});
    setNotice(`已填充${sample.label}，可以点击生成风险报告。`);
  }

  function handleClear() {
    setTitle("");
    setContent("");
    setPlatform("general");
    setContentType("ad-copy");
    setReport(null);
    setEditingId(null);
    setManualValues({});
    setNotice("内容已清空。");
  }

  function updateReviewItem(id: string, patch: Partial<ReviewItem>) {
    setReport((current) => {
      if (!current) return current;

      const reviewItems = current.reviewItems ?? createReviewItems(current);
      return {
        ...current,
        finalTitle: undefined,
        finalContent: undefined,
        reviewItems: reviewItems.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
      };
    });
  }

  function handleAccept(id: string) {
    updateReviewItem(id, { status: "accepted", editedText: undefined });
    setNotice("已接受该条建议。");
  }

  function handleIgnore(id: string) {
    updateReviewItem(id, { status: "ignored", editedText: undefined });
    setNotice("已忽略该条建议。");
  }

  function handleEditStart(item: ReviewItem) {
    setEditingId(item.id);
    setManualValues((current) => ({
      ...current,
      [item.id]: current[item.id] ?? item.editedText ?? item.suggestion,
    }));
    setNotice("请输入手动替代表达并确认。");
  }

  function handleEditValueChange(id: string, value: string) {
    setManualValues((current) => ({
      ...current,
      [id]: value,
    }));
  }

  function handleEditConfirm(id: string) {
    const editedText = manualValues[id]?.trim();
    if (!editedText) {
      setNotice("手动替代表达不能为空。");
      return;
    }

    updateReviewItem(id, { status: "edited", editedText });
    setEditingId(null);
    setNotice("已保存手动修改。");
  }

  function handleGenerateFinal() {
    if (!report) return;

    const reviewItems = report.reviewItems ?? createReviewItems(report);
    const finalDraft = applyReviewItemsToText({
      title: report.title,
      content: report.originalContent,
      reviewItems,
    });

    setReport({
      ...report,
      ...finalDraft,
      reviewItems,
    });
    setNotice("最终发布稿已生成。");
  }

  function handleSaveFinal() {
    if (!report) return;

    saveReport(report);
    setNotice("最终稿已保存到本地浏览器。");
  }

  function handleExportFinal() {
    if (!report) return;
    if (!planConfig?.canExportHtml) {
      setNotice("当前套餐暂不支持导出 HTML 报告，请在定价页模拟升级套餐。");
      return;
    }

    downloadReportHtml(report);
    setNotice("最终稿 HTML 报告已生成下载。");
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
    return <AuthRequired feature="单条内容检测" />;
  }

  const singleLimit = planConfig?.dailySingleLimit ?? 0;

  return (
    <div className="mt-8 grid gap-6">
      <section className="rounded-lg border border-line bg-white p-4 shadow-sm">
        <div className="grid gap-3 text-sm text-stone-600 sm:grid-cols-3">
          <p>
            当前套餐：
            <span className="font-semibold text-ink">{planConfig?.label}</span>
          </p>
          <p>
            今日已用次数：
            <span className="font-semibold text-ink">{todayUsage.single}</span>
          </p>
          <p>
            今日上限：
            <span className="font-semibold text-ink">{singleLimit}</span>
          </p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.92fr)]">
        <form className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <div className="grid gap-5">
          <label className="block">
            <span className="text-sm font-semibold text-ink">内容标题</span>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="请输入标题，例如：新品上市推广文案"
              className="mt-2 w-full rounded-md border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-stone-400 focus:border-teal focus:ring-2 focus:ring-teal/15"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-ink">
              正文/脚本/商品描述
            </span>
            <textarea
              rows={12}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="请粘贴需要发布前自查的正文、短视频脚本、商品描述或广告文案。"
              className="mt-2 w-full resize-y rounded-md border border-line bg-white px-4 py-3 text-sm leading-7 text-ink outline-none transition placeholder:text-stone-400 focus:border-teal focus:ring-2 focus:ring-teal/15"
            />
          </label>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">平台选择</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {platformOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                >
                  <input
                    type="radio"
                    name="platform"
                    value={option.value}
                    checked={platform === option.value}
                    onChange={() => setPlatform(option.value)}
                    className="h-4 w-4 accent-teal"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">
              内容类型选择
            </legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {contentTypeOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                >
                  <input
                    type="radio"
                    name="contentType"
                    value={option.value}
                    checked={contentType === option.value}
                    onChange={() => setContentType(option.value)}
                    className="h-4 w-4 accent-teal"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <p className="text-sm font-semibold text-ink">示例内容</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {sampleCases.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => handleSample(sample)}
                  className="rounded-md border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleAnalyze}
              className="rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
            >
              生成风险报告
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-md border border-line bg-mist px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              清空内容
            </button>
          </div>

          {notice ? (
            <p className="rounded-md bg-mist px-3 py-2 text-sm text-stone-600">
              {notice}
            </p>
          ) : null}
        </div>
      </form>

      <aside className="rounded-lg border border-line bg-white p-5 shadow-sm lg:sticky lg:top-28 lg:h-fit">
        <div className="mb-5 border-b border-line pb-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink">报告区</h2>
              <p className="mt-1 text-sm text-stone-500">发布前自查结果</p>
            </div>
            {hasReport ? <RiskBadge level={report!.overallRiskLevel} /> : null}
          </div>
        </div>
        <ReportPanel
          report={report}
          editingId={editingId}
          manualValues={manualValues}
          onAccept={handleAccept}
          onIgnore={handleIgnore}
          onEditStart={handleEditStart}
          onEditValueChange={handleEditValueChange}
          onEditConfirm={handleEditConfirm}
          onGenerateFinal={handleGenerateFinal}
          onSaveFinal={handleSaveFinal}
          onExportFinal={handleExportFinal}
          onCopy={handleCopy}
        />
        </aside>
      </div>

      <section className="rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        {complianceText}
      </section>
    </div>
  );
}
