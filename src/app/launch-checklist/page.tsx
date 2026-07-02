import type { Metadata } from "next";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "上线前自查清单",
};

const checklistSections = [
  {
    title: "功能检查",
    items: [
      "单条检测是否可用",
      "批量检测是否可用",
      "历史记录是否可用",
      "仪表盘是否可用",
      "内测申请是否可用",
      "商业验证看板是否可用",
    ],
  },
  {
    title: "合规检查",
    items: [
      "是否没有保证平台审核结果的表述",
      "是否没有法律承诺",
      "是否有免责声明",
      "是否说明本地规则检测局限",
    ],
  },
  {
    title: "部署检查",
    items: [
      "是否已运行类型检查",
      "是否已运行构建",
      "是否已配置 .gitignore",
      "是否没有上传 node_modules",
      "是否没有上传 .next",
    ],
  },
  {
    title: "商业验证检查",
    items: [
      "是否有申请内测入口",
      "是否有定价页",
      "是否能导出线索 CSV",
      "是否能导出商业验证报告",
    ],
  },
] as const;

export default function LaunchChecklistPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="上线准备"
        title="上线前自查清单"
        description="上传 GitHub 和部署 Vercel 前，建议按下面清单做最后一轮人工确认。"
      />

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {checklistSections.map((section) => (
          <article
            key={section.title}
            className="rounded-lg border border-line bg-white p-5 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-ink">{section.title}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-7 text-stone-600">
              {section.items.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-2.5 h-2 w-2 shrink-0 rounded-md bg-teal" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="mt-6 rounded-lg border border-amber-500/25 bg-amber-50 p-5 text-sm leading-7 text-stone-700">
        <p className="font-semibold text-ink">上线提示</p>
        <p className="mt-2">
          当前版本的数据主要保存在浏览器 localStorage 中，适合作为 MVP
          验证和演示。正式商业版可继续接入账号系统、数据库和团队权限。
        </p>
      </div>
    </section>
  );
}
