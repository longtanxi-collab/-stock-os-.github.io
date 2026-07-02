import type { Metadata } from "next";
import { PricingPlans } from "@/components/pricing-plans";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "定价",
};

const faqs = [
  {
    question: "这个工具能替代平台审核吗？",
    answer:
      "不能。工具只做发布前风险自查和修改辅助，不替代平台审核。",
  },
  {
    question: "第一版是否接入 AI？",
    answer:
      "当前版本以本地规则为主，后续可接入 AI 改写和人工审核流程。",
  },
  {
    question: "数据会上传服务器吗？",
    answer:
      "当前 MVP 版本主要保存在本机浏览器，正式版可接入账号系统和数据库。",
  },
  {
    question: "适合哪些人？",
    answer:
      "适合高频发布内容的创作者、电商运营、短视频团队、直播团队和企业市场人员。",
  },
  {
    question: "不适合哪些用途？",
    answer:
      "不适合用来规避平台规则、发布违法违规内容、替代法律意见或平台审核。",
  },
] as const;

export default function PricingPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="定价"
        title="选择适合你的发布前风控流程"
        description="当前为 MVP 演示版本，暂未接入真实支付。登录后可在本地模拟切换 Starter 或 Pro 套餐。"
      />

      <PricingPlans />

      <div className="mt-6 rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        <p className="font-semibold text-ink">支付说明</p>
        <p className="mt-2">
          当前版本只用于验证试用、咨询和付费意愿，暂未接入真实支付。套餐状态仅保存在本机浏览器。
        </p>
      </div>

      <section className="mt-10">
        <SectionHeading eyebrow="FAQ" title="常见问题" />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {faqs.map((item) => (
            <article
              key={item.question}
              className="rounded-lg border border-line bg-white p-5 shadow-sm"
            >
              <h2 className="font-semibold text-ink">{item.question}</h2>
              <p className="mt-3 text-sm leading-7 text-stone-600">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-6 rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        本工具仅用于内容发布前风险自查和表达优化，不构成法律意见，不代表平台最终审核结果，不保证内容一定通过平台审核。
      </div>
    </section>
  );
}
