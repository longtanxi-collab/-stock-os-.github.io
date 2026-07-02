import type { Metadata } from "next";
import { BatchWorkbench } from "@/components/batch-workbench";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "批量检测",
};

export default function BatchPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="审核工作台"
        title="批量检测"
        description="一次性导入多条标题和正文，快速生成发布前风险概览。当前版本仅使用本地规则检测，不上传服务器，不构成法律意见。"
      />
      <BatchWorkbench />
    </section>
  );
}
