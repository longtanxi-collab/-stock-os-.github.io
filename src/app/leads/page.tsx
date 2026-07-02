import type { Metadata } from "next";
import { LeadsManager } from "@/components/leads-manager";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "内测申请记录",
};

export default function LeadsPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="线索管理"
        title="内测申请记录"
        description="当前记录仅保存在本机浏览器中，正式上线后可接入数据库、表单工具或 CRM。"
      />
      <LeadsManager />
    </section>
  );
}
