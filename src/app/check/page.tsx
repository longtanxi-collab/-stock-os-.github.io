import type { Metadata } from "next";
import { SectionHeading } from "@/components/section-heading";
import { CheckWorkbench } from "@/components/check-workbench";

export const metadata: Metadata = {
  title: "开始检测",
};

export default function CheckPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="检测工作台"
        title="生成风险报告"
        description="基于本地规则库进行发布前自查，报告仅作为风险提示和修改辅助，建议结合平台规则人工复核。"
      />
      <CheckWorkbench />
    </section>
  );
}
