import type { StoredVedicReport } from './types';

const STORAGE_KEY = 'vedic_reports';

export function saveReport(report: StoredVedicReport): void {
  try {
    const reports = getAllReports();
    const index = reports.findIndex((item) => item.id === report.id);
    if (index >= 0) reports[index] = report;
    else reports.unshift(report);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports.slice(0, 20)));
  } catch {
    // Local persistence is optional.
  }
}

export function getReport(id: string): StoredVedicReport | null {
  try {
    return getAllReports().find((report) => report.id === id) || null;
  } catch {
    return null;
  }
}

export function getAllReports(): StoredVedicReport[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
