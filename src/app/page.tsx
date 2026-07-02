import Link from "next/link";
import { InfoCard } from "@/components/info-card";
import { SectionHeading } from "@/components/section-heading";
import { disclaimer, valueProps, workflowSteps } from "@/lib/content";

export default function HomePage() {
  const cardTones = ["teal", "coral", "amber", "teal", "coral"] as const;
  const userScenarios = [
    {
      title: "自媒体创作者",
      pain: "怕限流、怕敏感词、怕标题太夸张",
      href: "/check",
      cta: "开始检测",
    },
    {
      title: "电商卖家",
      pain: "怕功效词、广告词、授权表达踩线",
      href: "/batch",
      cta: "批量检测",
    },
    {
      title: "内容团队",
      pain: "多人审核混乱、历史记录难追踪",
      href: "/waitlist",
      cta: "申请内测",
    },
  ] as const;

  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-18">
          <div>
            <p className="mb-4 text-sm font-semibold text-teal">
              Content Risk Guard
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-ink sm:text-5xl">
              内容发布前风控助手
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-stone-600">
              在发布前检查文案、脚本和商品描述中的平台风险、夸大表达、敏感词和
              AI 生成内容标识风险。
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/check"
                className="inline-flex items-center justify-center rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
              >
                开始检测
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
              >
                查看定价
              </Link>
            </div>
          </div>

          <div className="rounded-lg border border-line bg-mist p-4 shadow-soft">
            <div className="rounded-md border border-line bg-white">
              <div className="border-b border-line px-5 py-4">
                <p className="text-sm font-semibold text-ink">风险报告预览</p>
                <p className="mt-1 text-xs text-stone-500">
                  发布前自查 · 本地规则 · 人工复核建议
                </p>
              </div>
              <div className="space-y-4 p-5">
                {[
                  ["夸大承诺风险", "建议弱化绝对效果表述", "高"],
                  ["AI 生成内容标识风险", "建议根据平台要求补充说明", "中"],
                  ["平台敏感表达风险", "建议检查引流和站外交易表达", "中"],
                ].map(([title, text, level]) => (
                  <div
                    key={title}
                    className="grid gap-3 border-b border-line pb-4 last:border-b-0 last:pb-0 sm:grid-cols-[1fr_auto]"
                  >
                    <div>
                      <p className="font-medium text-ink">{title}</p>
                      <p className="mt-1 text-sm text-stone-600">{text}</p>
                    </div>
                    <span className="h-fit rounded-md bg-coral/10 px-3 py-1 text-sm font-semibold text-coral">
                      {level}风险
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading
          eyebrow="核心能力"
          title="发布前先做一轮可解释的风险自查"
          description="第一版聚焦静态页面和产品骨架，后续可扩展本地规则检测、AI 改写建议、报告导出和团队流程。"
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {valueProps.map((item, index) => (
            <InfoCard
              key={item.title}
              title={item.title}
              description={item.description}
              tone={cardTones[index % cardTones.length]}
            />
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <SectionHeading
            eyebrow="使用流程"
            title="四步完成发布前检查"
            description="把散落在团队经验里的风险判断，先整理为可执行的发布前自查流程。"
          />
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {workflowSteps.map((step, index) => (
              <div
                key={step}
                className="rounded-lg border border-line bg-mist p-5"
              >
                <p className="text-sm font-semibold text-teal">
                  第{index + 1}步
                </p>
                <p className="mt-3 text-lg font-semibold text-ink">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading
          eyebrow="商业化验证"
          title="适合高频发布内容的人先用起来"
          description="如果你每周需要发布多条笔记、脚本、商品文案或广告素材，可以先用本地规则版做发布前自查，再根据团队需求升级到 Pro 或 Team。"
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {userScenarios.map((item) => (
            <article
              key={item.title}
              className="rounded-lg border border-line bg-white p-5 shadow-sm"
            >
              <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-stone-600">
                痛点：{item.pain}
              </p>
              <Link
                href={item.href}
                className="mt-5 inline-flex rounded-md border border-line bg-mist px-4 py-2 text-sm font-semibold text-ink transition hover:bg-white focus:outline-none focus:ring-2 focus:ring-teal/30"
              >
                {item.cta}
              </Link>
            </article>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/check"
            className="inline-flex items-center justify-center rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
          >
            免费体验
          </Link>
          <Link
            href="/waitlist"
            className="inline-flex items-center justify-center rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-mist focus:outline-none focus:ring-2 focus:ring-teal/30"
          >
            申请内测
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
          <p className="font-semibold text-ink">免责声明</p>
          <p className="mt-2">{disclaimer}</p>
        </div>
      </section>
    </>
  );
}
