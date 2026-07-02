"use client";

import Link from "next/link";
import { useState } from "react";
import { saveLead } from "@/lib/leadStorage";
import type {
  ContactType,
  UserType,
  WaitlistLead,
  WeeklyVolume,
  WillingnessToPay,
} from "@/types/lead";

const contactTypeLabels: Record<ContactType, string> = {
  wechat: "微信",
  email: "邮箱",
  phone: "手机号",
};

const userTypes: UserType[] = [
  "自媒体创作者",
  "电商卖家",
  "短视频运营",
  "直播运营",
  "企业市场部",
  "MCN / 代运营",
  "其他",
];

const platformOptions = [
  "小红书",
  "抖音",
  "视频号",
  "淘宝/天猫",
  "Amazon",
  "公众号",
  "其他",
] as const;

const weeklyVolumes: WeeklyVolume[] = [
  "1-5条",
  "6-20条",
  "21-50条",
  "50条以上",
];

const painPointOptions = [
  "怕违规限流",
  "怕广告法风险",
  "怕医疗/功效词踩线",
  "怕金融/收益承诺踩线",
  "怕素材侵权",
  "怕 AI 生成内容标识不规范",
  "团队审核效率低",
  "不知道平台规则怎么改",
] as const;

const willingnessOptions: WillingnessToPay[] = [
  "暂时不付费，只想试用",
  "¥19-39/月",
  "¥49-99/月",
  "¥199/月以上",
  "按团队账号付费",
];

function createLeadId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `lead-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toggleValue(values: string[], value: string) {
  if (values.includes(value)) {
    return values.filter((item) => item !== value);
  }

  return [...values, value];
}

export function WaitlistForm() {
  const [name, setName] = useState("");
  const [contactType, setContactType] = useState<ContactType>("wechat");
  const [contact, setContact] = useState("");
  const [userType, setUserType] = useState<UserType>("自媒体创作者");
  const [platforms, setPlatforms] = useState<string[]>(["小红书"]);
  const [weeklyVolume, setWeeklyVolume] = useState<WeeklyVolume>("1-5条");
  const [painPoints, setPainPoints] = useState<string[]>([]);
  const [willingnessToPay, setWillingnessToPay] =
    useState<WillingnessToPay>("暂时不付费，只想试用");
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");

  function resetForm() {
    setName("");
    setContactType("wechat");
    setContact("");
    setUserType("自媒体创作者");
    setPlatforms(["小红书"]);
    setWeeklyVolume("1-5条");
    setPainPoints([]);
    setWillingnessToPay("暂时不付费，只想试用");
    setNote("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setNotice("请填写姓名或昵称。");
      return;
    }

    if (!contact.trim()) {
      setNotice("请至少填写一种联系方式。");
      return;
    }

    if (platforms.length === 0) {
      setNotice("请至少选择一个主要发布平台。");
      return;
    }

    const lead: WaitlistLead = {
      id: createLeadId(),
      createdAt: new Date().toISOString(),
      name: name.trim(),
      contact: contact.trim(),
      contactType,
      userType,
      platforms,
      weeklyVolume,
      painPoints,
      willingnessToPay,
      note: note.trim(),
    };

    saveLead(lead);
    setNotice(
      "已收到你的内测申请。当前版本仅保存到本机浏览器，正式上线后可接入数据库或表单服务。",
    );
    resetForm();
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <form
        onSubmit={handleSubmit}
        className="rounded-lg border border-line bg-white p-5 shadow-sm"
      >
        <div className="grid gap-5">
          <label className="block">
            <span className="text-sm font-semibold text-ink">姓名 / 昵称</span>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="例如：小陈运营"
              className="mt-2 w-full rounded-md border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-stone-400 focus:border-teal focus:ring-2 focus:ring-teal/15"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
            <label className="block">
              <span className="text-sm font-semibold text-ink">联系方式类型</span>
              <select
                value={contactType}
                onChange={(event) =>
                  setContactType(event.target.value as ContactType)
                }
                className="mt-2 w-full rounded-md border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/15"
              >
                {Object.entries(contactTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-ink">联系方式</span>
              <input
                type="text"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                placeholder="微信、邮箱或手机号填写一种即可"
                className="mt-2 w-full rounded-md border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-stone-400 focus:border-teal focus:ring-2 focus:ring-teal/15"
              />
            </label>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">身份类型</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {userTypes.map((option) => (
                <label
                  key={option}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                >
                  <input
                    type="radio"
                    name="userType"
                    value={option}
                    checked={userType === option}
                    onChange={() => setUserType(option)}
                    className="h-4 w-4 accent-teal"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">
              主要发布平台
            </legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {platformOptions.map((option) => (
                <label
                  key={option}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                >
                  <input
                    type="checkbox"
                    checked={platforms.includes(option)}
                    onChange={() =>
                      setPlatforms((current) => toggleValue(current, option))
                    }
                    className="h-4 w-4 accent-teal"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">
              每周发布内容数量
            </legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {weeklyVolumes.map((option) => (
                <label
                  key={option}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                >
                  <input
                    type="radio"
                    name="weeklyVolume"
                    value={option}
                    checked={weeklyVolume === option}
                    onChange={() => setWeeklyVolume(option)}
                    className="h-4 w-4 accent-teal"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">
              最大痛点（可多选）
            </legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {painPointOptions.map((option) => (
                <label
                  key={option}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                >
                  <input
                    type="checkbox"
                    checked={painPoints.includes(option)}
                    onChange={() =>
                      setPainPoints((current) => toggleValue(current, option))
                    }
                    className="h-4 w-4 accent-teal"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-ink">
              愿意为此工具支付的价格
            </legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {willingnessOptions.map((option) => (
                <label
                  key={option}
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-md border border-line bg-mist px-3 py-2 text-sm text-stone-700 transition hover:border-teal/45 hover:bg-white"
                >
                  <input
                    type="radio"
                    name="willingnessToPay"
                    value={option}
                    checked={willingnessToPay === option}
                    onChange={() => setWillingnessToPay(option)}
                    className="h-4 w-4 accent-teal"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="text-sm font-semibold text-ink">补充说明</span>
            <textarea
              rows={5}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="可以写下你目前的审核流程、最常遇到的内容风险或希望优先支持的功能。"
              className="mt-2 w-full resize-y rounded-md border border-line bg-white px-4 py-3 text-sm leading-7 text-ink outline-none transition placeholder:text-stone-400 focus:border-teal focus:ring-2 focus:ring-teal/15"
            />
          </label>

          <button
            type="submit"
            className="rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
          >
            提交内测申请
          </button>

          {notice ? (
            <p className="rounded-md bg-mist px-3 py-2 text-sm leading-7 text-stone-600">
              {notice}
            </p>
          ) : null}
        </div>
      </form>

      <aside className="h-fit rounded-lg border border-line bg-white p-5 shadow-sm lg:sticky lg:top-28">
        <h2 className="text-lg font-semibold text-ink">当前版本说明</h2>
        <div className="mt-4 space-y-3 text-sm leading-7 text-stone-600">
          <p>申请信息只会保存在本机浏览器 localStorage 中。</p>
          <p>这里用于验证试用、咨询和付费意愿，暂未接入真实支付。</p>
          <p>正式上线后可接入数据库、表单服务、账号系统或 CRM。</p>
        </div>
        <Link
          href="/leads"
          className="mt-5 inline-flex text-sm font-semibold text-teal transition hover:text-teal/80"
        >
          查看本地申请记录
        </Link>
      </aside>
    </div>
  );
}
