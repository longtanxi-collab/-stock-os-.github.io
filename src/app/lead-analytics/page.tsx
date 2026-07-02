import type { Metadata } from "next";
import { LeadAnalyticsPanel } from "@/components/lead-analytics-panel";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "商业验证看板",
};

export default function LeadAnalyticsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="商业验证"
        title="商业验证看板"
        description="基于本地内测申请记录，观察用户身份、主要平台、痛点和付费意愿。当前数据仅保存在本机浏览器。"
      />
      <LeadAnalyticsPanel />
    </section>
  );
}
