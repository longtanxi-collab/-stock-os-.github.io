import type { Metadata } from "next";
import { SectionHeading } from "@/components/section-heading";
import { aboutSections, disclaimer } from "@/lib/content";

export const metadata: Metadata = {
  title: "关于",
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="关于"
        title="关于 Content Risk Guard"
        description="内容发布前风控助手面向创作者、电商和市场团队，帮助大家在发布前完成更结构化的内容风险自查。"
      />

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {aboutSections.map((section) => (
          <article
            key={section.title}
            className="rounded-lg border border-line bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-ink">{section.title}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-stone-600">
              {section.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-md bg-coral" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <section className="mt-6 rounded-lg border border-line bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-ink">
          我们为什么先做本地规则版？
        </h2>
        <p className="mt-3 text-sm leading-7 text-stone-600">
          第一版不急着接入复杂 AI
          和数据库，而是先验证高频内容发布者是否真的需要发布前风控流程。等确认需求后，再逐步接入
          AI 改写、团队协作、规则库更新和账号系统。
        </p>
      </section>

      <div className="mt-6 rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        <p className="font-semibold text-ink">免责声明</p>
        <p className="mt-2">{disclaimer}</p>
      </div>
    </section>
  );
}
