"use client";

import { useEffect, useMemo, useState } from "react";
import { AuthRequired } from "@/components/auth-required";
import {
  consumeUsage,
  getCurrentUser,
  getPlanConfig,
  getTodayUsage,
} from "@/lib/accountStorage";
import { analyzeBatchContent } from "@/lib/batchAnalyzer";
import { downloadBatchReportHtml } from "@/lib/batchReportExport";
import { downloadReportHtml } from "@/lib/reportExport";
import { saveReport, saveReports } from "@/lib/reportStorage";
import {
  contentTypeLabels,
  contentTypeOptions,
  platformLabels,
  platformOptions,
  riskLevelLabels,
} from "@/lib/riskLabels";
import type { SaaSUser, UsageCounter } from "@/types/account";
import type { ContentType, Platform, RiskLevel, RiskReport } from "@/types/risk";

const complianceText =
  "本工具仅用于内容发布前风险自查和表达优化，不构成法律意见，不代表平台最终审核结果，不保证内容一定通过平台审核。";

const batchSample = `标题：虚构小红书种草笔记：全网最值得参考的日常方案
正文：这是虚构内容示例。这个方法100%有效，想要资料可以加微信领取，发布前建议人工复核。

标题：虚构抖音直播话术：今晚限时福利
正文：今晚限时活动，想要下单可以私下付款，我们会保证成功完成服务。

标题：虚构商品详情页：日常护理体验装
正文：这是一段虚构商品详情页。页面写到可以根治不适，无副作用，并声称官方授权。

标题：虚构金融内容：市场观察学习笔记
正文：这是一段虚构金融学习文案，包含稳赚、保本、必涨、跟着买等表达，还写到全网最稳的复盘、保证成功和加群领取，仅用于测试风险提示。

标题：普通文章：内容团队发布前复盘
正文：这是一篇普通文章示例，主要记录选题、排版和发布前检查流程，提醒团队结合平台规则进行人工复核。`;

const levelClassName: Record<RiskLevel, string> = {
  low: "border-teal/25 bg-teal/10 text-teal",
  medium: "border-amber-500/25 bg-amber-50 text-amber-700",
  high: "border-coral/25 bg-coral/10 text-coral",
};

const suggestedStatusLabels: Record<RiskLevel, string> = {
  high: "建议修改后再发布",
  medium: "建议人工复核",
  low: "暂未发现明显风险",
};

function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${levelClassName[level]}`}
    >
      {riskLevelLabels[level]}
    </span>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ReportDetail({ report }: { report: RiskReport }) {
  const rewrittenTitle = report.rewrittenTitle ?? report.title;
  const rewrittenContent = report.rewrittenContent ?? report.originalContent;

  return (
    <aside className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div>
          <p className="text-sm text-stone-500">当前查看</p>
          <h2 className="mt-1 text-lg font-semibold text-ink">
            {report.title}
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            {formatDate(report.createdAt)}
          </p>
        </div>
        <RiskBadge level={report.overallRiskLevel} />
      </div>

      <div className="mt-5 grid gap-5">
        <section>
          <h3 className="text-sm font-semibold text-ink">风险问题</h3>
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
            <p className="mt-3 rounded-md bg-mist p-4 text-sm leading-7 text-stone-600">
              暂未命中本地规则风险，仍建议结合平台规则人工复核。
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
          <h3 className="text-sm font-semibold text-ink">优化稿</h3>
          <div className="mt-3 grid gap-3">
            <div className="rounded-md border border-teal/25 bg-teal/5 p-4">
              <p className="text-xs font-semibold text-teal">优化后标题</p>
              <p className="mt-2 text-sm font-semibold leading-7 text-ink">
                {rewrittenTitle || "暂无标题。"}
              </p>
            </div>
            <div className="rounded-md border border-teal/25 bg-teal/5 p-4">
              <p className="text-xs font-semibold text-teal">优化后正文</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-stone-700">
                {rewrittenContent || "暂无正文内容。"}
              </p>
            </div>
          </div>
        </section>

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

        <div className="rounded-md border border-amber-500/25 bg-amber-50 p-4 text-sm leading-7 text-stone-700">
          {report.disclaimer}
        </div>
      </div>
    </aside>
  );
}

export function BatchWorkbench() {
  const [user, setUser] = useState<SaaSUser | null>(null);
  const [todayUsage, setTodayUsage] = useState<UsageCounter>({
    single: 0,
    batch: 0,
  });
  const [rawText, setRawText] = useState("");
  const [platform, setPlatform] = useState<Platform>("general");
  const [contentType, setContentType] = useState<ContentType>("note");
  const [reports, setReports] = useState<RiskReport[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const selectedReport = useMemo(
    () => reports.find((report) => report.id === selectedId) ?? null,
    [reports, selectedId],
  );

  const counts = useMemo(
    () => ({
      high: reports.filter((report) => report.overallRiskLevel === "high")
        .length,
      medium: reports.filter((report) => report.overallRiskLevel === "medium")
        .length,
      low: reports.filter((report) => report.overallRiskLevel === "low").length,
    }),
    [reports],
  );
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

  function handleFillSample() {
    setRawText(batchSample);
    setReports([]);
    setWarnings([]);
    setSelectedId(null);
    setNotice("已填充批量示例，可以开始批量检测。");
  }

  function handleAnalyze() {
    const usageCheck = consumeUsage("batch");
    if (!usageCheck.allowed) {
      setNotice(usageCheck.message);
      refreshUsage(usageCheck.user ?? user);
      return;
    }

    refreshUsage(usageCheck.user);

    const result = analyzeBatchContent({
      rawText,
      platform,
      contentType,
    });

    setReports(result.reports);
    setWarnings(result.warnings);
    setSelectedId(result.reports[0]?.id ?? null);
    setNotice(
      result.reports.length > 0
        ? `已生成 ${result.reports.length} 条风险检测结果。`
        : "暂未生成检测结果。",
    );
  }

  function handleSaveAll() {
    if (reports.length === 0) {
      setNotice("暂无可保存的批量报告。");
      return;
    }

    saveReports(reports);
    setNotice("已保存到历史记录。");
  }

  function handleSaveOne(report: RiskReport) {
    saveReport(report);
    setNotice(`《${report.title}》已保存到历史记录。`);
  }

  function handleExportOne(report: RiskReport) {
    if (!planConfig?.canExportHtml) {
      setNotice("当前套餐暂不支持导出 HTML 报告，请在定价页模拟升级套餐。");
      return;
    }

    downloadReportHtml(report);
    setNotice(`《${report.title}》HTML 报告已生成下载。`);
  }

  function handleExportBatch() {
    if (reports.length === 0) {
      setNotice("暂无可导出的批量报告。");
      return;
    }
    if (!planConfig?.canExportHtml) {
      setNotice("当前套餐暂不支持导出 HTML 报告，请在定价页模拟升级套餐。");
      return;
    }

    downloadBatchReportHtml(reports, platform, contentType);
    setNotice("批量 HTML 报告已生成下载。");
  }

  if (!user) {
    return <AuthRequired feature="批量检测" />;
  }

  const batchLimit = planConfig?.dailyBatchLimit ?? 0;

  return (
    <div className="mt-8 grid gap-6">
      <section className="rounded-lg border border-line bg-white p-4 shadow-sm">
        <div className="grid gap-3 text-sm text-stone-600 sm:grid-cols-3">
          <p>
            当前套餐：
            <span className="font-semibold text-ink">{planConfig?.label}</span>
          </p>
          <p>
            今日批量已用：
            <span className="font-semibold text-ink">{todayUsage.batch}</span>
          </p>
          <p>
            今日批量上限：
            <span className="font-semibold text-ink">{batchLimit}</span>
          </p>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
        <div className="grid gap-5">
          <div className="rounded-md border border-amber-500/25 bg-amber-50 p-4 text-sm leading-7 text-stone-700">
            一次性导入多条标题和正文，快速生成发布前风险概览。当前版本仅使用本地规则检测，不上传服务器，不构成法律意见。
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <fieldset>
              <legend className="text-sm font-semibold text-ink">
                平台选择
              </legend>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {platformOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                  >
                    <input
                      type="radio"
                      name="batch-platform"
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
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {contentTypeOptions.map((option) => (
                  <label
                    key={option.value}
                    className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                  >
                    <input
                      type="radio"
                      name="batch-content-type"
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
          </div>

          <label className="block">
            <span className="text-sm font-semibold text-ink">
              批量输入内容
            </span>
            <textarea
              rows={16}
              value={rawText}
              onChange={(event) => setRawText(event.target.value)}
              placeholder={`标题：这里是标题1
正文：这里是正文1

标题：这里是标题2
正文：这里是正文2

标题：这里是标题3
正文：这里是正文3`}
              className="mt-2 w-full resize-y rounded-md border border-line bg-white px-4 py-3 text-sm leading-7 text-ink outline-none transition placeholder:text-stone-400 focus:border-teal focus:ring-2 focus:ring-teal/15"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={handleFillSample}
              className="rounded-md border border-line bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              填充批量示例
            </button>
            <button
              type="button"
              onClick={handleAnalyze}
              className="rounded-md bg-teal px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
            >
              开始批量检测
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              className="rounded-md border border-teal/25 bg-teal/10 px-4 py-3 text-sm font-semibold text-teal transition hover:bg-teal/15 focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              保存全部报告
            </button>
            <button
              type="button"
              onClick={handleExportBatch}
              className="rounded-md border border-line bg-mist px-4 py-3 text-sm font-semibold text-stone-700 transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal/30"
            >
              导出批量 HTML 报告
            </button>
          </div>

          {warnings.length > 0 ? (
            <div className="rounded-md border border-amber-500/25 bg-amber-50 p-4 text-sm leading-7 text-stone-700">
              {warnings.map((warning) => (
                <p key={warning}>{warning}</p>
              ))}
            </div>
          ) : null}

          {notice ? (
            <p className="rounded-md bg-mist px-3 py-2 text-sm text-stone-600">
              {notice}
            </p>
          ) : null}
        </div>
      </section>

      {reports.length > 0 ? (
        <section className="rounded-lg border border-line bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-ink">检测结果表格</h2>
              <p className="mt-1 text-sm text-stone-500">
                共 {reports.length} 条，高风险 {counts.high} 条，中风险{" "}
                {counts.medium} 条，低风险 {counts.low} 条。
              </p>
            </div>
            <p className="text-sm text-stone-500">
              {platformLabels[platform]} · {contentTypeLabels[contentType]}
            </p>
          </div>

          <div className="mt-5 overflow-x-auto rounded-md border border-line">
            <table className="min-w-full divide-y divide-line text-left text-sm">
              <thead className="bg-mist text-ink">
                <tr>
                  <th className="px-3 py-2 font-semibold">序号</th>
                  <th className="px-3 py-2 font-semibold">标题</th>
                  <th className="px-3 py-2 font-semibold">平台</th>
                  <th className="px-3 py-2 font-semibold">内容类型</th>
                  <th className="px-3 py-2 font-semibold">风险等级</th>
                  <th className="px-3 py-2 font-semibold">风险分数</th>
                  <th className="px-3 py-2 font-semibold">问题数量</th>
                  <th className="px-3 py-2 font-semibold">建议处理状态</th>
                  <th className="px-3 py-2 font-semibold">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line bg-white text-stone-600">
                {reports.map((report, index) => (
                  <tr key={report.id}>
                    <td className="px-3 py-3 align-top">{index + 1}</td>
                    <td className="min-w-56 px-3 py-3 align-top font-semibold text-ink">
                      {report.title}
                    </td>
                    <td className="px-3 py-3 align-top">
                      {platformLabels[report.platform]}
                    </td>
                    <td className="px-3 py-3 align-top">
                      {contentTypeLabels[report.contentType]}
                    </td>
                    <td className="px-3 py-3 align-top">
                      <RiskBadge level={report.overallRiskLevel} />
                    </td>
                    <td className="px-3 py-3 align-top font-semibold text-ink">
                      {report.score}
                    </td>
                    <td className="px-3 py-3 align-top">
                      {report.issues.length}
                    </td>
                    <td className="min-w-40 px-3 py-3 align-top">
                      {suggestedStatusLabels[report.overallRiskLevel]}
                    </td>
                    <td className="min-w-48 px-3 py-3 align-top">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedId(report.id)}
                          className="rounded-md bg-teal px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
                        >
                          查看详情
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveOne(report)}
                          className="rounded-md border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
                        >
                          保存报告
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportOne(report)}
                          className="rounded-md border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
                        >
                          导出单条报告
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {selectedReport ? <ReportDetail report={selectedReport} /> : null}

      <section className="rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        <p className="font-semibold text-ink">免责声明</p>
        <p className="mt-2">{complianceText}</p>
      </section>
    </div>
  );
}
