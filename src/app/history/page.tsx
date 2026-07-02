import type { Metadata } from "next";
import { HistoryRecords } from "@/components/history-records";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "历史检测记录",
};

export default function HistoryPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="历史记录"
        title="历史检测记录"
        description="查看保存在本地浏览器中的最近检测报告，当前版本不会上传服务器。"
      />
      <HistoryRecords />
    </section>
  );
}
