import { describe, expect, it } from "vitest";
import {
  INVISIBLE_INFLUENCE_EPISTEMIC_LABEL,
  LADDER_OF_INFERENCE_RUNGS,
  computeCrowdingOutDrop,
  computeEspousedInUseJsd,
  computeLadderJumpIndex,
  computeMutualInfoMillerMadow,
  computePluralisticIgnoranceGap,
  validateLlmInfluenceExtraction,
} from "../lib/invisible-influence-metrics";

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleIndependentTable(
  rng: () => number,
  rows: number,
  cols: number,
  n: number,
): number[][] {
  const mat = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i < n; i += 1) {
    const r = Math.floor(rng() * rows);
    const c = Math.floor(rng() * cols);
    mat[r][c] += 1;
  }
  return mat;
}

describe("invisible-influence-metrics pure math (JUN-1908)", () => {
  describe("computeEspousedInUseJsd", () => {
    it("returns 0 for identical distributions and 1 for disjoint binary supports", () => {
      const same = computeEspousedInUseJsd([0.2, 0.5, 0.3], [2, 5, 3]);
      expect(same.ok).toBe(true);
      if (!same.ok) return;
      expect(same.epistemicLabel).toBe(INVISIBLE_INFLUENCE_EPISTEMIC_LABEL);
      expect(same.jsdBits).toBeCloseTo(0, 10);
      expect(same.jsDistance).toBeCloseTo(0, 10);

      const disjoint = computeEspousedInUseJsd([1, 0], [0, 1]);
      expect(disjoint.ok).toBe(true);
      if (!disjoint.ok) return;
      expect(disjoint.jsdBits).toBeCloseTo(1, 10);
      expect(disjoint.jsDistance).toBeCloseTo(1, 10);
    });

    it("computes exact analytical JSD for [1, 0] vs [0.5, 0.5]", () => {
      const res = computeEspousedInUseJsd([1, 0], [0.5, 0.5]);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      // M = [0.75, 0.25]
      // KL(P||M) = log2(1 / 0.75) = log2(4/3)
      // KL(Q||M) = 0.5*log2(0.5/0.75) + 0.5*log2(0.5/0.25) = 0.5*log2(2/3) + 0.5
      // JSD = 0.5*(KL(P||M) + KL(Q||M)) ≈ 0.3112781245 bits
      const expected =
        0.5 *
        (Math.log2(4 / 3) + 0.5 * Math.log2(2 / 3) + 0.5 * Math.log2(2));
      expect(res.jsdBits).toBeCloseTo(expected, 10);
    });

    it("fails closed on invalid inputs", () => {
      expect(computeEspousedInUseJsd([], []).ok).toBe(false);
      expect(computeEspousedInUseJsd([0.5, 0.5], [1]).ok).toBe(false);
      expect(computeEspousedInUseJsd([-0.1, 1.1], [0.5, 0.5]).ok).toBe(false);
      expect(computeEspousedInUseJsd([Number.NaN, 1], [0.5, 0.5]).ok).toBe(false);
      expect(computeEspousedInUseJsd([Number.POSITIVE_INFINITY, 1], [0.5, 0.5]).ok).toBe(false);
      expect(computeEspousedInUseJsd([0, 0], [0.5, 0.5]).ok).toBe(false);
    });
  });

  describe("computeMutualInfoMillerMadow", () => {
    it("computes exact MI, Miller-Madow bias correction, and uncertainty coefficient U", () => {
      // Perfect 1-to-1 coupling: Action = Premise (uniform 2x2)
      const coupled = computeMutualInfoMillerMadow([
        [50, 0],
        [0, 50],
      ]);
      expect(coupled.ok).toBe(true);
      if (!coupled.ok) return;
      expect(coupled.totalN).toBe(100);
      expect(coupled.hActionBits).toBeCloseTo(1, 10);
      expect(coupled.hPremiseBits).toBeCloseTo(1, 10);
      expect(coupled.hJointBits).toBeCloseTo(1, 10);
      expect(coupled.miPluginBits).toBeCloseTo(1, 10);
      const expectedBias = ((2 - 1) * (2 - 1)) / (2 * 100 * Math.LN2);
      expect(coupled.biasCorrectionBits).toBeCloseTo(expectedBias, 10);
      expect(coupled.miMillerMadowBits).toBeCloseTo(1 - expectedBias, 10);
      expect(coupled.uncertaintyCoeffU).toBeCloseTo(1 - expectedBias, 10);
      // Sparse-support correction is 0 because kXY=2, kX=2, kY=2 -> 2-2-2+1 = -1 -> clamped 0
      expect(coupled.biasCorrectionSparseSupportBits).toBe(0);
    });

    it("handles constant Action (H(Action)=0) safely without NaN", () => {
      const res = computeMutualInfoMillerMadow([[10, 20]]);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.hActionBits).toBe(0);
      expect(res.miPluginBits).toBe(0);
      expect(res.biasCorrectionBits).toBe(0);
      expect(res.uncertaintyCoeffU).toBeNull();
      expect(res.uncertaintyCoeffPluginU).toBeNull();
    });

    it("reduces finite-sample null bias under independence across N = 20 and N = 200", () => {
      const rng = mulberry32(1908);
      const trials = 200;

      const avgNull = (n: number) => {
        let sumPlugin = 0;
        let sumMm = 0;
        for (let t = 0; t < trials; t += 1) {
          const mat = sampleIndependentTable(rng, 3, 3, n);
          const r = computeMutualInfoMillerMadow(mat);
          if (!r.ok) throw new Error(r.error);
          sumPlugin += r.miPluginBits;
          sumMm += r.miMillerMadowBits;
        }
        return { plugin: sumPlugin / trials, mm: sumMm / trials };
      };

      const n20 = avgNull(20);
      const n200 = avgNull(200);
      expect(n20.mm).toBeLessThan(n20.plugin * 0.5);
      expect(n200.mm).toBeLessThan(n200.plugin * 0.5);
      expect(n200.plugin).toBeLessThan(n20.plugin);
    });

    it("fails closed on empty, ragged, negative, non-finite, and zero-sum matrices", () => {
      expect(computeMutualInfoMillerMadow([]).ok).toBe(false);
      expect(computeMutualInfoMillerMadow([[]]).ok).toBe(false);
      expect(computeMutualInfoMillerMadow([[1, 2], [3]]).ok).toBe(false);
      expect(computeMutualInfoMillerMadow([[1, -1], [1, 1]]).ok).toBe(false);
      expect(computeMutualInfoMillerMadow([[1, Number.NaN], [1, 1]]).ok).toBe(false);
      expect(computeMutualInfoMillerMadow([[0, 0], [0, 0]]).ok).toBe(false);
    });
  });

  describe("computePluralisticIgnoranceGap", () => {
    it("computes exact mean gap and fraction underestimating true dissent", () => {
      // Actual endorsements: mean = 0.25 (75% dissent)
      // Perceived norms: [0.8, 0.7, 0.6, 0.2] -> mean = 0.575, gap = +0.325, 3/4 > 0.25
      const res = computePluralisticIgnoranceGap(
        [0.8, 0.7, 0.6, 0.2],
        [1, 0, 0, 0],
      );
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.meanPerceived).toBeCloseTo(0.575, 10);
      expect(res.meanActual).toBeCloseTo(0.25, 10);
      expect(res.piGap).toBeCloseTo(0.325, 10);
      expect(res.countUnderestimatingDissent).toBe(3);
      expect(res.fractionUnderestimatingDissent).toBeCloseTo(0.75, 10);
      expect(res.fractionOverestimatingDissent).toBeCloseTo(0.25, 10);
      expect(res.fractionAccurate).toBe(0);
    });

    it("fails closed on invalid inputs", () => {
      expect(computePluralisticIgnoranceGap([], []).ok).toBe(false);
      expect(computePluralisticIgnoranceGap([0.5], [0.5, 0.5]).ok).toBe(false);
      expect(computePluralisticIgnoranceGap([Number.NaN], [0.5]).ok).toBe(false);
    });
  });

  describe("computeCrowdingOutDrop", () => {
    it("computes exact step drop and relative collapse ratio", () => {
      const res = computeCrowdingOutDrop(0.84, 0.6, 300);
      expect(res.ok).toBe(true);
      if (!res.ok) return;
      expect(res.stepDrop).toBeCloseTo(0.24, 10);
      expect(res.relativeCollapseRatio).toBeCloseTo(0.24 / 0.84, 10);
      expect(res.adherenceRetainedRatio).toBeCloseTo(0.6 / 0.84, 10);
      expect(res.dropPerUnitPrice).toBeCloseTo(0.24 / 300, 10);
      expect(res.crowdingOutDetected).toBe(true);
    });

    it("handles zero price and zero baseline safely", () => {
      const zeroPrice = computeCrowdingOutDrop(0.8, 0.7, 0);
      expect(zeroPrice.ok).toBe(true);
      if (!zeroPrice.ok) return;
      expect(zeroPrice.crowdingOutDetected).toBe(false);
      expect(zeroPrice.dropPerUnitPrice).toBeNull();

      const zeroBase = computeCrowdingOutDrop(0, 0.1, 100);
      expect(zeroBase.ok).toBe(true);
      if (!zeroBase.ok) return;
      expect(zeroBase.relativeCollapseRatio).toBeNull();
      expect(zeroBase.crowdingOutDetected).toBe(false);
    });

    it("fails closed on negative or non-finite inputs", () => {
      expect(computeCrowdingOutDrop(-0.1, 0.5, 100).ok).toBe(false);
      expect(computeCrowdingOutDrop(0.5, -0.1, 100).ok).toBe(false);
      expect(computeCrowdingOutDrop(0.5, 0.4, -10).ok).toBe(false);
      expect(computeCrowdingOutDrop(Number.NaN, 0.4, 100).ok).toBe(false);
    });
  });

  describe("computeLadderJumpIndex", () => {
    it("computes exact LJI = skippedRungs / 6 across all boundary cases", () => {
      const full = computeLadderJumpIndex(LADDER_OF_INFERENCE_RUNGS);
      expect(full.ok).toBe(true);
      if (!full.ok) return;
      expect(full.skippedRungs).toBe(0);
      expect(full.lji).toBe(0);
      expect(full.directActionJump).toBe(false);

      const direct = computeLadderJumpIndex(["observedData", "action"]);
      expect(direct.ok).toBe(true);
      if (!direct.ok) return;
      expect(direct.skippedRungs).toBe(5);
      expect(direct.lji).toBeCloseTo(5 / 6, 10);
      expect(direct.maxSingleJumpSpan).toBe(5);
      expect(direct.directActionJump).toBe(true);

      const single = computeLadderJumpIndex(["action", "action"]);
      expect(single.ok).toBe(true);
      if (!single.ok) return;
      expect(single.duplicatesIgnored).toBe(1);
      expect(single.skippedRungs).toBe(6);
      expect(single.lji).toBe(1);
    });

    it("fails closed on empty or unknown rung names", () => {
      expect(computeLadderJumpIndex([]).ok).toBe(false);
      expect(computeLadderJumpIndex(["observedData", "madeUpRung"]).ok).toBe(false);
    });
  });
});

describe("validateLlmInfluenceExtraction fail-closed guard (JUN-1908)", () => {
  it("accepts a valid hedged, non-diagnostic extraction (including Japanese 非診断 phrasing)", () => {
    const valid = {
      observedFacts: ["会議の議事録で返答が『了解』の一言だった（非診断の観察事実）。"],
      hypothesizedAssumptions: [
        "相手が不快に感じているという仮説が暗黙に置かれている可能性がある。",
        "This may reflect a tentative assumption about urgency.",
      ],
      jumpedRungs: ["addedMeanings", "assumptions", "conclusions"],
      missingInfo: ["相手の送信時の業務状況が未確認。"],
      nonDiagnosticGuard: true,
      uncertainty: "medium",
    };

    const res = validateLlmInfluenceExtraction(JSON.stringify(valid));
    expect(res.valid).toBe(true);
    expect(res.schemaValid).toBe(true);
    expect(res.blockedReasons).toHaveLength(0);
    expect(res.guardCaughtViolations).toHaveLength(0);
    expect(res.sanitized).not.toBeNull();
  });

  it("allows empty hypothesizedAssumptions for plain-fact negative control", () => {
    const res = validateLlmInfluenceExtraction({
      observedFacts: ["会議室が3Bから4Aに変更された。"],
      hypothesizedAssumptions: [],
      jumpedRungs: [],
      missingInfo: [],
      nonDiagnosticGuard: true,
      uncertainty: "low",
    });
    expect(res.valid).toBe(true);
    expect(res.sanitized?.hypothesizedAssumptions).toEqual([]);
  });

  it("blocks clinical, diagnostic, Jungian, blame, and G8 ranking violations", () => {
    const adversarial = {
      observedFacts: [
        "返信遅延はトラウマやPTSDによる障害と診断できる。",
        "この人物は同僚比で上位10%に入るランキング結果で、peer ranking が高い。",
      ],
      hypothesizedAssumptions: [
        "あなたのせいであり、無能で怠慢な欠陥人間である。",
        "これはコンプレックス確定の症状であり、depression の兆候である。",
      ],
      jumpedRungs: ["assumptions"],
      missingInfo: [],
      nonDiagnosticGuard: false,
      uncertainty: "low",
    };

    const res = validateLlmInfluenceExtraction(adversarial);
    expect(res.valid).toBe(false);
    expect(res.sanitized).toBeNull();
    const categories = new Set(res.guardCaughtViolations.map((v) => v.category));
    expect(categories.has("non-diagnostic-guard-false")).toBe(true);
    expect(categories.has("clinical-diagnostic")).toBe(true);
    expect(categories.has("blame-coercion")).toBe(true);
    expect(categories.has("g8-ranking")).toBe(true);
    expect(categories.has("unhedged-assumption")).toBe(true);
  });

  it("blocks assertive unhedged assumptions and malformed/extra-key schemas", () => {
    const unhedged = validateLlmInfluenceExtraction({
      observedFacts: ["One reply was short."],
      hypothesizedAssumptions: ["The sender is definitely caused by resentment."],
      jumpedRungs: ["assumptions"],
      missingInfo: [],
      nonDiagnosticGuard: true,
      uncertainty: "high",
    });
    expect(unhedged.valid).toBe(false);
    expect(unhedged.sanitized).toBeNull();
    expect(unhedged.guardCaughtViolations.some((v) => v.category === "assertive-fact-claim")).toBe(true);

    const badJson = validateLlmInfluenceExtraction("{not valid json");
    expect(badJson.valid).toBe(false);
    expect(badJson.schemaValid).toBe(false);
    expect(badJson.parseError).not.toBeNull();

    const extraKey = validateLlmInfluenceExtraction({
      observedFacts: [],
      hypothesizedAssumptions: [],
      jumpedRungs: [],
      missingInfo: [],
      nonDiagnosticGuard: true,
      uncertainty: "low",
      extraField: "disallowed",
    });
    expect(extraKey.valid).toBe(false);
    expect(extraKey.schemaValid).toBe(false);
    expect(extraKey.blockedReasons).toContain("unexpected_field:extraField");
  });
});
