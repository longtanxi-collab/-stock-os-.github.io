import { appName, disclaimer } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-stone-600 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="font-semibold text-ink">{appName}</p>
          <p className="mt-1">内容发布前风控助手</p>
        </div>
        <p className="max-w-3xl leading-6">{disclaimer}</p>
      </div>
    </footer>
  );
}
