"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  getCurrentUser,
  getPlanConfig,
  setCurrentPlan,
} from "@/lib/accountStorage";
import { pricingPlans } from "@/lib/content";
import type { PlanId, SaaSUser } from "@/types/account";

const planIdByName: Record<string, PlanId | null> = {
  Free: "free",
  Starter: "starter",
  Pro: "pro",
  Team: null,
};

export function PricingPlans() {
  const [user, setUser] = useState<SaaSUser | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  function handlePlanClick(planName: string) {
    const planId = planIdByName[planName];

    if (!planId) {
      setNotice("Team 套餐当前为占位展示，可通过申请内测页面预约沟通。");
      return;
    }

    if (!user) {
      setNotice("请先登录，再模拟切换套餐。");
      return;
    }

    const nextUser = setCurrentPlan(planId);
    setUser(nextUser);
    setNotice(`已将当前账号模拟切换为 ${getPlanConfig(planId).label} 套餐。`);
  }

  return (
    <>
      <div className="mt-8 grid gap-4 lg:grid-cols-4">
        {pricingPlans.map((plan) => {
          const planId = planIdByName[plan.name];
          const isCurrentPlan = Boolean(planId && user?.plan === planId);

          return (
            <article
              key={plan.name}
              className="flex rounded-lg border border-line bg-white p-6 shadow-sm"
            >
              <div className="flex w-full flex-col">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-xl font-semibold text-ink">
                    {plan.name}
                  </h2>
                  {isCurrentPlan ? (
                    <span className="rounded-md bg-teal/10 px-2.5 py-1 text-xs font-semibold text-teal">
                      当前套餐
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 text-3xl font-semibold text-ink">
                  {plan.price}
                </p>
                <p className="mt-3 min-h-14 leading-7 text-stone-600">
                  {plan.summary}
                </p>
                <ul className="mt-6 space-y-3 text-sm text-stone-600">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-md bg-teal" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                {plan.name === "Team" ? (
                  <Link
                    href="/waitlist"
                    className="mt-8 inline-flex items-center justify-center rounded-md bg-teal px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
                  >
                    预约沟通
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePlanClick(plan.name)}
                    className="mt-8 rounded-md bg-teal px-4 py-3 text-sm font-semibold text-white transition hover:bg-teal/90 focus:outline-none focus:ring-2 focus:ring-teal/40"
                  >
                    {plan.name === "Free" ? "切换 Free" : `模拟升级 ${plan.name}`}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {notice ? (
        <p className="mt-4 rounded-md bg-mist px-3 py-2 text-sm text-stone-600">
          {notice}
        </p>
      ) : null}
    </>
  );
}
