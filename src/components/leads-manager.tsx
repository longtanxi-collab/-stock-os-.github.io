"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  clearLeads,
  deleteLead,
  exportLeadsToCsv,
  getLeads,
} from "@/lib/leadStorage";
import type { WaitlistLead } from "@/types/lead";

const contactTypeLabels = {
  wechat: "微信",
  email: "邮箱",
  phone: "手机号",
} as const;

function formatDate(value: string) {
  return new Date(value).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function productAdvice(lead: WaitlistLead) {
  const advice: string[] = [];

  if (lead.weeklyVolume === "1-5条") {
    advice.push("内容量较轻，适合 Free / Starter 版本先试用。");
  } else if (lead.weeklyVolume === "6-20条") {
    advice.push("内容发布频率较高，适合 Pro 版本。");
  } else {
    advice.push("内容量较大，适合 Team 版本或团队审核流程。");
  }

  if (lead.painPoints.includes("团队审核效率低")) {
    advice.push("痛点涉及团队协作，适合后续团队审核流版本。");
  }

  if (lead.painPoints.includes("怕素材侵权")) {
    advice.push("痛点涉及素材来源，后续可接入版权风险模块。");
  }

  return advice;
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-line bg-white p-8 text-center shadow-sm">
      <p className="text-lg font-semibold text-ink">暂无内测申请记录</p>
      <p className="mx-auto mt-3 max-w-xl leading-7 text-stone-600">
        提交等候名单后，记录会保存在本机浏览器中，方便你验证潜在客户线索。
      </p>
      <Link
        href="/waitlist"
        className="mt-6 inline-flex items-center justify-center rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
      >
        去提交申请
      </Link>
    </div>
  );
}

function LeadDetail({ lead }: { lead: WaitlistLead }) {
  return (
    <aside className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <div className="border-b border-line pb-4">
        <p className="text-sm text-stone-500">当前查看</p>
        <h2 className="mt-1 text-lg font-semibold text-ink">{lead.name}</h2>
        <p className="mt-1 text-sm text-stone-500">
          {formatDate(lead.createdAt)}
        </p>
      </div>

      <div className="mt-5 grid gap-5">
        <section>
          <h3 className="text-sm font-semibold text-ink">完整痛点</h3>
          {lead.painPoints.length > 0 ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {lead.painPoints.map((point) => (
                <span
                  key={point}
                  className="rounded-md border border-line bg-mist px-3 py-1.5 text-sm text-stone-700"
                >
                  {point}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 rounded-md bg-mist p-4 text-sm text-stone-600">
              暂未选择痛点。
            </p>
          )}
        </section>

        <section>
          <h3 className="text-sm font-semibold text-ink">补充说明</h3>
          <p className="mt-3 whitespace-pre-wrap rounded-md bg-mist p-4 text-sm leading-7 text-stone-600">
            {lead.note || "暂无补充说明。"}
          </p>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-ink">适合的产品方案建议</h3>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-stone-600">
            {productAdvice(lead).map((item) => (
              <li key={item} className="rounded-md bg-mist px-3 py-2">
                {item}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </aside>
  );
}

export function LeadsManager() {
  const [leads, setLeads] = useState<WaitlistLead[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const storedLeads = getLeads();
    setLeads(storedLeads);
    setSelectedId(storedLeads[0]?.id ?? null);
  }, []);

  const selectedLead = useMemo(
    () => leads.find((lead) => lead.id === selectedId) ?? null,
    [leads, selectedId],
  );

  function refreshLeads(nextSelectedId?: string | null) {
    const nextLeads = getLeads();
    setLeads(nextLeads);
    setSelectedId(nextSelectedId ?? nextLeads[0]?.id ?? null);
  }

  function handleDelete(id: string) {
    deleteLead(id);
    refreshLeads(selectedId === id ? null : selectedId);
    setNotice("申请记录已删除。");
  }

  function handleClearAll() {
    const confirmed = window.confirm("确定要清空全部内测申请记录吗？");
    if (!confirmed) return;

    clearLeads();
    setLeads([]);
    setSelectedId(null);
    setNotice("全部申请记录已清空。");
  }

  function handleExportCsv() {
    if (leads.length === 0) {
      setNotice("暂无可导出的申请记录。");
      return;
    }

    exportLeadsToCsv(leads);
    setNotice("CSV 文件已生成下载。");
  }

  if (leads.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-7 text-stone-600">
          当前记录仅保存在本机浏览器中，正式上线后可接入数据库、表单工具或
          CRM。
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="rounded-md bg-teal px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
          >
            导出 CSV
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="rounded-md border border-coral/30 bg-coral/10 px-4 py-2 text-sm font-semibold text-coral transition hover:bg-coral/15 focus:outline-none focus:ring-2 focus:ring-coral/25"
          >
            清空全部
          </button>
        </div>
      </div>

      {notice ? (
        <p className="rounded-md bg-mist px-3 py-2 text-sm text-stone-600">
          {notice}
        </p>
      ) : null}

      <section className="overflow-x-auto rounded-lg border border-line bg-white shadow-sm">
        <table className="min-w-full divide-y divide-line text-left text-sm">
          <thead className="bg-mist text-ink">
            <tr>
              <th className="px-3 py-2 font-semibold">提交时间</th>
              <th className="px-3 py-2 font-semibold">姓名</th>
              <th className="px-3 py-2 font-semibold">联系方式</th>
              <th className="px-3 py-2 font-semibold">身份类型</th>
              <th className="px-3 py-2 font-semibold">主要平台</th>
              <th className="px-3 py-2 font-semibold">每周内容量</th>
              <th className="px-3 py-2 font-semibold">付费意愿</th>
              <th className="px-3 py-2 font-semibold">痛点数量</th>
              <th className="px-3 py-2 font-semibold">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line bg-white text-stone-600">
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td className="min-w-36 px-3 py-3 align-top">
                  {formatDate(lead.createdAt)}
                </td>
                <td className="min-w-28 px-3 py-3 align-top font-semibold text-ink">
                  {lead.name}
                </td>
                <td className="min-w-44 px-3 py-3 align-top">
                  {contactTypeLabels[lead.contactType]}：{lead.contact}
                </td>
                <td className="px-3 py-3 align-top">{lead.userType}</td>
                <td className="min-w-40 px-3 py-3 align-top">
                  {lead.platforms.join("、")}
                </td>
                <td className="px-3 py-3 align-top">{lead.weeklyVolume}</td>
                <td className="min-w-36 px-3 py-3 align-top">
                  {lead.willingnessToPay}
                </td>
                <td className="px-3 py-3 align-top">
                  {lead.painPoints.length}
                </td>
                <td className="min-w-36 px-3 py-3 align-top">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedId(lead.id)}
                      className="rounded-md bg-teal px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
                    >
                      查看详情
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(lead.id)}
                      className="rounded-md border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
                    >
                      删除
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {selectedLead ? <LeadDetail lead={selectedLead} /> : null}
    </div>
  );
}
