export type PlanId = "free" | "starter" | "pro" | "team";

export type UsageKind = "single" | "batch";

export type SaaSUser = {
  email: string;
  plan: PlanId;
  loginAt: string;
};

export type UsageCounter = {
  single: number;
  batch: number;
};

export type PlanConfig = {
  id: PlanId;
  label: string;
  dailySingleLimit: number;
  dailyBatchLimit: number;
  historyLimit: number | null;
  canExportHtml: boolean;
  canExportCsv: boolean;
  canAccessDashboard: boolean;
};
