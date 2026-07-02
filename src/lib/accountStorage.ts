import type {
  PlanConfig,
  PlanId,
  SaaSUser,
  UsageCounter,
  UsageKind,
} from "@/types/account";

const USER_KEY = "content_risk_current_user_v1";
const USAGE_KEY = "content_risk_usage_v1";
export const authChangeEvent = "content-risk-auth-change";

export const planConfigs: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    label: "Free",
    dailySingleLimit: 3,
    dailyBatchLimit: 0,
    historyLimit: 5,
    canExportHtml: false,
    canExportCsv: false,
    canAccessDashboard: false,
  },
  starter: {
    id: "starter",
    label: "Starter",
    dailySingleLimit: 30,
    dailyBatchLimit: 3,
    historyLimit: 50,
    canExportHtml: true,
    canExportCsv: false,
    canAccessDashboard: false,
  },
  pro: {
    id: "pro",
    label: "Pro",
    dailySingleLimit: 200,
    dailyBatchLimit: 30,
    historyLimit: null,
    canExportHtml: true,
    canExportCsv: true,
    canAccessDashboard: true,
  },
  team: {
    id: "team",
    label: "Team",
    dailySingleLimit: 999,
    dailyBatchLimit: 999,
    historyLimit: null,
    canExportHtml: true,
    canExportCsv: true,
    canAccessDashboard: true,
  },
};

type UsageStore = Record<string, Record<string, UsageCounter>>;

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function emitAuthChange() {
  if (typeof window === "undefined") return;

  window.dispatchEvent(new Event(authChangeEvent));
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function todayKey() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function readUsageStore(): UsageStore {
  if (!canUseStorage()) return {};

  try {
    const raw = window.localStorage.getItem(USAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};

    return parsed as UsageStore;
  } catch {
    return {};
  }
}

function writeUsageStore(store: UsageStore) {
  if (!canUseStorage()) return;

  window.localStorage.setItem(USAGE_KEY, JSON.stringify(store));
}

function emptyUsage(): UsageCounter {
  return { single: 0, batch: 0 };
}

export function getPlanConfig(plan: PlanId) {
  return planConfigs[plan];
}

export function getCurrentUser(): SaaSUser | null {
  if (!canUseStorage()) return null;

  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as SaaSUser;
    if (!parsed?.email) return null;

    return {
      email: normalizeEmail(parsed.email),
      plan: parsed.plan && parsed.plan in planConfigs ? parsed.plan : "free",
      loginAt: parsed.loginAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function loginWithEmail(email: string): SaaSUser {
  const normalizedEmail = normalizeEmail(email);
  const existingUser = getCurrentUser();
  const user: SaaSUser = {
    email: normalizedEmail,
    plan: existingUser?.email === normalizedEmail ? existingUser.plan : "free",
    loginAt: new Date().toISOString(),
  };

  if (canUseStorage()) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  emitAuthChange();
  return user;
}

export function logoutUser() {
  if (canUseStorage()) {
    window.localStorage.removeItem(USER_KEY);
  }

  emitAuthChange();
}

export function setCurrentPlan(plan: PlanId) {
  const currentUser = getCurrentUser();
  if (!currentUser) return null;

  const nextUser: SaaSUser = { ...currentUser, plan };

  if (canUseStorage()) {
    window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
  }

  emitAuthChange();
  return nextUser;
}

export function getTodayUsage(email = getCurrentUser()?.email): UsageCounter {
  if (!email) return emptyUsage();

  const store = readUsageStore();
  return store[email]?.[todayKey()] ?? emptyUsage();
}

export function getAllUsageForUser(email = getCurrentUser()?.email) {
  if (!email) return {};

  const store = readUsageStore();
  return store[email] ?? {};
}

export function getUsageLimit(kind: UsageKind, plan = getCurrentUser()?.plan) {
  const config = getPlanConfig(plan ?? "free");

  return kind === "single"
    ? config.dailySingleLimit
    : config.dailyBatchLimit;
}

export function getRemainingUsage(kind: UsageKind, user = getCurrentUser()) {
  if (!user) return 0;

  const usage = getTodayUsage(user.email);
  const limit = getUsageLimit(kind, user.plan);
  const used = usage[kind];

  return Math.max(0, limit - used);
}

export function getUsageCheck(kind: UsageKind) {
  const user = getCurrentUser();
  if (!user) {
    return {
      allowed: false,
      message: "请先登录后再使用检测功能。",
      user: null,
      usage: emptyUsage(),
      limit: 0,
      remaining: 0,
    };
  }

  const usage = getTodayUsage(user.email);
  const limit = getUsageLimit(kind, user.plan);
  const used = usage[kind];
  const remaining = Math.max(0, limit - used);

  if (remaining <= 0) {
    return {
      allowed: false,
      message:
        kind === "single"
          ? "今日单条检测次数已用完，可以在定价页模拟升级套餐。"
          : "当前套餐的批量检测次数不足，可以在定价页模拟升级套餐。",
      user,
      usage,
      limit,
      remaining,
    };
  }

  return {
    allowed: true,
    message: "",
    user,
    usage,
    limit,
    remaining,
  };
}

export function consumeUsage(kind: UsageKind) {
  const check = getUsageCheck(kind);
  if (!check.allowed || !check.user) return check;

  const store = readUsageStore();
  const email = check.user.email;
  const date = todayKey();
  const current = store[email]?.[date] ?? emptyUsage();

  store[email] = {
    ...(store[email] ?? {}),
    [date]: {
      ...current,
      [kind]: current[kind] + 1,
    },
  };

  writeUsageStore(store);

  return {
    ...getUsageCheck(kind),
    allowed: true,
    user: check.user,
  };
}

export function getUsageOverview(user = getCurrentUser()) {
  if (!user) {
    return {
      todaySingle: 0,
      todayBatch: 0,
      todayTotal: 0,
      totalSingle: 0,
      totalBatch: 0,
      total: 0,
      last7Days: [] as { date: string; count: number }[],
    };
  }

  const store = readUsageStore();
  const userUsage = store[user.email] ?? {};
  const todayUsage = userUsage[todayKey()] ?? emptyUsage();
  const usageEntries = Object.entries(userUsage);
  const totalSingle = usageEntries.reduce(
    (sum, [, usage]) => sum + usage.single,
    0,
  );
  const totalBatch = usageEntries.reduce(
    (sum, [, usage]) => sum + usage.batch,
    0,
  );
  const last7Days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
      2,
      "0",
    )}-${String(date.getDate()).padStart(2, "0")}`;
    const usage = userUsage[key] ?? emptyUsage();

    return { date: key, count: usage.single + usage.batch };
  });

  return {
    todaySingle: todayUsage.single,
    todayBatch: todayUsage.batch,
    todayTotal: todayUsage.single + todayUsage.batch,
    totalSingle,
    totalBatch,
    total: totalSingle + totalBatch,
    last7Days,
  };
}
