import Link from "next/link";

export function AuthRequired({ feature }: { feature: string }) {
  return (
    <div className="mt-8 rounded-lg border border-line bg-white p-8 text-center shadow-sm">
      <p className="text-lg font-semibold text-ink">请先登录</p>
      <p className="mx-auto mt-3 max-w-xl leading-7 text-stone-600">
        使用{feature}前需要先登录。当前版本使用邮箱和 localStorage
        模拟账号系统，不需要密码，也不会发送短信。
      </p>
      <Link
        href="/login"
        className="mt-6 inline-flex items-center justify-center rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
      >
        去登录
      </Link>
    </div>
  );
}

export function UpgradeRequired({
  title = "当前套餐暂不可用",
  description,
}: {
  title?: string;
  description: string;
}) {
  return (
    <div className="mt-8 rounded-lg border border-amber-500/25 bg-amber-50 p-8 text-center shadow-sm">
      <p className="text-lg font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-3 max-w-xl leading-7 text-stone-700">
        {description}
      </p>
      <Link
        href="/pricing"
        className="mt-6 inline-flex items-center justify-center rounded-md bg-teal px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
      >
        查看套餐
      </Link>
    </div>
  );
}
