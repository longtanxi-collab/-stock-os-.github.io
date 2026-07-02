import type { Metadata } from "next";
import { SectionHeading } from "@/components/section-heading";
import { ruleCards } from "@/lib/riskRules";
import { platformRuleCards } from "@/lib/platformRules";

export const metadata: Metadata = {
  title: "规则库",
};

export default function RulesPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="规则库"
        title="第一版覆盖的风险类型"
        description="第一版采用本地规则检测，不代表平台最终审核结果。以下内容仅作为风险提示和修改方向，不作具体法律结论。"
      />

      <div className="mt-6 grid gap-4 rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700 md:grid-cols-2">
        <p>
          当前检测方式：本地关键词和基础条件判断，所有检测均在浏览器本地完成，不调用外部 API。
        </p>
        <p>
          后续可接入 AI 改写建议、团队审核流程和报告归档能力，但仍需要结合平台规则人工复核。
        </p>
      </div>

      <p className="mt-4 rounded-lg border border-line bg-white p-5 text-sm leading-7 text-stone-600 shadow-sm">
        当前版本采用本地规则匹配和保守改写，不代表平台最终审核结果。系统不会自动判断内容一定违规，只会提示可能需要人工复核的风险表达。
      </p>

      <div className="mt-10">
        <SectionHeading
          eyebrow="平台差异化规则"
          title="不同平台的重点关注方向"
          description="以下规则仅用于本地风险提示，帮助用户发现可能需要人工复核的表达，不代表平台最终审核结果。"
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {platformRuleCards.map((rule) => (
            <article
              key={rule.platform}
              className="rounded-lg border border-line bg-white p-5 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-ink">
                {rule.platform}
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-stone-600">
                <div>
                  <p className="font-semibold text-ink">重点关注风险</p>
                  <p className="mt-1">{rule.focus}</p>
                </div>
                <div>
                  <p className="font-semibold text-ink">示例表达</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {rule.examples.map((example) => (
                      <span
                        key={example}
                        className="rounded-md border border-line bg-mist px-2.5 py-1 text-xs text-stone-700"
                      >
                        {example}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-semibold text-ink">修改方向</p>
                  <p className="mt-1">{rule.suggestion}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {ruleCards.map((rule) => (
          <article
            key={rule.title}
            className="rounded-lg border border-line bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-ink">{rule.title}</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-stone-600">
              <div>
                <p className="font-semibold text-ink">风险说明</p>
                <p className="mt-1">{rule.description}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">常见触发表达</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {rule.keywords.map((example) => (
                    <span
                      key={example}
                      className="rounded-md border border-line bg-mist px-2.5 py-1 text-xs text-stone-700"
                    >
                      {example}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-semibold text-ink">修改方向</p>
                <p className="mt-1">{rule.suggestion}</p>
              </div>
              <div>
                <p className="font-semibold text-ink">当前检测方式</p>
                <p className="mt-1">{rule.detectionMethod}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
