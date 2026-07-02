import type { ReportReviewStatus, RiskReport } from "@/types/risk";

const STORAGE_KEY = "content_risk_reports_v1";
const MAX_REPORTS = 500;

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

export function getReports(): RiskReport[] {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed as RiskReport[];
  } catch {
    return [];
  }
}

export function saveReport(report: RiskReport) {
  if (!canUseStorage()) return;

  const reports = getReports().filter((item) => item.id !== report.id);
  const nextReports = [
    { ...report, reviewStatus: report.reviewStatus ?? "pending" },
    ...reports,
  ].slice(0, MAX_REPORTS);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextReports));
}

export function saveReports(reportsToSave: RiskReport[]) {
  if (!canUseStorage()) return;

  const normalizedReports = reportsToSave.map((report) => ({
    ...report,
    reviewStatus: report.reviewStatus ?? "pending",
  }));
  const incomingIds = new Set(normalizedReports.map((report) => report.id));
  const existingReports = getReports().filter(
    (report) => !incomingIds.has(report.id),
  );
  const nextReports = [...normalizedReports, ...existingReports].slice(
    0,
    MAX_REPORTS,
  );

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextReports));
}

export function updateReportReviewStatus(
  id: string,
  reviewStatus: ReportReviewStatus,
) {
  if (!canUseStorage()) return;

  const nextReports = getReports().map((report) =>
    report.id === id ? { ...report, reviewStatus } : report,
  );

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextReports));
}

export function deleteReport(id: string) {
  if (!canUseStorage()) return;

  const nextReports = getReports().filter((report) => report.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextReports));
}

export function clearReports() {
  if (!canUseStorage()) return;

  window.localStorage.removeItem(STORAGE_KEY);
}
