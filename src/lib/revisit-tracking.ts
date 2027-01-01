/**
 * Fail-closed revisit logging guard for H2 spatial-memory decay estimation (JUN-1901).
 *
 * Motivated by PR #4 (`JUN-1898 / app-spirit#4`) synthetic identifiability findings:
 * - Unlogged differential revisits silently treated as `revisitCount = 0` collapse
 *   H0 95% CI coverage from ~0.95 to 0.000 at sigma=0.02 (lags 1..180d).
 * - Short cue-pilot schedules (`pilot-6`: {1, 2, 3}d) yield severe power collapse
 *   (0.000-0.403) and wide intervals, confirming decay MUST NOT be estimated from them.
 *
 * Epistemic guard (G2/G3/G8/G10):
 * - Pure device-local TypeScript guard with zero external I/O or telemetry.
 * - Proposal-only eligibility check; never grants authority or makes clinical claims.
 * - Does not alter or break existing `computePlaceSpiritPersistence` callers.
 */
import {
  computePlaceSpiritPersistence,
  type PlaceImprintPersistenceInput,
  type PlaceSpiritPersistenceSummary,
} from "./spirit-physics-engine";

export const REVISIT_GUARD_EVIDENCE_REF = "JUN-1898 / app-spirit#4" as const;

export type RevisitLogStatus = "logged" | "controlled-zero" | "unlogged";

export interface RevisitTrackedObservation {
  spaceId: string;
  elapsedDays: number;
  revisitLogStatus: RevisitLogStatus;
  revisitCount: number | null;
  observedRetention: number | null;
}

export type H2RevisitBlockerCode =
  | "refused-unlogged-revisit"
  | "refused-missing-revisit-count"
  | "refused-inconsistent-controlled-zero"
  | "refused-insufficient-lag-count"
  | "refused-insufficient-lag-span"
  | "refused-invalid-observation";

export interface ValidateH2RevisitLoggingOptions {
  /** Minimum number of distinct finite non-negative elapsedDays values. Default: 3. */
  minDistinctLags?: number;
  /** Minimum maximum elapsedDays span (blocks pilot-6 {1,2,3}d). Default: 30. */
  minSpanDays?: number;
}

export interface H2RevisitValidationSummary {
  totalCount: number;
  unloggedCount: number;
  distinctLags: number;
  spanDays: number;
  controlledZeroCount: number;
  loggedCount: number;
}

export interface H2RevisitValidationResult {
  status: "eligible-for-h2-estimation" | "refused";
  blockers: H2RevisitBlockerCode[];
  summary: H2RevisitValidationSummary;
  evidenceRef: typeof REVISIT_GUARD_EVIDENCE_REF;
  proposalOnly: true;
  grantsAuthority: false;
}

export interface SafePlaceImprintInput extends Omit<PlaceImprintPersistenceInput, "revisitCount"> {
  revisitLogStatus: RevisitLogStatus;
  revisitCount: number | null;
}

export interface SafePlacePersistenceInput {
  occupancyYears: number;
  imprints: readonly SafePlaceImprintInput[];
  currentDay: number;
  revisitWeight?: number;
}

export type SafePlacePersistenceResult =
  | {
      status: "computed";
      retention: PlaceSpiritPersistenceSummary;
      warningJa: null;
      evidenceRef: typeof REVISIT_GUARD_EVIDENCE_REF;
      proposalOnly: true;
      grantsAuthority: false;
    }
  | {
      status: "unidentifiable-unlogged-revisit";
      retention: null;
      warningJa: string;
      blockerCode:
        | "refused-unlogged-revisit"
        | "refused-missing-revisit-count"
        | "refused-inconsistent-controlled-zero";
      evidenceRef: typeof REVISIT_GUARD_EVIDENCE_REF;
      proposalOnly: true;
      grantsAuthority: false;
    };

export const REVISIT_LOG_STATUS_LABELS_JA: Readonly<Record<RevisitLogStatus, string>> = {
  logged: "logged（再訪問回数を記録済み）",
  "controlled-zero": "controlled-zero（再訪問0回を統制確認）",
  unlogged: "unlogged（再訪問未記録 — H2推定遮断）",
} as const;

export const H2_REVISIT_BLOCKER_LABELS_JA: Readonly<Record<H2RevisitBlockerCode, string>> = {
  "refused-unlogged-revisit":
    "再訪問未記録（unlogged）を含むため遮断（H0 95% CI 被覆率 0.95→0.000 崩壊を防止）",
  "refused-missing-revisit-count":
    "logged 指定にもかかわらず revisitCount が欠損・負数・非有限です",
  "refused-inconsistent-controlled-zero":
    "controlled-zero 指定にもかかわらず revisitCount が 0 ではありません",
  "refused-insufficient-lag-count":
    "異なる経過日数（lag）の種類数が不足しています（既定: 3以上）",
  "refused-insufficient-lag-span":
    "最大経過日数スパンが不足しています（既定: 30日以上 / pilot-6 {1,2,3}d 遮断）",
  "refused-invalid-observation":
    "observedRetention（0..1）または elapsedDays（>=0）に非有限・範囲外の値があります",
} as const;

function isValidRevisitCount(value: number | null): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

/**
 * Fail-closed validation gate checking whether a batch of place-memory observations
 * is eligible for H2 longitudinal decay-rate estimation.
 */
export function validateH2RevisitLogging(
  observations: readonly RevisitTrackedObservation[],
  opts?: ValidateH2RevisitLoggingOptions,
): H2RevisitValidationResult {
  const minDistinctLags =
    opts?.minDistinctLags !== undefined && Number.isFinite(opts.minDistinctLags)
      ? opts.minDistinctLags
      : 3;
  const minSpanDays =
    opts?.minSpanDays !== undefined && Number.isFinite(opts.minSpanDays)
      ? opts.minSpanDays
      : 30;

  const blockerSet = new Set<H2RevisitBlockerCode>();
  const distinctLagSet = new Set<number>();

  let unloggedCount = 0;
  let loggedCount = 0;
  let controlledZeroCount = 0;

  for (const obs of observations) {
    if (obs.revisitLogStatus === "unlogged") {
      unloggedCount += 1;
      blockerSet.add("refused-unlogged-revisit");
    } else if (obs.revisitLogStatus === "logged") {
      loggedCount += 1;
      if (!isValidRevisitCount(obs.revisitCount)) {
        blockerSet.add("refused-missing-revisit-count");
      }
    } else if (obs.revisitLogStatus === "controlled-zero") {
      controlledZeroCount += 1;
      if (obs.revisitCount !== 0) {
        blockerSet.add("refused-inconsistent-controlled-zero");
      }
    } else {
      // Fail closed on unexpected runtime status strings.
      unloggedCount += 1;
      blockerSet.add("refused-unlogged-revisit");
    }

    if (typeof obs.elapsedDays !== "number" || !Number.isFinite(obs.elapsedDays) || obs.elapsedDays < 0) {
      blockerSet.add("refused-invalid-observation");
    } else {
      distinctLagSet.add(obs.elapsedDays);
    }

    if (
      obs.observedRetention !== null &&
      (typeof obs.observedRetention !== "number" ||
        !Number.isFinite(obs.observedRetention) ||
        obs.observedRetention < 0 ||
        obs.observedRetention > 1)
    ) {
      blockerSet.add("refused-invalid-observation");
    }
  }

  const distinctLags = distinctLagSet.size;
  const spanDays = distinctLagSet.size > 0 ? Math.max(...distinctLagSet) : 0;

  if (distinctLags < minDistinctLags) {
    blockerSet.add("refused-insufficient-lag-count");
  }
  if (spanDays < minSpanDays) {
    blockerSet.add("refused-insufficient-lag-span");
  }

  const blockers = Array.from(blockerSet);
  return {
    status: blockers.length === 0 ? "eligible-for-h2-estimation" : "refused",
    blockers,
    summary: {
      totalCount: observations.length,
      unloggedCount,
      distinctLags,
      spanDays,
      controlledZeroCount,
      loggedCount,
    },
    evidenceRef: REVISIT_GUARD_EVIDENCE_REF,
    proposalOnly: true,
    grantsAuthority: false,
  };
}

/**
 * Safe wrapper around `computePlaceSpiritPersistence` that preserves exact calculation
 * parity for `"logged"` and `"controlled-zero"` imprints, while refusing to silently
 * substitute `revisitCount = 0` when any imprint is `"unlogged"` or inconsistent.
 */
export function computeSafePlacePersistence(
  input: SafePlacePersistenceInput,
): SafePlacePersistenceResult {
  const validatedImprints: PlaceImprintPersistenceInput[] = [];

  for (const imp of input.imprints) {
    if (imp.revisitLogStatus === "unlogged") {
      return {
        status: "unidentifiable-unlogged-revisit",
        retention: null,
        warningJa:
          "再訪問回数が未記録（unlogged）のため、revisitCount = 0 への暗黙補完を遮断しました。空間残留スコアおよび H2 減衰推定は識別不能です（JUN-1898 / app-spirit#4）。",
        blockerCode: "refused-unlogged-revisit",
        evidenceRef: REVISIT_GUARD_EVIDENCE_REF,
        proposalOnly: true,
        grantsAuthority: false,
      };
    }

    if (imp.revisitLogStatus === "logged") {
      if (!isValidRevisitCount(imp.revisitCount)) {
        return {
          status: "unidentifiable-unlogged-revisit",
          retention: null,
          warningJa:
            "revisitLogStatus が logged ですが revisitCount が欠損・負数・非有限のため、0 への暗黙補完を遮断しました（JUN-1898 / app-spirit#4）。",
          blockerCode: "refused-missing-revisit-count",
          evidenceRef: REVISIT_GUARD_EVIDENCE_REF,
          proposalOnly: true,
          grantsAuthority: false,
        };
      }
      validatedImprints.push({
        retentionStrength: imp.retentionStrength,
        decayFactorLambda: imp.decayFactorLambda,
        revisitCount: imp.revisitCount,
        lastRevisitedDay: imp.lastRevisitedDay,
        emotionalChargePermille: imp.emotionalChargePermille,
      });
      continue;
    }

    if (imp.revisitLogStatus === "controlled-zero") {
      if (imp.revisitCount !== 0) {
        return {
          status: "unidentifiable-unlogged-revisit",
          retention: null,
          warningJa:
            "revisitLogStatus が controlled-zero ですが revisitCount が 0 ではないため、計算を遮断しました（JUN-1898 / app-spirit#4）。",
          blockerCode: "refused-inconsistent-controlled-zero",
          evidenceRef: REVISIT_GUARD_EVIDENCE_REF,
          proposalOnly: true,
          grantsAuthority: false,
        };
      }
      validatedImprints.push({
        retentionStrength: imp.retentionStrength,
        decayFactorLambda: imp.decayFactorLambda,
        revisitCount: 0,
        lastRevisitedDay: imp.lastRevisitedDay,
        emotionalChargePermille: imp.emotionalChargePermille,
      });
      continue;
    }

    return {
      status: "unidentifiable-unlogged-revisit",
      retention: null,
      warningJa:
        "再訪問記録区分が不正なため、revisitCount = 0 への暗黙補完を遮断しました（JUN-1898 / app-spirit#4）。",
      blockerCode: "refused-unlogged-revisit",
      evidenceRef: REVISIT_GUARD_EVIDENCE_REF,
      proposalOnly: true,
      grantsAuthority: false,
    };
  }

  const retention = computePlaceSpiritPersistence(
    input.occupancyYears,
    validatedImprints,
    input.currentDay,
    input.revisitWeight,
  );

  return {
    status: "computed",
    retention,
    warningJa: null,
    evidenceRef: REVISIT_GUARD_EVIDENCE_REF,
    proposalOnly: true,
    grantsAuthority: false,
  };
}
