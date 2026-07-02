import type { Metadata } from "next";
import { SectionHeading } from "@/components/section-heading";
import { WaitlistForm } from "@/components/waitlist-form";

export const metadata: Metadata = {
  title: "申请体验内容风控助手",
};

export default function WaitlistPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="申请内测"
        title="申请体验内容风控助手"
        description="如果你是自媒体创作者、电商运营、短视频团队、直播团队或企业市场人员，可以提交需求，我们会优先邀请适合的用户体验内测版本。"
      />
      <WaitlistForm />
    </section>
  );
}
