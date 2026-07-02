import type { Metadata } from "next";
import { DashboardPanel } from "@/components/dashboard-panel";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "风控仪表盘",
};

export default function DashboardPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="数据仪表盘"
        title="风控仪表盘"
        description="基于本地历史检测记录生成风险统计，帮助你了解内容发布前最常出现的风险类型。当前数据仅保存在本机浏览器，不上传服务器。"
      />
      <DashboardPanel />
    </section>
  );
}
