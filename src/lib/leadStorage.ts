import type { WaitlistLead } from "@/types/lead";

const STORAGE_KEY = "content_risk_waitlist_leads_v1";
const MAX_LEADS = 100;

function canUseStorage() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function csvCell(value: string) {
  const normalizedValue = value.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  return `"${normalizedValue.replaceAll('"', '""')}"`;
}

function buildCsv(leads: readonly WaitlistLead[]) {
  const headers = [
    "createdAt",
    "name",
    "contactType",
    "contact",
    "userType",
    "platforms",
    "weeklyVolume",
    "painPoints",
    "willingnessToPay",
    "note",
  ];
  const rows = leads.map((lead) =>
    [
      lead.createdAt,
      lead.name,
      lead.contactType,
      lead.contact,
      lead.userType,
      lead.platforms.join("；"),
      lead.weeklyVolume,
      lead.painPoints.join("；"),
      lead.willingnessToPay,
      lead.note,
    ]
      .map(csvCell)
      .join(","),
  );

  return [[...headers].map(csvCell).join(","), ...rows].join("\n");
}

export function getLeads(): WaitlistLead[] {
  if (!canUseStorage()) return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed as WaitlistLead[];
  } catch {
    return [];
  }
}

export function saveLead(lead: WaitlistLead) {
  if (!canUseStorage()) return;

  const existingLeads = getLeads().filter((item) => item.id !== lead.id);
  const nextLeads = [lead, ...existingLeads].slice(0, MAX_LEADS);

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextLeads));
}

export function deleteLead(id: string) {
  if (!canUseStorage()) return;

  const nextLeads = getLeads().filter((lead) => lead.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextLeads));
}

export function clearLeads() {
  if (!canUseStorage()) return;

  window.localStorage.removeItem(STORAGE_KEY);
}

export function exportLeadsToCsv(leads = getLeads()) {
  const csv = buildCsv(leads);
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);

  link.href = url;
  link.download = `content-risk-waitlist-leads-${date}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 0);
}
