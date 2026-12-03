export type Activity = {
  id: string; project_id: string; name: string; zone: string | null; trade: string | null;
  planned_start: string; planned_end: string; quantity: number; unit: string | null;
  percent_complete: number; last_observed_at: string | null; source: "manual" | "ai";
};

const DAY = 86_400_000;
const d = (s: string) => new Date(s + "T00:00:00Z").getTime();
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/** Linear planned progress (0-100) of one activity on a given day. */
export function plannedPercent(a: Pick<Activity, "planned_start" | "planned_end">, asOf: string): number {
  const s = d(a.planned_start), e = d(a.planned_end), t = d(asOf);
  if (t <= s) return 0;
  if (t >= e) return 100;
  return Math.min(100, ((t - s + DAY) / (e - s + DAY)) * 100);
}

export type ActivityForecast = {
  id: string; name: string; zone: string | null; trade: string | null; plannedPct: number; actualPct: number;
  plannedEnd: string; projectedEnd: string | null; slipDays: number; risk: "none" | "low" | "medium" | "high" | "complete" | "notDue";
};

export function forecastActivity(a: Activity, asOf: string): ActivityForecast {
  const plannedPct = plannedPercent(a, asOf);
  const base = { id: a.id, name: a.name, zone: a.zone, trade: a.trade, plannedPct, actualPct: a.percent_complete, plannedEnd: a.planned_end };
  if (a.percent_complete >= 100) return { ...base, projectedEnd: null, slipDays: 0, risk: "complete" };
  const today = d(asOf), start = d(a.planned_start), end = d(a.planned_end);
  const plannedDuration = Math.max(1, Math.round((end - start) / DAY) + 1);
  if (today < start) return { ...base, projectedEnd: a.planned_end, slipDays: 0, risk: "notDue" };
  const elapsed = Math.max(1, Math.round((today - start) / DAY) + 1);
  let projected: number;
  if (a.percent_complete <= 0) {
    // Should have started but nothing observed: assume it starts today and takes its planned duration.
    projected = today + plannedDuration * DAY;
  } else {
    const pace = a.percent_complete / elapsed; // % per day
    projected = today + Math.ceil((100 - a.percent_complete) / pace) * DAY;
  }
  const slipDays = Math.max(0, Math.round((projected - end) / DAY));
  const risk = slipDays >= 14 ? "high" : slipDays >= 5 ? "medium" : slipDays > 0 ? "low" : "none";
  return { ...base, projectedEnd: iso(projected), slipDays, risk };
}

export type ProjectProgress = {
  actual: number; planned: number; variance: number; spi: number | null; weeksVariance: number;
  counts: { total: number; complete: number; inProgress: number; notStarted: number; atRisk: number };
  forecasts: ActivityForecast[]; projectedFinish: string | null; plannedFinish: string | null;
};

export function computeProgress(activities: Activity[], asOf = iso(Date.now())): ProjectProgress {
  const totalQ = activities.reduce((s, a) => s + Number(a.quantity), 0);
  const w = (f: (a: Activity) => number) => (totalQ ? activities.reduce((s, a) => s + f(a) * Number(a.quantity), 0) / totalQ : 0);
  const actual = w((a) => a.percent_complete);
  const planned = w((a) => plannedPercent(a, asOf));
  const forecasts = activities.map((a) => forecastActivity(a, asOf));
  const starts = activities.map((a) => d(a.planned_start)), ends = activities.map((a) => d(a.planned_end));
  const spanWeeks = activities.length ? (Math.max(...ends) - Math.min(...starts)) / DAY / 7 : 0;
  const projected = forecasts.filter((f) => f.projectedEnd).map((f) => d(f.projectedEnd!));
  return {
    actual, planned, variance: actual - planned, spi: planned > 0 ? actual / planned : null,
    weeksVariance: ((actual - planned) / 100) * spanWeeks,
    counts: {
      total: activities.length, complete: activities.filter((a) => a.percent_complete >= 100).length,
      inProgress: activities.filter((a) => a.percent_complete > 0 && a.percent_complete < 100).length,
      notStarted: activities.filter((a) => a.percent_complete <= 0).length,
      atRisk: forecasts.filter((f) => f.risk === "high" || f.risk === "medium").length,
    },
    forecasts, plannedFinish: ends.length ? iso(Math.max(...ends)) : null,
    projectedFinish: projected.length ? iso(Math.max(...projected, ...(ends.length ? [Math.max(...ends)] : []))) : null,
  };
}

/** Parse a user-supplied schedule CSV (already split into rows by papaparse). Returns valid rows and per-row errors. */
export type ScheduleRow = { name: string; zone: string | null; trade: string | null; planned_start: string; planned_end: string; quantity: number; unit: string | null };

const ALIASES: Record<string, string[]> = {
  name: ["name", "activity", "activity name", "task", "task name", "description"],
  zone: ["zone", "area", "level", "location", "floor"],
  trade: ["trade", "discipline", "contractor", "subcontractor"],
  planned_start: ["start", "planned start", "start date", "planned_start", "baseline start"],
  planned_end: ["end", "finish", "planned end", "end date", "finish date", "planned_end", "baseline finish", "baseline end"],
  quantity: ["quantity", "qty", "weight", "budget", "hours"],
  unit: ["unit", "uom", "units"],
};

function normDate(v: string): string | null {
  const s = v.trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return fmt(+m[1], +m[2], +m[3]);
  m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/); // dd/mm/yyyy (day first; documented)
  if (m) return fmt(+m[3], +m[2], +m[1]);
  return null;
}
function fmt(y: number, mo: number, da: number) {
  const t = Date.UTC(y, mo - 1, da);
  const dt = new Date(t);
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== da) return null;
  return iso(t);
}

export function parseSchedule(records: Record<string, string>[]): { rows: ScheduleRow[]; errors: string[] } {
  const rows: ScheduleRow[] = [], errors: string[] = [];
  if (!records.length) return { rows, errors: ["The file has no data rows."] };
  const headers = Object.keys(records[0]);
  const col = (k: string) => headers.find((h) => ALIASES[k].includes(h.trim().toLowerCase()));
  const cName = col("name"), cStart = col("planned_start"), cEnd = col("planned_end");
  if (!cName || !cStart || !cEnd) return { rows, errors: [`Missing required column(s): ${[!cName && "activity name", !cStart && "start date", !cEnd && "end date"].filter(Boolean).join(", ")}. Found: ${headers.join(", ")}`] };
  const cZone = col("zone"), cTrade = col("trade"), cQty = col("quantity"), cUnit = col("unit");
  records.forEach((r, i) => {
    const line = i + 2;
    const name = (r[cName] ?? "").trim();
    if (!name && !(r[cStart] ?? "").trim() && !(r[cEnd] ?? "").trim()) return; // blank line
    const s = normDate(r[cStart] ?? ""), e = normDate(r[cEnd] ?? "");
    const q = cQty && (r[cQty] ?? "").trim() ? Number((r[cQty] ?? "").replace(/,/g, "")) : 1;
    if (!name) return void errors.push(`Row ${line}: missing activity name.`);
    if (!s || !e) return void errors.push(`Row ${line} (${name}): dates must be YYYY-MM-DD or DD/MM/YYYY.`);
    if (d(e) < d(s)) return void errors.push(`Row ${line} (${name}): end date is before start date.`);
    if (!Number.isFinite(q) || q <= 0) return void errors.push(`Row ${line} (${name}): quantity must be a positive number.`);
    rows.push({ name: name.slice(0, 200), zone: cZone ? (r[cZone] ?? "").trim() || null : null, trade: cTrade ? (r[cTrade] ?? "").trim() || null : null, planned_start: s, planned_end: e, quantity: q, unit: cUnit ? (r[cUnit] ?? "").trim() || null : null });
  });
  return { rows, errors };
}
