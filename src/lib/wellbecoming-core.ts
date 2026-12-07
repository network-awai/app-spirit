/**
 * Ported from Apache-2.0 source and modified by translation to TypeScript:
 * `network-awai/awai-os/dapps/wellbecoming/src/wellbecoming/core.cljc`
 * (ADR 2611071400 self-referenced well-becoming measurement core).
 *
 * Pure integer arithmetic (permille 0..1000, integer days, milli-z deltas truncated toward zero).
 * Never compares against population, cohort, peers, or rankings (G8).
 */

export type WellbecomingDirection =
  | "improving"
  | "stable"
  | "worsening"
  | "mixed"
  | "insufficient-history";

export const WELLBECOMING_DIRECTIONS: ReadonlySet<WellbecomingDirection> = new Set([
  "improving",
  "stable",
  "worsening",
  "mixed",
  "insufficient-history",
]);

export interface WellbecomingOptions {
  currentDays: number;
  baselineDays: number;
  minCurrent: number;
  minBaseline: number;
  floorPermille: number;
  tauMilli: number;
}

export const DEFAULT_WELLBECOMING_OPTS: Readonly<WellbecomingOptions> = {
  currentDays: 14,
  baselineDays: 90,
  minCurrent: 5,
  minBaseline: 20,
  floorPermille: 50,
  tauMilli: 500,
};

export interface WellbecomingObservation {
  day: number;
  x: number;
}

export type DimensionDeltaResult =
  | {
      status: "ok";
      deltaMilli: number;
      currentCount: number;
      baselineCount: number;
    }
  | {
      status: "insufficient";
      currentCount: number;
      baselineCount: number;
    }
  | {
      status: "invalid";
      reason: string;
    };

export interface HysteresisState {
  confirmed: WellbecomingDirection | null;
  pending: WellbecomingDirection | null;
  count: number;
}

export interface WellbecomingAssessmentResult {
  dimensions: Record<string, DimensionDeltaResult>;
  direction: WellbecomingDirection;
  localIndexMilli: number | null;
  usableDimensionsCount: number;
  worstDimensionKey: string | null;
}

export const EXPORT_KEYS = [
  "pseudonymDid",
  "windowEnd",
  "trajectoryDirection",
  "attestationCid",
  "encryptedPayloadCid",
] as const;

const EXPORT_KEY_SET: ReadonlySet<string> = new Set(EXPORT_KEYS);

export const FORBIDDEN_EXPORT_FRAGMENTS = [
  "population",
  "cohort",
  "peer",
  "norm",
  "percentile",
  "rank",
  "leaderboard",
  "healthscore",
  "score",
  "index",
  "delta",
] as const;

export interface WellbecomingExportRecord {
  pseudonymDid: string;
  windowEnd: number;
  trajectoryDirection: WellbecomingDirection;
  attestationCid: string;
  encryptedPayloadCid: string;
}

export type ExportValidationResult =
  | { ok: true }
  | { ok: false; reason: string; field?: string };

function normalizeZero(n: number): number {
  return n === 0 ? 0 : n;
}

function truncQuot(numerator: number, denominator: number): number {
  return normalizeZero(Math.trunc(numerator / denominator));
}

function clip(lo: number, hi: number, x: number): number {
  return Math.max(lo, Math.min(hi, x));
}

function isPosInt(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n > 0;
}

function validOpts(o: WellbecomingOptions): boolean {
  return (
    isPosInt(o.currentDays) &&
    isPosInt(o.baselineDays) &&
    isPosInt(o.minCurrent) &&
    isPosInt(o.minBaseline) &&
    isPosInt(o.floorPermille) &&
    isPosInt(o.tauMilli)
  );
}

function validObs(o: unknown): o is WellbecomingObservation {
  if (!o || typeof o !== "object") return false;
  const rec = o as { day?: unknown; x?: unknown };
  return (
    typeof rec.day === "number" &&
    Number.isInteger(rec.day) &&
    typeof rec.x === "number" &&
    Number.isInteger(rec.x) &&
    rec.x >= 0 &&
    rec.x <= 1000
  );
}

/** Twice the median of `xs`, so even sample sizes stay exact integers. Returns null when empty. */
export function med2(xs: readonly number[]): number | null {
  const n = xs.length;
  if (n === 0) return null;
  const v = [...xs].sort((a, b) => a - b);
  if (n % 2 === 1) {
    return 2 * v[Math.trunc(n / 2)];
  }
  const mid = Math.trunc(n / 2);
  return v[mid - 1] + v[mid];
}

function xsIn(obs: readonly WellbecomingObservation[], fromDay: number, toDay: number): number[] {
  const out: number[] = [];
  for (const item of obs) {
    if (item.day > fromDay && item.day <= toDay) {
      out.push(item.x);
    }
  }
  return out;
}

export function dimensionDelta(
  obs: readonly WellbecomingObservation[] | null | undefined,
  endDay: number,
  opts?: Partial<WellbecomingOptions>,
): DimensionDeltaResult {
  const o: WellbecomingOptions = { ...DEFAULT_WELLBECOMING_OPTS, ...(opts ?? {}) };
  const rows = obs ?? [];

  if (!validOpts(o)) {
    return { status: "invalid", reason: "bad-options" };
  }
  if (!Number.isInteger(endDay)) {
    return { status: "invalid", reason: "bad-end-day" };
  }
  if (!Array.isArray(rows) || !rows.every(validObs)) {
    return { status: "invalid", reason: "bad-observation" };
  }

  const cFrom = endDay - o.currentDays;
  const bFrom = cFrom - o.baselineDays;
  const cs = xsIn(rows, cFrom, endDay);
  const bs = xsIn(rows, bFrom, cFrom);

  if (cs.length < o.minCurrent || bs.length < o.minBaseline) {
    return {
      status: "insufficient",
      currentCount: cs.length,
      baselineCount: bs.length,
    };
  }

  const mc2 = med2(cs);
  const mb2 = med2(bs);
  if (mc2 === null || mb2 === null) {
    return {
      status: "insufficient",
      currentCount: cs.length,
      baselineCount: bs.length,
    };
  }

  const mad4 = med2(bs.map((x) => Math.abs(2 * x - mb2))) ?? 0;
  const scale = Math.max(14826 * mad4, o.floorPermille * 40000);
  const deltaMilli = truncQuot(20_000_000 * (mc2 - mb2), scale);

  return {
    status: "ok",
    deltaMilli,
    currentCount: cs.length,
    baselineCount: bs.length,
  };
}

export function computeDirection(
  results: Record<string, DimensionDeltaResult>,
  opts?: Partial<WellbecomingOptions>,
): WellbecomingDirection {
  const tau = { ...DEFAULT_WELLBECOMING_OPTS, ...(opts ?? {}) }.tauMilli;
  const deltas: number[] = [];
  for (const r of Object.values(results)) {
    if (r.status === "ok") {
      deltas.push(r.deltaMilli);
    }
  }
  if (deltas.length < 2) {
    return "insufficient-history";
  }
  const worse = deltas.some((d) => d <= -tau);
  const better = deltas.some((d) => d >= tau);
  if (worse && better) return "mixed";
  if (worse) return "worsening";
  if (better) return "improving";
  return "stable";
}

/** Display-only local index in [-1000, 1000]; never exported, ranked, or scored across peers. */
export function computeLocalIndexMilli(
  results: Record<string, DimensionDeltaResult>,
): number | null {
  const deltas: number[] = [];
  for (const r of Object.values(results)) {
    if (r.status === "ok") {
      deltas.push(r.deltaMilli);
    }
  }
  if (deltas.length === 0) return null;
  let sum = 0;
  for (const d of deltas) {
    sum += truncQuot(clip(-3000, 3000, d), 3);
  }
  return truncQuot(sum, deltas.length);
}

export function assessWellbecoming(
  series: Record<string, readonly WellbecomingObservation[]>,
  endDay: number,
  opts?: Partial<WellbecomingOptions>,
): WellbecomingAssessmentResult {
  const results: Record<string, DimensionDeltaResult> = {};
  let usableCount = 0;
  let worstKey: string | null = null;
  let worstDelta = Number.POSITIVE_INFINITY;

  for (const [dimKey, obs] of Object.entries(series)) {
    const res = dimensionDelta(obs, endDay, opts);
    results[dimKey] = res;
    if (res.status === "ok") {
      usableCount += 1;
      if (res.deltaMilli < worstDelta) {
        worstDelta = res.deltaMilli;
        worstKey = dimKey;
      }
    }
  }

  return {
    dimensions: results,
    direction: computeDirection(results, opts),
    localIndexMilli: computeLocalIndexMilli(results),
    usableDimensionsCount: usableCount,
    worstDimensionKey: worstKey,
  };
}

export function confirmDirectionHysteresis(
  state: HysteresisState | null | undefined,
  raw: WellbecomingDirection,
): HysteresisState {
  const confirmed = state?.confirmed ?? null;
  const pending = state?.pending ?? null;
  const count = state?.count ?? 0;

  if (confirmed === null) {
    return { confirmed: raw, pending: null, count: 0 };
  }
  if (raw === confirmed) {
    return { confirmed, pending: null, count: 0 };
  }
  if (raw === "worsening") {
    return { confirmed: raw, pending: null, count: 0 };
  }
  if (raw === pending) {
    const nextCount = count + 1;
    if (nextCount >= 2) {
      return { confirmed: raw, pending: null, count: 0 };
    }
    return { confirmed, pending: raw, count: nextCount };
  }
  return { confirmed, pending: raw, count: 1 };
}

export function isForbiddenExportFieldName(fieldName: string): boolean {
  const normalized = fieldName.toLowerCase().replace(/[-_]/g, "");
  return FORBIDDEN_EXPORT_FRAGMENTS.some((frag) => normalized.includes(frag));
}

function isNonBlankString(val: unknown): val is string {
  return typeof val === "string" && val.trim().length > 0;
}

/**
 * Strict G8 export validator: refuses any cohort, score, rank, index, or delta field,
 * and requires exact 5 closed-set fields.
 */
export function validateWellbecomingExport(record: unknown): ExportValidationResult {
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return { ok: false, reason: "not-a-record" };
  }
  const rec = record as Record<string, unknown>;
  const names = Object.keys(rec).sort();

  const forbidden = names.find(isForbiddenExportFieldName);
  if (forbidden) {
    return { ok: false, reason: "forbidden-field", field: forbidden };
  }

  const unknown = names.find((k) => !EXPORT_KEY_SET.has(k));
  if (unknown) {
    return { ok: false, reason: "unknown-field", field: unknown };
  }

  const nameSet = new Set(names);
  const missing = [...EXPORT_KEY_SET].sort().find((k) => !nameSet.has(k));
  if (missing) {
    return { ok: false, reason: "missing-field", field: missing };
  }

  const dir = rec.trajectoryDirection;
  if (typeof dir !== "string" || !WELLBECOMING_DIRECTIONS.has(dir as WellbecomingDirection)) {
    return { ok: false, reason: "bad-direction" };
  }

  if (typeof rec.windowEnd !== "number" || !Number.isInteger(rec.windowEnd)) {
    return { ok: false, reason: "bad-window-end" };
  }

  if (
    !isNonBlankString(rec.pseudonymDid) ||
    !isNonBlankString(rec.attestationCid) ||
    !isNonBlankString(rec.encryptedPayloadCid)
  ) {
    return { ok: false, reason: "bad-value" };
  }

  return { ok: true };
}

export function buildWellbecomingExportRecord(
  pseudonymDid: string,
  windowEnd: number,
  trajectoryDirection: WellbecomingDirection,
  attestationCid: string,
  encryptedPayloadCid: string,
): { ok: true; record: WellbecomingExportRecord } | { ok: false; reason: string; field?: string } {
  const record: WellbecomingExportRecord = {
    pseudonymDid,
    windowEnd,
    trajectoryDirection,
    attestationCid,
    encryptedPayloadCid,
  };
  const checked = validateWellbecomingExport(record);
  if (checked.ok) {
    return { ok: true, record };
  }
  return checked;
}
