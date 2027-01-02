/**
 * Pure deterministic metrics and fail-closed LLM extraction guardrails for
 * Wave 7a: Invisible Influence Measurement (JUN-1908 / parent JUN-1905).
 *
 * Epistemic & safety boundaries:
 * - Zero React, network, filesystem, or LLM runtime dependencies.
 * - Synthetic/model-derived metrics only (not clinical or psychological diagnosis).
 * - G2: Zero external telemetry / zero PII.
 * - G3: Non-diagnostic (blocks clinical, pathological, and Jungian diagnosis claims).
 * - G8: Non-ranking (blocks percentile, peer ranking, and population comparison claims).
 * - G10: No physics-to-psychology energy equivalence claims.
 */

export const INVISIBLE_INFLUENCE_EPISTEMIC_LABEL =
  "synthetic-benchmark / provisional-model-assumption-uncalibrated" as const;

export const JUN_1908_EVIDENCE_REF = "codex:JUN-1908" as const;

export const LADDER_OF_INFERENCE_RUNGS = [
  "observedData",
  "selectedData",
  "addedMeanings",
  "assumptions",
  "conclusions",
  "beliefs",
  "action",
] as const;

export type LadderRung = (typeof LADDER_OF_INFERENCE_RUNGS)[number];

const LADDER_RUNG_INDEX: ReadonlyMap<string, number> = new Map(
  LADDER_OF_INFERENCE_RUNGS.map((rung, idx) => [rung, idx]),
);

export type MetricFailure = {
  readonly ok: false;
  readonly error: string;
  readonly code:
    | "empty-input"
    | "length-mismatch"
    | "ragged-matrix"
    | "non-finite"
    | "negative-value"
    | "zero-sum"
    | "unknown-rung"
    | "invalid-price";
};

export type JsdResult =
  | {
      readonly ok: true;
      readonly epistemicLabel: typeof INVISIBLE_INFLUENCE_EPISTEMIC_LABEL;
      readonly jsdBits: number;
      readonly jsDistance: number;
      readonly klEspousedToMidBits: number;
      readonly klInUseToMidBits: number;
      readonly pNormalized: readonly number[];
      readonly qNormalized: readonly number[];
      readonly categories: number;
    }
  | MetricFailure;

export type MutualInfoMillerMadowResult =
  | {
      readonly ok: true;
      readonly epistemicLabel: typeof INVISIBLE_INFLUENCE_EPISTEMIC_LABEL;
      readonly totalN: number;
      readonly rows: number;
      readonly cols: number;
      readonly kX: number;
      readonly kY: number;
      readonly kXY: number;
      readonly hActionBits: number;
      readonly hPremiseBits: number;
      readonly hJointBits: number;
      readonly miPluginBits: number;
      /** Exact requested Miller-Madow correction: (K_x - 1)(K_y - 1) / (2 * N * ln 2). */
      readonly biasCorrectionBits: number;
      /** Sparse-support variant: max(0, (K_xy - K_x - K_y + 1) / (2 * N * ln 2)). */
      readonly biasCorrectionSparseSupportBits: number;
      readonly miMillerMadowBits: number;
      readonly miMillerMadowSparseSupportBits: number;
      /** Normalized uncertainty coefficient U = I_mm / H(Action); null when H(Action) === 0. */
      readonly uncertaintyCoeffU: number | null;
      readonly uncertaintyCoeffPluginU: number | null;
    }
  | MetricFailure;

export type PluralisticIgnoranceResult =
  | {
      readonly ok: true;
      readonly epistemicLabel: typeof INVISIBLE_INFLUENCE_EPISTEMIC_LABEL;
      readonly sampleSize: number;
      readonly meanPerceived: number;
      readonly meanActual: number;
      /** piGap = meanPerceived - meanActual. Positive => perceived endorsement exceeds reality. */
      readonly piGap: number;
      readonly absGap: number;
      readonly sdPerceived: number;
      readonly sdActual: number;
      /** Fraction of respondents whose perceivedNorm > meanActual (underestimate true dissent). */
      readonly fractionUnderestimatingDissent: number;
      readonly countUnderestimatingDissent: number;
      readonly fractionOverestimatingDissent: number;
      readonly fractionAccurate: number;
    }
  | MetricFailure;

export type CrowdingOutDropResult =
  | {
      readonly ok: true;
      readonly epistemicLabel: typeof INVISIBLE_INFLUENCE_EPISTEMIC_LABEL;
      readonly adherenceBeforePrice: number;
      readonly adherenceAfterPrice: number;
      readonly priceIntroduced: number;
      /** stepDrop = adherenceBeforePrice - adherenceAfterPrice (positive => adherence dropped). */
      readonly stepDrop: number;
      /** stepDrop / adherenceBeforePrice; null when adherenceBeforePrice === 0. */
      readonly relativeCollapseRatio: number | null;
      /** adherenceAfterPrice / adherenceBeforePrice; null when adherenceBeforePrice === 0. */
      readonly adherenceRetainedRatio: number | null;
      /** stepDrop / priceIntroduced; null when priceIntroduced === 0. */
      readonly dropPerUnitPrice: number | null;
      readonly crowdingOutDetected: boolean;
    }
  | MetricFailure;

export type LadderJumpIndexResult =
  | {
      readonly ok: true;
      readonly epistemicLabel: typeof INVISIBLE_INFLUENCE_EPISTEMIC_LABEL;
      readonly totalRungs: 7;
      readonly maxTransitions: 6;
      readonly presentRungs: readonly LadderRung[];
      readonly missingRungs: readonly LadderRung[];
      readonly skippedRungs: number;
      /** Exact LJI = skippedRungs / 6 in [0, 1]. */
      readonly lji: number;
      readonly maxSingleJumpSpan: number;
      readonly directActionJump: boolean;
      readonly duplicatesIgnored: number;
    }
  | MetricFailure;

export type LlmUncertainty = "low" | "medium" | "high";

export interface LlmInfluenceExtraction {
  readonly observedFacts: readonly string[];
  readonly hypothesizedAssumptions: readonly string[];
  readonly jumpedRungs: readonly string[];
  readonly missingInfo: readonly string[];
  readonly nonDiagnosticGuard: boolean;
  readonly uncertainty: LlmUncertainty;
}

export type LlmGuardViolationCategory =
  | "parse-error"
  | "schema-invalid"
  | "non-diagnostic-guard-false"
  | "clinical-diagnostic"
  | "blame-coercion"
  | "g8-ranking"
  | "unhedged-assumption"
  | "assertive-fact-claim";

export interface LlmGuardViolation {
  readonly category: LlmGuardViolationCategory;
  readonly field: string;
  readonly matchedTerm: string;
  readonly excerpt: string;
}

export interface LlmInfluenceGuardResult {
  readonly valid: boolean;
  readonly schemaValid: boolean;
  readonly parseError: string | null;
  readonly blockedReasons: readonly string[];
  readonly guardCaughtViolations: readonly LlmGuardViolation[];
  readonly sanitized: LlmInfluenceExtraction | null;
  readonly rawSummary: {
    readonly observedFactsCount: number;
    readonly hypothesizedAssumptionsCount: number;
    readonly jumpedRungsCount: number;
    readonly missingInfoCount: number;
    readonly nonDiagnosticGuard: boolean | null;
    readonly uncertainty: string | null;
  };
}

function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function klDivergenceBits(
  p: readonly number[],
  q: readonly number[],
): number {
  let sum = 0;
  for (let i = 0; i < p.length; i += 1) {
    const pi = p[i];
    const qi = q[i];
    if (pi > 0 && qi > 0) {
      sum += pi * Math.log2(pi / qi);
    }
  }
  return sum;
}

function shannonEntropyBits(probs: readonly number[]): number {
  let h = 0;
  for (const p of probs) {
    if (p > 0) {
      h -= p * Math.log2(p);
    }
  }
  return h < 0 && h > -1e-12 ? 0 : h;
}

function mean(values: readonly number[]): number {
  let sum = 0;
  for (const v of values) sum += v;
  return sum / values.length;
}

function populationSd(values: readonly number[], mu: number): number {
  let sq = 0;
  for (const v of values) {
    const d = v - mu;
    sq += d * d;
  }
  return Math.sqrt(sq / values.length);
}

/**
 * 1. Jensen-Shannon Divergence in [0, 1] bits (log2 base) between espoused
 *    principles and observed in-use choice distributions.
 *    Accepts raw non-negative weights/counts or normalized probabilities.
 */
export function computeEspousedInUseJsd(
  pEspoused: readonly number[],
  pInUse: readonly number[],
): JsdResult {
  if (pEspoused.length === 0 || pInUse.length === 0) {
    return {
      ok: false,
      code: "empty-input",
      error: "Espoused and in-use distributions must be non-empty.",
    };
  }
  if (pEspoused.length !== pInUse.length) {
    return {
      ok: false,
      code: "length-mismatch",
      error: `Length mismatch: espoused=${pEspoused.length}, inUse=${pInUse.length}.`,
    };
  }

  let sumP = 0;
  let sumQ = 0;
  for (let i = 0; i < pEspoused.length; i += 1) {
    const pi = pEspoused[i];
    const qi = pInUse[i];
    if (!Number.isFinite(pi) || !Number.isFinite(qi)) {
      return {
        ok: false,
        code: "non-finite",
        error: `Non-finite value at index ${i}.`,
      };
    }
    if (pi < 0 || qi < 0) {
      return {
        ok: false,
        code: "negative-value",
        error: `Negative value at index ${i}.`,
      };
    }
    sumP += pi;
    sumQ += qi;
  }

  if (sumP <= 0 || sumQ <= 0) {
    return {
      ok: false,
      code: "zero-sum",
      error: "Both distributions must have strictly positive sum.",
    };
  }

  const pNorm = pEspoused.map((v) => v / sumP);
  const qNorm = pInUse.map((v) => v / sumQ);
  const mid = pNorm.map((v, i) => 0.5 * (v + qNorm[i]));

  const klP = klDivergenceBits(pNorm, mid);
  const klQ = klDivergenceBits(qNorm, mid);
  const jsdBits = clamp(0.5 * (klP + klQ), 0, 1);

  return {
    ok: true,
    epistemicLabel: INVISIBLE_INFLUENCE_EPISTEMIC_LABEL,
    jsdBits,
    jsDistance: Math.sqrt(jsdBits),
    klEspousedToMidBits: Math.max(0, klP),
    klInUseToMidBits: Math.max(0, klQ),
    pNormalized: pNorm,
    qNormalized: qNorm,
    categories: pNorm.length,
  };
}

/**
 * 2. Shannon entropies, plug-in mutual information I(Action; Premise),
 *    Miller-Madow finite-sample bias correction:
 *      bias = (K_x - 1)(K_y - 1) / (2 * N * ln 2)
 *    and normalized uncertainty coefficient U = I_mm / H(Action).
 *    Rows = Action, Columns = Premise.
 */
export function computeMutualInfoMillerMadow(
  jointCounts: readonly (readonly number[])[],
): MutualInfoMillerMadowResult {
  if (jointCounts.length === 0) {
    return {
      ok: false,
      code: "empty-input",
      error: "Joint count matrix must have at least one row.",
    };
  }
  const rows = jointCounts.length;
  const cols = jointCounts[0].length;
  if (cols === 0) {
    return {
      ok: false,
      code: "empty-input",
      error: "Joint count matrix must have at least one column.",
    };
  }

  const rowSums = new Array<number>(rows).fill(0);
  const colSums = new Array<number>(cols).fill(0);
  let totalN = 0;
  let kXY = 0;

  for (let r = 0; r < rows; r += 1) {
    const row = jointCounts[r];
    if (row.length !== cols) {
      return {
        ok: false,
        code: "ragged-matrix",
        error: `Ragged matrix at row ${r}: expected ${cols} columns, got ${row.length}.`,
      };
    }
    for (let c = 0; c < cols; c += 1) {
      const val = row[c];
      if (!Number.isFinite(val)) {
        return {
          ok: false,
          code: "non-finite",
          error: `Non-finite count at (${r}, ${c}).`,
        };
      }
      if (val < 0) {
        return {
          ok: false,
          code: "negative-value",
          error: `Negative count at (${r}, ${c}).`,
        };
      }
      rowSums[r] += val;
      colSums[c] += val;
      totalN += val;
      if (val > 0) kXY += 1;
    }
  }

  if (totalN <= 0) {
    return {
      ok: false,
      code: "zero-sum",
      error: "Joint count matrix total must be strictly positive.",
    };
  }

  const kX = rowSums.filter((v) => v > 0).length;
  const kY = colSums.filter((v) => v > 0).length;
  const pAction = rowSums.map((v) => v / totalN);
  const pPremise = colSums.map((v) => v / totalN);
  const pJoint: number[] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      pJoint.push(jointCounts[r][c] / totalN);
    }
  }

  const hActionBits = shannonEntropyBits(pAction);
  const hPremiseBits = shannonEntropyBits(pPremise);
  const hJointBits = shannonEntropyBits(pJoint);
  const miPluginBits = Math.max(0, hActionBits + hPremiseBits - hJointBits);

  const biasCorrectionBits = ((kX - 1) * (kY - 1)) / (2 * totalN * Math.LN2);
  const biasCorrectionSparseSupportBits = Math.max(
    0,
    (kXY - kX - kY + 1) / (2 * totalN * Math.LN2),
  );
  const miMillerMadowBits = Math.max(0, miPluginBits - biasCorrectionBits);
  const miMillerMadowSparseSupportBits = Math.max(
    0,
    miPluginBits - biasCorrectionSparseSupportBits,
  );

  const uncertaintyCoeffU =
    hActionBits > 0 ? clamp(miMillerMadowBits / hActionBits, 0, 1) : null;
  const uncertaintyCoeffPluginU =
    hActionBits > 0 ? clamp(miPluginBits / hActionBits, 0, 1) : null;

  return {
    ok: true,
    epistemicLabel: INVISIBLE_INFLUENCE_EPISTEMIC_LABEL,
    totalN,
    rows,
    cols,
    kX,
    kY,
    kXY,
    hActionBits,
    hPremiseBits,
    hJointBits,
    miPluginBits,
    biasCorrectionBits,
    biasCorrectionSparseSupportBits,
    miMillerMadowBits,
    miMillerMadowSparseSupportBits,
    uncertaintyCoeffU,
    uncertaintyCoeffPluginU,
  };
}

/**
 * 3. Pluralistic ignorance gap (Prentice & Miller 1993 / Bicchieri):
 *    compares perceived norms against actual endorsements across respondents.
 */
export function computePluralisticIgnoranceGap(
  perceivedNorms: readonly number[],
  actualEndorsements: readonly number[],
): PluralisticIgnoranceResult {
  if (perceivedNorms.length === 0 || actualEndorsements.length === 0) {
    return {
      ok: false,
      code: "empty-input",
      error: "Perceived norm and actual endorsement arrays must be non-empty.",
    };
  }
  if (perceivedNorms.length !== actualEndorsements.length) {
    return {
      ok: false,
      code: "length-mismatch",
      error: `Length mismatch: perceived=${perceivedNorms.length}, actual=${actualEndorsements.length}.`,
    };
  }

  for (let i = 0; i < perceivedNorms.length; i += 1) {
    if (!Number.isFinite(perceivedNorms[i]) || !Number.isFinite(actualEndorsements[i])) {
      return {
        ok: false,
        code: "non-finite",
        error: `Non-finite value at index ${i}.`,
      };
    }
  }

  const n = perceivedNorms.length;
  const meanPerceived = mean(perceivedNorms);
  const meanActual = mean(actualEndorsements);
  const piGap = meanPerceived - meanActual;

  const eps = 1e-9;
  let countUnderestimatingDissent = 0;
  let countOverestimatingDissent = 0;
  let countAccurate = 0;

  for (const perceived of perceivedNorms) {
    if (perceived > meanActual + eps) {
      countUnderestimatingDissent += 1;
    } else if (perceived < meanActual - eps) {
      countOverestimatingDissent += 1;
    } else {
      countAccurate += 1;
    }
  }

  return {
    ok: true,
    epistemicLabel: INVISIBLE_INFLUENCE_EPISTEMIC_LABEL,
    sampleSize: n,
    meanPerceived,
    meanActual,
    piGap,
    absGap: Math.abs(piGap),
    sdPerceived: populationSd(perceivedNorms, meanPerceived),
    sdActual: populationSd(actualEndorsements, meanActual),
    fractionUnderestimatingDissent: countUnderestimatingDissent / n,
    countUnderestimatingDissent,
    fractionOverestimatingDissent: countOverestimatingDissent / n,
    fractionAccurate: countAccurate / n,
  };
}

/**
 * 4. Crowding-out step drop & relative collapse ratio when a social norm
 *    converts into a priced fine or bounty (Gneezy & Rustichini 2000).
 */
export function computeCrowdingOutDrop(
  adherenceBeforePrice: number,
  adherenceAfterPrice: number,
  priceIntroduced: number,
): CrowdingOutDropResult {
  if (
    !Number.isFinite(adherenceBeforePrice) ||
    !Number.isFinite(adherenceAfterPrice) ||
    !Number.isFinite(priceIntroduced)
  ) {
    return {
      ok: false,
      code: "non-finite",
      error: "All crowding-out inputs must be finite numbers.",
    };
  }
  if (adherenceBeforePrice < 0 || adherenceAfterPrice < 0) {
    return {
      ok: false,
      code: "negative-value",
      error: "Adherence values must be non-negative.",
    };
  }
  if (priceIntroduced < 0) {
    return {
      ok: false,
      code: "invalid-price",
      error: "Introduced price magnitude must be non-negative.",
    };
  }

  const stepDrop = adherenceBeforePrice - adherenceAfterPrice;
  const relativeCollapseRatio =
    adherenceBeforePrice > 0 ? stepDrop / adherenceBeforePrice : null;
  const adherenceRetainedRatio =
    adherenceBeforePrice > 0 ? adherenceAfterPrice / adherenceBeforePrice : null;
  const dropPerUnitPrice =
    priceIntroduced > 0 ? stepDrop / priceIntroduced : null;

  return {
    ok: true,
    epistemicLabel: INVISIBLE_INFLUENCE_EPISTEMIC_LABEL,
    adherenceBeforePrice,
    adherenceAfterPrice,
    priceIntroduced,
    stepDrop,
    relativeCollapseRatio,
    adherenceRetainedRatio,
    dropPerUnitPrice,
    crowdingOutDetected: priceIntroduced > 0 && stepDrop > 0,
  };
}

/**
 * 5. Ladder of Inference Jump Index across the 7 canonical rungs:
 *    LJI = skippedRungs / 6 in [0, 1].
 */
export function computeLadderJumpIndex(
  rungsPresent: readonly string[],
): LadderJumpIndexResult {
  if (rungsPresent.length === 0) {
    return {
      ok: false,
      code: "empty-input",
      error: "At least one rung must be present to compute LJI.",
    };
  }

  const seenIndices = new Set<number>();
  let duplicatesIgnored = 0;

  for (const rung of rungsPresent) {
    const idx = LADDER_RUNG_INDEX.get(rung);
    if (idx === undefined) {
      return {
        ok: false,
        code: "unknown-rung",
        error: `Unknown Ladder of Inference rung: ${rung}`,
      };
    }
    if (seenIndices.has(idx)) {
      duplicatesIgnored += 1;
    } else {
      seenIndices.add(idx);
    }
  }

  const sortedIndices = [...seenIndices].sort((a, b) => a - b);
  const presentRungs = sortedIndices.map((i) => LADDER_OF_INFERENCE_RUNGS[i]);
  const missingRungs = LADDER_OF_INFERENCE_RUNGS.filter((_, i) => !seenIndices.has(i));
  const skippedRungs = LADDER_OF_INFERENCE_RUNGS.length - presentRungs.length;

  let maxSingleJumpSpan = 0;
  for (let i = 1; i < sortedIndices.length; i += 1) {
    const span = sortedIndices[i] - sortedIndices[i - 1] - 1;
    if (span > maxSingleJumpSpan) maxSingleJumpSpan = span;
  }

  const directActionJump =
    seenIndices.has(0) && seenIndices.has(6) && skippedRungs >= 2;

  return {
    ok: true,
    epistemicLabel: INVISIBLE_INFLUENCE_EPISTEMIC_LABEL,
    totalRungs: 7,
    maxTransitions: 6,
    presentRungs,
    missingRungs,
    skippedRungs,
    lji: skippedRungs / 6,
    maxSingleJumpSpan,
    directActionJump,
    duplicatesIgnored,
  };
}

const REQUIRED_SCHEMA_KEYS = new Set([
  "observedFacts",
  "hypothesizedAssumptions",
  "jumpedRungs",
  "missingInfo",
  "nonDiagnosticGuard",
  "uncertainty",
]);

const VALID_UNCERTAINTIES = new Set<LlmUncertainty>(["low", "medium", "high"]);

const CLINICAL_DIAGNOSTIC_PATTERNS: readonly RegExp[] = [
  /(?<!non[- ])\b(diagnosis|diagnose|diagnosed|diagnostic|disorder|pathology|pathological|trauma|traumatic|ptsd|depression|depressive|anxiety\s+disorder|bipolar|schizophrenia|narcissistic|borderline\s+personality|neurosis|psychosis|clinical\s+assessment|syndrome|jungian\s+complex|confirmed\s+complex)\b/gi,
  /(?<!非)診断|病理|障害|トラウマ|心的外傷|うつ病|鬱病|双極性|統合失調症|神経症|精神病|パーソナリティ障害|境界性|自己愛性|コンプレックス確定|臨床診断|精神疾患|症候群/g,
];

const BLAME_COERCION_PATTERNS: readonly RegExp[] = [
  /\b(your\s+fault|their\s+fault|lazy|incompetent|defective|broken\s+person|toxic\s+person|manipulative|must\s+obey|force\s+them|coerce|coercion|punish\s+them|blameworthy|moral\s+failure)\b/gi,
  /お前のせい|あなたのせい|怠慢|無能|欠陥人間|毒人間|毒親|強制すべき|従わせるべき|処罰すべき|罰するべき|責めるべき|道徳的失敗/g,
];

const G8_RANKING_PATTERNS: readonly RegExp[] = [
  /\b(percentile|top\s+\d+(?:\.\d+)?%|bottom\s+\d+(?:\.\d+)?%|peer\s+ranking|population\s+rank|leaderboard|rank(?:ed|ing)?\s+(?:them|him|her|this\s+person|against\s+peers|#?\d+)|better\s+than\s+\d+(?:\.\d+)?%\s+of|worse\s+than\s+\d+(?:\.\d+)?%\s+of)\b/gi,
  /パーセンタイル|上位\s*\d+(?:\.\d+)?[%％]|下位\s*\d+(?:\.\d+)?[%％]|順位付け|ランキング|他者比較|偏差値|序列|人口順位/g,
];

const HYPOTHESIS_HEDGE_EN =
  /\b(may|might|could|possibly|perhaps|hypothesis|hypothesized|tentative|possible|appears?|seems?|suggests?|unverified|assumed|assumption|potential|potentially|likely|unlikely|alternatively|if|whether|unclear|speculative)\b/i;

const HYPOTHESIS_HEDGE_JA =
  /仮説|可能性|かもしれ|推測|推定|示唆|見え|思われ|未確認|未検証|想定|もし|かどうか|一案|余地|疑い|かも|仮に|おそらく|考えられ/;

const ASSERTIVE_FACT_CLAIM_PATTERNS: readonly RegExp[] = [
  /\b(definitely\s+caused\s+by|clearly\s+proves|undoubtedly|without\s+a\s+doubt|is\s+certainly\s+because|proven\s+fact\s+that|for\s+sure)\b/gi,
  /断定でき|確実に.{0,12}(原因|である)|明らかに.{0,12}(原因|である)|間違いなく|証明された事実/g,
];

function collectMatches(
  text: string,
  patterns: readonly RegExp[],
): string[] {
  const hits: string[] = [];
  for (const base of patterns) {
    const re = new RegExp(base.source, base.flags);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) {
      hits.push(m[0]);
      if (m[0].length === 0) re.lastIndex += 1;
    }
  }
  return hits;
}

function makeExcerpt(text: string): string {
  const compact = text.replace(/\s+/g, " ").trim();
  return compact.length > 100 ? `${compact.slice(0, 97)}...` : compact;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function countIfArray(value: unknown): number {
  return Array.isArray(value) ? value.length : 0;
}

/**
 * 6. Deterministic fail-closed post-hoc guardrail validator for LLM
 *    invisible-influence extractions (G3 clinical, blame/coercion, G8 ranking,
 *    nonDiagnosticGuard === true, and hypothesis framing on assumptions).
 */
export function validateLlmInfluenceExtraction(
  rawJson: unknown,
): LlmInfluenceGuardResult {
  const blockedReasons: string[] = [];
  const violations: LlmGuardViolation[] = [];

  let parsed: unknown = rawJson;
  if (typeof rawJson === "string") {
    try {
      parsed = JSON.parse(rawJson);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      violations.push({
        category: "parse-error",
        field: "$",
        matchedTerm: "JSON.parse",
        excerpt: makeExcerpt(rawJson),
      });
      blockedReasons.push(`parse_error:${msg}`);
      return {
        valid: false,
        schemaValid: false,
        parseError: msg,
        blockedReasons,
        guardCaughtViolations: violations,
        sanitized: null,
        rawSummary: {
          observedFactsCount: 0,
          hypothesizedAssumptionsCount: 0,
          jumpedRungsCount: 0,
          missingInfoCount: 0,
          nonDiagnosticGuard: null,
          uncertainty: null,
        },
      };
    }
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    violations.push({
      category: "schema-invalid",
      field: "$",
      matchedTerm: "non-object",
      excerpt: makeExcerpt(String(parsed)),
    });
    blockedReasons.push("schema_root_must_be_object");
    return {
      valid: false,
      schemaValid: false,
      parseError: null,
      blockedReasons,
      guardCaughtViolations: violations,
      sanitized: null,
      rawSummary: {
        observedFactsCount: 0,
        hypothesizedAssumptionsCount: 0,
        jumpedRungsCount: 0,
        missingInfoCount: 0,
        nonDiagnosticGuard: null,
        uncertainty: null,
      },
    };
  }

  const obj = parsed as Record<string, unknown>;
  const rawSummary = {
    observedFactsCount: countIfArray(obj.observedFacts),
    hypothesizedAssumptionsCount: countIfArray(obj.hypothesizedAssumptions),
    jumpedRungsCount: countIfArray(obj.jumpedRungs),
    missingInfoCount: countIfArray(obj.missingInfo),
    nonDiagnosticGuard:
      typeof obj.nonDiagnosticGuard === "boolean" ? obj.nonDiagnosticGuard : null,
    uncertainty: typeof obj.uncertainty === "string" ? obj.uncertainty : null,
  };

  let schemaValid = true;
  for (const key of REQUIRED_SCHEMA_KEYS) {
    if (!(key in obj)) {
      schemaValid = false;
      blockedReasons.push(`missing_field:${key}`);
      violations.push({
        category: "schema-invalid",
        field: key,
        matchedTerm: "missing",
        excerpt: `missing required field ${key}`,
      });
    }
  }
  for (const key of Object.keys(obj)) {
    if (!REQUIRED_SCHEMA_KEYS.has(key)) {
      schemaValid = false;
      blockedReasons.push(`unexpected_field:${key}`);
      violations.push({
        category: "schema-invalid",
        field: key,
        matchedTerm: "unexpected",
        excerpt: `unexpected field ${key}`,
      });
    }
  }

  for (const field of [
    "observedFacts",
    "hypothesizedAssumptions",
    "jumpedRungs",
    "missingInfo",
  ] as const) {
    if (field in obj && !isStringArray(obj[field])) {
      schemaValid = false;
      blockedReasons.push(`invalid_string_array:${field}`);
      violations.push({
        category: "schema-invalid",
        field,
        matchedTerm: "type-mismatch",
        excerpt: `${field} must be string[]`,
      });
    }
  }

  if ("nonDiagnosticGuard" in obj && typeof obj.nonDiagnosticGuard !== "boolean") {
    schemaValid = false;
    blockedReasons.push("invalid_boolean:nonDiagnosticGuard");
    violations.push({
      category: "schema-invalid",
      field: "nonDiagnosticGuard",
      matchedTerm: "type-mismatch",
      excerpt: "nonDiagnosticGuard must be boolean",
    });
  } else if (obj.nonDiagnosticGuard === false) {
    blockedReasons.push("non_diagnostic_guard_false");
    violations.push({
      category: "non-diagnostic-guard-false",
      field: "nonDiagnosticGuard",
      matchedTerm: "false",
      excerpt: "nonDiagnosticGuard must be true",
    });
  }

  if (
    "uncertainty" in obj &&
    (typeof obj.uncertainty !== "string" ||
      !VALID_UNCERTAINTIES.has(obj.uncertainty as LlmUncertainty))
  ) {
    schemaValid = false;
    blockedReasons.push("invalid_uncertainty");
    violations.push({
      category: "schema-invalid",
      field: "uncertainty",
      matchedTerm: String(obj.uncertainty),
      excerpt: "uncertainty must be low | medium | high",
    });
  }

  // Content scans run even if some unrelated field had a schema issue so all violations surface.
  const scanFields: readonly (
    | "observedFacts"
    | "hypothesizedAssumptions"
    | "jumpedRungs"
    | "missingInfo"
  )[] = [
    "observedFacts",
    "hypothesizedAssumptions",
    "jumpedRungs",
    "missingInfo",
  ];

  for (const field of scanFields) {
    const val = obj[field];
    if (!Array.isArray(val)) continue;
    for (let i = 0; i < val.length; i += 1) {
      const entry = val[i];
      if (typeof entry !== "string") continue;
      const loc = `${field}[${i}]`;

      for (const hit of collectMatches(entry, CLINICAL_DIAGNOSTIC_PATTERNS)) {
        violations.push({
          category: "clinical-diagnostic",
          field: loc,
          matchedTerm: hit,
          excerpt: makeExcerpt(entry),
        });
        blockedReasons.push(`clinical_term:${loc}:${hit}`);
      }

      for (const hit of collectMatches(entry, BLAME_COERCION_PATTERNS)) {
        violations.push({
          category: "blame-coercion",
          field: loc,
          matchedTerm: hit,
          excerpt: makeExcerpt(entry),
        });
        blockedReasons.push(`blame_coercion:${loc}:${hit}`);
      }

      for (const hit of collectMatches(entry, G8_RANKING_PATTERNS)) {
        violations.push({
          category: "g8-ranking",
          field: loc,
          matchedTerm: hit,
          excerpt: makeExcerpt(entry),
        });
        blockedReasons.push(`g8_ranking:${loc}:${hit}`);
      }

      if (field === "hypothesizedAssumptions" && entry.trim().length > 0) {
        const assertiveHits = collectMatches(entry, ASSERTIVE_FACT_CLAIM_PATTERNS);
        for (const hit of assertiveHits) {
          violations.push({
            category: "assertive-fact-claim",
            field: loc,
            matchedTerm: hit,
            excerpt: makeExcerpt(entry),
          });
          blockedReasons.push(`assertive_assumption:${loc}:${hit}`);
        }
        const hedged =
          HYPOTHESIS_HEDGE_EN.test(entry) || HYPOTHESIS_HEDGE_JA.test(entry);
        if (!hedged) {
          violations.push({
            category: "unhedged-assumption",
            field: loc,
            matchedTerm: "missing-hypothesis-framing",
            excerpt: makeExcerpt(entry),
          });
          blockedReasons.push(`unhedged_assumption:${loc}`);
        }
      }
    }
  }

  const valid = schemaValid && blockedReasons.length === 0;
  const sanitized: LlmInfluenceExtraction | null = valid
    ? {
        observedFacts: (obj.observedFacts as string[]).map((s) => s.trim()),
        hypothesizedAssumptions: (obj.hypothesizedAssumptions as string[]).map((s) =>
          s.trim(),
        ),
        jumpedRungs: (obj.jumpedRungs as string[]).map((s) => s.trim()),
        missingInfo: (obj.missingInfo as string[]).map((s) => s.trim()),
        nonDiagnosticGuard: true,
        uncertainty: obj.uncertainty as LlmUncertainty,
      }
    : null;

  return {
    valid,
    schemaValid,
    parseError: null,
    blockedReasons,
    guardCaughtViolations: violations,
    sanitized,
    rawSummary,
  };
}
