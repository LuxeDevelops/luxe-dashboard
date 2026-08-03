import type { Filter, ViewConfig } from "./types";

/** Resolve a dotted path like "fields.w9_on_file" or "client_name" off a row. */
export function resolve(row: any, path: string): any {
  if (!row || !path) return undefined;
  return path.split(".").reduce((acc, k) => (acc == null ? undefined : acc[k]), row);
}

function daysFromToday(dateStr: string | null): number | null {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr + "T00:00:00");
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}

export function matches(row: any, f: Filter): boolean {
  const v = resolve(row, f.field);
  const t = f.value;
  switch (f.op) {
    case "eq":        return v === t;
    case "neq":       return v !== t;
    case "in":        return Array.isArray(t) && t.includes(v);
    case "not_in":    return Array.isArray(t) && !t.includes(v);
    case "contains":  return String(v ?? "").toLowerCase().includes(String(t ?? "").toLowerCase());
    case "gt":        return v != null && v > t;
    case "gte":       return v != null && v >= t;
    case "lt":        return v != null && v < t;
    case "lte":       return v != null && v <= t;
    case "is_null":   return v == null || v === "";
    case "not_null":  return v != null && v !== "";
    case "is_true":   return v === true;
    case "not_true":  return v !== true;
    case "within_days": {
      const d = daysFromToday(v);
      return d !== null && d <= Number(t) && d >= 0;
    }
    case "overdue": {
      const d = daysFromToday(v);
      return d !== null && d < 0;
    }
    default: return true;
  }
}

export function applyView<T>(rows: T[], config: ViewConfig): T[] {
  let out = rows.filter((r: any) => (config.filters ?? []).every((f) => matches(r, f)));
  for (const s of [...(config.sort ?? [])].reverse()) {
    out = out.sort((a: any, b: any) => {
      const av = resolve(a, s.field);
      const bv = resolve(b, s.field);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;   // nulls always sink
      if (bv == null) return -1;
      if (av === bv) return 0;
      return (av > bv ? 1 : -1) * (s.dir === "desc" ? -1 : 1);
    });
  }
  return out;
}

/* ---------- formatting ---------- */

export const money = (n: number | null | undefined) =>
  n == null ? "—" : "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 });

export const shortDate = (d: string | null | undefined) => {
  if (!d) return "—";
  const dt = new Date(d.length <= 10 ? d + "T00:00:00" : d);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export const fullDate = (d: string | null | undefined) => {
  if (!d) return "—";
  const dt = new Date(d.length <= 10 ? d + "T00:00:00" : d);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export function dueLabel(d: string | null): { text: string; tone: "bad" | "warn" | "muted" } {
  if (!d) return { text: "—", tone: "muted" };
  const n = daysFromToday(d);
  if (n === null) return { text: "—", tone: "muted" };
  if (n < 0)  return { text: `${Math.abs(n)}d over`, tone: "bad" };
  if (n === 0) return { text: "Today", tone: "warn" };
  if (n === 1) return { text: "Tomorrow", tone: "warn" };
  if (n <= 7)  return { text: shortDate(d), tone: "warn" };
  return { text: shortDate(d), tone: "muted" };
}

export const humanField = (key: string) =>
  key.replace(/^fields\./, "").replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export function cellValue(row: any, path: string): string {
  const v = resolve(row, path);
  if (v == null || v === "") return "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (path === "contract_amount" || path.includes("amount") || path.includes("value")) return money(v);
  if (/date|expires|start|end|touch|deadline|walkthrough/.test(path)) return shortDate(String(v));
  return String(v);
}
