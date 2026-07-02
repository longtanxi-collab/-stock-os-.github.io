import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { appName, appNameCn } from "@/lib/content";

export const metadata: Metadata = {
  title: {
    default: `${appNameCn} | ${appName}`,
    template: `%s | ${appName}`,
  },
  description:
    "面向创作者、电商卖家和市场团队的内容发布前风险自查工具。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen antialiased">
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
