"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  authChangeEvent,
  getCurrentUser,
  getPlanConfig,
  logoutUser,
} from "@/lib/accountStorage";
import { appName, appNameCn, moreNavItems, navItems } from "@/lib/content";
import type { SaaSUser } from "@/types/account";

export function SiteHeader() {
  const [user, setUser] = useState<SaaSUser | null>(null);

  useEffect(() => {
    function syncUser() {
      setUser(getCurrentUser());
    }

    syncUser();
    window.addEventListener(authChangeEvent, syncUser);
    window.addEventListener("storage", syncUser);

    return () => {
      window.removeEventListener(authChangeEvent, syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  function handleLogout() {
    logoutUser();
    setUser(null);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-ink text-sm font-semibold text-white">
            CR
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink">
              {appNameCn}
            </span>
            <span className="block text-xs text-stone-500">{appName}</span>
          </span>
        </Link>

        <nav aria-label="主导航" className="flex flex-wrap gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-mist hover:text-ink focus:outline-none focus:ring-2 focus:ring-teal/40"
            >
              {item.label}
            </Link>
          ))}
          <details className="group relative">
            <summary className="list-none rounded-md px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-mist hover:text-ink focus:outline-none focus:ring-2 focus:ring-teal/40">
              更多
            </summary>
            <div className="absolute right-0 z-50 mt-2 grid min-w-40 gap-1 rounded-lg border border-line bg-white p-2 shadow-soft">
              {moreNavItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium text-stone-600 transition hover:bg-mist hover:text-ink focus:outline-none focus:ring-2 focus:ring-teal/40"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </details>
          {user ? (
            <div className="flex flex-wrap items-center gap-2 rounded-md bg-mist px-3 py-2 text-xs text-stone-600">
              <span className="font-semibold text-ink">{user.email}</span>
              <span>{getPlanConfig(user.plan).label}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="font-semibold text-teal transition hover:text-teal/80"
              >
                退出登录
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-md bg-teal px-3 py-2 text-sm font-medium text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
            >
              登录
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
