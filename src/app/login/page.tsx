import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "登录",
};

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <SectionHeading
        eyebrow="模拟登录"
        title="登录 Content Risk Guard"
        description="输入邮箱即可登录。当前版本使用 localStorage 模拟账号、套餐和使用次数，不接入真实短信、密码或支付系统。"
      />
      <LoginForm />
    </section>
  );
}
