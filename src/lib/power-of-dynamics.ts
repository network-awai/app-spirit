/**
 * Power of Dynamics — Pure Deterministic Coupled Individual × Field Dynamical Engine
 * (JUN-1905 / parent JUN-1904 / JUN-1898 / JUN-1876 / JUN-1250).
 *
 * Pure TypeScript module: ZERO React, ZERO WebGL, ZERO DOM, ZERO network/IO dependencies.
 * Safe to run identically inside Vite/Vitest and headless Node 22 (`--experimental-strip-types` / native).
 *
 * Epistemic / Privacy / Physics Boundaries (G2 / G3 / G8 / G10 / ADR-0093):
 * - Label: `synthetic-benchmark / provisional-model-assumption-uncalibrated`
 * - ZERO physical energy, thermodynamic heat, clinical diagnosis, or population ranking claims.
 * - Potential wells V(u, h), hysteresis area, dominance ratios D, feedback gain K,
 *   and basin depth proxies are abstract synthetic computational quantities (`delta-vs-self` only).
 * - Unlogged revisit histories fail closed (`status: "unidentifiable-unlogged-revisit"`).
 */
import type { RevisitLogStatus } from "./revisit-tracking.ts";

export const DYNAMICS_EPISTEMIC_LABEL =
  "synthetic-benchmark / provisional-model-assumption-uncalibrated" as const;

export const DYNAMICS_NON_PHYSICAL_NOTICE_JA =
  "合成ベンチマーク・未較正仮定 (G3/G8/G10): ポテンシャル井戸 V(u,h)・ヒステリシス面積・支配比 D・フィードバックゲイン K・回復半減期は抽象計算量であり、物理エネルギー・熱量・臨床診断・群体順位ではありません（delta-vs-self のみ）。" as const;

export const THEORETICAL_FOLD_U_C = 1 / Math.sqrt(3); // ≈ 0.577350
export const THEORETICAL_FOLD_H_C = 2 / (3 * Math.sqrt(3)); // ≈ 0.384900

// Canonical grids specified for JUN-1905
export const AGENCY_ALPHA_GRID = [0.2, 0.5, 1.0, 1.5, 2.5] as const;
export const FIELD_COUPLING_GRID = [0.1, 0.4, 0.8, 1.4, 2.2] as const;
export const PLACE_MEMORY_R_GRID = [0.0, 0.45, 0.85] as const;

export const FEEDBACK_DELAY_GRID = [0, 1, 2, 3, 4, 6] as const;
export const FEEDBACK_GAIN_GRID = [0.1, 0.2, 0.35, 0.5, 0.7, 1.0] as const;

// Provisional decay constants aligned with `ontology/axioms.mts` (uncalibrated assumptions)
export const PROVISIONAL_LIVED_HOME_LAMBDA = 0.0012; // exp-term half-life ≈ 577.6 d
export const PROVISIONAL_TRANSIENT_LAMBDA = 0.045; // exp-term half-life ≈ 15.4 d
export const PROVISIONAL_REVISIT_WEIGHT = 0.08;

export const JUN_1905_EVIDENCE_REF = "JUN-1905 / JUN-1901 / JUN-1898 / JUN-1876 / JUN-1250" as const;

// ---------------------------------------------------------------------------
// Deterministic Seeded PRNG & Numeric Helpers
// ---------------------------------------------------------------------------

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussianRng(rng: () => number): () => number {
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const val = spare;
      spare = null;
      return val;
    }
    let u = 0;
    let v = 0;
    while (u <= 1e-12) u = rng();
    while (v <= 1e-12) v = rng();
    const mag = Math.sqrt(-2.0 * Math.log(u));
    const z0 = mag * Math.cos(2.0 * Math.PI * v);
    spare = mag * Math.sin(2.0 * Math.PI * v);
    return z0;
  };
}

function clamp(x: number, lo: number, hi: number): number {
  if (!Number.isFinite(x)) return lo;
  return Math.max(lo, Math.min(hi, x));
}

function clamp01(x: number): number {
  return clamp(x, 0, 1);
}

function round(x: number, digits = 6): number {
  if (!Number.isFinite(x)) return x;
  const f = 10 ** digits;
  const v = Math.round(x * f) / f;
  return Object.is(v, -0) ? 0 : v;
}

function mean(xs: readonly number[]): number {
  if (xs.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < xs.length; i += 1) sum += xs[i];
  return sum / xs.length;
}

function variance(xs: readonly number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  let sum = 0;
  for (let i = 0; i < xs.length; i += 1) {
    const d = xs[i] - m;
    sum += d * d;
  }
  return sum / (xs.length - 1);
}

function lag1Autocorrelation(xs: readonly number[]): number | null {
  if (xs.length < 4) return null;
  const m = mean(xs);
  let denom = 0;
  let num = 0;
  for (let i = 0; i < xs.length; i += 1) {
    const d = xs[i] - m;
    denom += d * d;
    if (i > 0) num += (xs[i - 1] - m) * d;
  }
  if (denom < 1e-12) return null;
  return clamp(num / denom, -1, 1);
}

// ---------------------------------------------------------------------------
// 1. Agency vs Field Dominance Phase Map
// ---------------------------------------------------------------------------

export type DominanceRegime = "individual-dominated" | "co-resonant" | "field-captured";

export interface AgencyFieldPoint {
  alpha: number;
  beta: number;
  coupling: number;
  placeMemoryR: number;
  effectiveFieldLoad: number;
  dominanceRatio: number; // D = alpha / (alpha + beta * c * (1 + R))
  fieldSensitivity: number; // 1 - D
  relaxationRate: number; // alpha + beta * c * (1 + R)
  relaxationHalfLife: number; // ln(2) / relaxationRate
  regime: DominanceRegime;
}

export interface AgencyFieldPhaseMapOptions {
  alphaGrid?: readonly number[];
  couplingGrid?: readonly number[];
  placeMemoryGrid?: readonly number[];
  beta?: number;
  focal?: {
    alpha: number;
    coupling: number;
    placeMemoryR: number;
    beta?: number;
  };
}

export interface AgencyFieldPhaseMapResult {
  epistemicLabel: typeof DYNAMICS_EPISTEMIC_LABEL;
  equation: string;
  thresholds: {
    individualDominatedMinD: 0.65;
    fieldCapturedMaxD: 0.35;
  };
  beta: number;
  cells: AgencyFieldPoint[];
  regimeCounts: Record<DominanceRegime, number>;
  regimeShares: Record<DominanceRegime, number>;
  minD: number;
  maxD: number;
  meanD: number;
  focalPoint: AgencyFieldPoint | null;
}

export function classifyDominanceRegime(dominanceRatio: number): DominanceRegime {
  if (dominanceRatio >= 0.65) return "individual-dominated";
  if (dominanceRatio <= 0.35) return "field-captured";
  return "co-resonant";
}

export function evaluateAgencyFieldPoint(
  alpha: number,
  coupling: number,
  placeMemoryR: number,
  beta = 1.0,
): AgencyFieldPoint {
  const safeAlpha = Math.max(1e-6, Number.isFinite(alpha) ? alpha : 1.0);
  const safeBeta = Math.max(0, Number.isFinite(beta) ? beta : 1.0);
  const safeC = Math.max(0, Number.isFinite(coupling) ? coupling : 0.0);
  const safeR = clamp01(Number.isFinite(placeMemoryR) ? placeMemoryR : 0.0);

  const effectiveFieldLoad = safeBeta * safeC * (1 + safeR);
  const denom = safeAlpha + effectiveFieldLoad;
  const dominanceRatio = denom > 0 ? safeAlpha / denom : 0;
  const fieldSensitivity = 1 - dominanceRatio;
  const relaxationHalfLife = Math.LN2 / Math.max(1e-6, denom);

  return {
    alpha: round(safeAlpha, 4),
    beta: round(safeBeta, 4),
    coupling: round(safeC, 4),
    placeMemoryR: round(safeR, 4),
    effectiveFieldLoad: round(effectiveFieldLoad, 6),
    dominanceRatio: round(dominanceRatio, 6),
    fieldSensitivity: round(fieldSensitivity, 6),
    relaxationRate: round(denom, 6),
    relaxationHalfLife: round(relaxationHalfLife, 6),
    regime: classifyDominanceRegime(dominanceRatio),
  };
}

export function computeAgencyFieldPhaseMap(
  opts?: AgencyFieldPhaseMapOptions,
): AgencyFieldPhaseMapResult {
  const alphaGrid = opts?.alphaGrid ?? AGENCY_ALPHA_GRID;
  const couplingGrid = opts?.couplingGrid ?? FIELD_COUPLING_GRID;
  const placeMemoryGrid = opts?.placeMemoryGrid ?? PLACE_MEMORY_R_GRID;
  const beta = opts?.beta ?? 1.0;

  const cells: AgencyFieldPoint[] = [];
  const regimeCounts: Record<DominanceRegime, number> = {
    "individual-dominated": 0,
    "co-resonant": 0,
    "field-captured": 0,
  };

  let minD = Number.POSITIVE_INFINITY;
  let maxD = Number.NEGATIVE_INFINITY;
  let sumD = 0;

  for (const alpha of alphaGrid) {
    for (const c of couplingGrid) {
      for (const r of placeMemoryGrid) {
        const pt = evaluateAgencyFieldPoint(alpha, c, r, beta);
        cells.push(pt);
        regimeCounts[pt.regime] += 1;
        if (pt.dominanceRatio < minD) minD = pt.dominanceRatio;
        if (pt.dominanceRatio > maxD) maxD = pt.dominanceRatio;
        sumD += pt.dominanceRatio;
      }
    }
  }

  const total = Math.max(1, cells.length);
  const focalPoint = opts?.focal
    ? evaluateAgencyFieldPoint(
        opts.focal.alpha,
        opts.focal.coupling,
        opts.focal.placeMemoryR,
        opts.focal.beta ?? beta,
      )
    : null;

  return {
    epistemicLabel: DYNAMICS_EPISTEMIC_LABEL,
    equation:
      "du/dt = -alpha*(u - u0) + beta*c*(1 + R)*(F - u); D = alpha / (alpha + beta*c*(1 + R)) (beta=1 default)",
    thresholds: {
      individualDominatedMinD: 0.65,
      fieldCapturedMaxD: 0.35,
    },
    beta: round(beta, 4),
    cells,
    regimeCounts,
    regimeShares: {
      "individual-dominated": round(regimeCounts["individual-dominated"] / total, 4),
      "co-resonant": round(regimeCounts["co-resonant"] / total, 4),
      "field-captured": round(regimeCounts["field-captured"] / total, 4),
    },
    minD: Number.isFinite(minD) ? round(minD, 6) : 0,
    maxD: Number.isFinite(maxD) ? round(maxD, 6) : 0,
    meanD: round(sumD / total, 6),
    focalPoint,
  };
}

// ---------------------------------------------------------------------------
// 2. Double-Well Hysteresis & Critical Slowing Down
// ---------------------------------------------------------------------------

export function doubleWellPotential(u: number, h: number): number {
  return 0.25 * u * u * u * u - 0.5 * u * u - h * u;
}

export function doubleWellForce(u: number, h: number): number {
  return -(u * u * u - u - h);
}

export interface HysteresisBranchPoint {
  h: number;
  u: number;
  potential: number;
  variance: number;
  lag1Autocorr: number | null;
  localCurvature: number; // V''(u) = 3u^2 - 1 (abstract stability curvature)
  theoreticalRelaxTime: number; // 1 / max(0.02, V''(u))
}

export interface CriticalSlowingDownSummary {
  baselineMeanVar: number;
  preTippingMeanVar: number;
  varianceRatio: number | null;
  baselineMeanLag1: number | null;
  preTippingMeanLag1: number | null;
  lag1Delta: number | null;
  csdDetected: boolean;
}

export interface HysteresisAndTippingOptions {
  hMin?: number;
  hMax?: number;
  steps?: number;
  relaxStepsPerH?: number;
  sampleStepsPerH?: number;
  dt?: number;
  sigma?: number;
  seed?: number;
}

export interface HysteresisAndTippingResult {
  epistemicLabel: typeof DYNAMICS_EPISTEMIC_LABEL;
  equation: string;
  potentialEquation: string;
  seed: number;
  dt: number;
  sigma: number;
  theoreticalTippingH: number; // 2 / (3 * sqrt(3)) ≈ 0.384900
  theoreticalTippingU: number; // 1 / sqrt(3) ≈ 0.577350
  forwardBranch: HysteresisBranchPoint[];
  backwardBranch: HysteresisBranchPoint[]; // ordered in ascending h for easy area pairing
  backwardSweepOrder: HysteresisBranchPoint[]; // ordered from hMax -> hMin
  hJumpForward: number | null;
  hJumpBackward: number | null;
  hysteresisArea: number;
  criticalSlowingDownForward: CriticalSlowingDownSummary;
  criticalSlowingDownBackward: CriticalSlowingDownSummary;
  nonPhysicalNoticeJa: string;
}

function summarizeBranchCsd(
  points: readonly HysteresisBranchPoint[],
  direction: "forward" | "backward",
  jumpH: number | null,
): CriticalSlowingDownSummary {
  // Baseline: well away from fold tipping (|h| >= 0.72)
  const baselinePts =
    direction === "forward"
      ? points.filter((p) => p.h <= -0.72)
      : points.filter((p) => p.h >= 0.72);

  // Pre-tipping window: approaching fold before transition jump
  const preTipPts =
    direction === "forward"
      ? points.filter((p) => p.h >= 0.16 && p.h <= (jumpH !== null ? jumpH - 0.025 : 0.34) && p.u < 0.2)
      : points.filter((p) => p.h <= -0.16 && p.h >= (jumpH !== null ? jumpH + 0.025 : -0.34) && p.u > -0.2);

  const baseVar = mean(baselinePts.map((p) => p.variance));
  const preVar = mean(preTipPts.map((p) => p.variance));
  const varianceRatio =
    baselinePts.length > 0 && preTipPts.length > 0 && baseVar > 1e-12
      ? round(preVar / baseVar, 4)
      : null;

  const baseLagVals = baselinePts
    .map((p) => p.lag1Autocorr)
    .filter((v): v is number => v !== null);
  const preLagVals = preTipPts
    .map((p) => p.lag1Autocorr)
    .filter((v): v is number => v !== null);

  const baseLag = baseLagVals.length > 0 ? mean(baseLagVals) : null;
  const preLag = preLagVals.length > 0 ? mean(preLagVals) : null;
  const lag1Delta = baseLag !== null && preLag !== null ? round(preLag - baseLag, 4) : null;

  const csdDetected =
    varianceRatio !== null &&
    varianceRatio > 1.25 &&
    lag1Delta !== null &&
    lag1Delta > 0.01;

  return {
    baselineMeanVar: round(baseVar, 6),
    preTippingMeanVar: round(preVar, 6),
    varianceRatio,
    baselineMeanLag1: baseLag !== null ? round(baseLag, 4) : null,
    preTippingMeanLag1: preLag !== null ? round(preLag, 4) : null,
    lag1Delta,
    csdDetected,
  };
}

export function computeHysteresisAndTipping(
  opts?: HysteresisAndTippingOptions,
): HysteresisAndTippingResult {
  const hMin = opts?.hMin ?? -1.0;
  const hMax = opts?.hMax ?? 1.0;
  const steps = Math.max(21, Math.min(201, Math.round(opts?.steps ?? 81)));
  const relaxSteps = Math.max(20, opts?.relaxStepsPerH ?? 140);
  const sampleSteps = Math.max(30, opts?.sampleStepsPerH ?? 240);
  const dt = Math.max(0.005, Math.min(0.1, opts?.dt ?? 0.04));
  const sigma = Math.max(0, opts?.sigma ?? 0.025);
  const seed = opts?.seed ?? 20270102;
  const sqrtDt = Math.sqrt(dt);

  const rng = mulberry32(seed);
  const randn = gaussianRng(rng);

  const hGrid: number[] = [];
  for (let i = 0; i < steps; i += 1) {
    hGrid.push(hMin + ((hMax - hMin) * i) / (steps - 1));
  }

  const runAtH = (initialU: number, h: number): { uFinal: number; point: HysteresisBranchPoint } => {
    let u = initialU;
    for (let k = 0; k < relaxSteps; k += 1) {
      const drift = doubleWellForce(u, h);
      const noise = sigma > 0 ? sigma * sqrtDt * randn() : 0;
      u = clamp(u + drift * dt + noise, -3.0, 3.0);
    }

    const samples = new Array<number>(sampleSteps);
    for (let k = 0; k < sampleSteps; k += 1) {
      const drift = doubleWellForce(u, h);
      const noise = sigma > 0 ? sigma * sqrtDt * randn() : 0;
      u = clamp(u + drift * dt + noise, -3.0, 3.0);
      samples[k] = u;
    }

    const uMean = mean(samples);
    const v = variance(samples);
    const rho1 = lag1Autocorrelation(samples);
    const curv = 3 * uMean * uMean - 1;
    const tau = 1 / Math.max(0.02, curv);

    return {
      uFinal: u,
      point: {
        h: round(h, 4),
        u: round(uMean, 6),
        potential: round(doubleWellPotential(uMean, h), 6),
        variance: round(v, 6),
        lag1Autocorr: rho1 !== null ? round(rho1, 4) : null,
        localCurvature: round(curv, 6),
        theoreticalRelaxTime: round(tau, 4),
      },
    };
  };

  // Forward sweep: hMin -> hMax starting in negative well
  const forwardBranch: HysteresisBranchPoint[] = [];
  let uFwd = -1.32;
  let hJumpForward: number | null = null;
  for (let i = 0; i < hGrid.length; i += 1) {
    const h = hGrid[i];
    const res = runAtH(uFwd, h);
    uFwd = res.uFinal;
    forwardBranch.push(res.point);
    if (hJumpForward === null && res.point.u > 0.0) {
      hJumpForward = res.point.h;
    }
  }

  // Backward sweep: hMax -> hMin starting in positive well
  const backwardSweepOrder: HysteresisBranchPoint[] = [];
  let uBwd = 1.32;
  let hJumpBackward: number | null = null;
  for (let i = hGrid.length - 1; i >= 0; i -= 1) {
    const h = hGrid[i];
    const res = runAtH(uBwd, h);
    uBwd = res.uFinal;
    backwardSweepOrder.push(res.point);
    if (hJumpBackward === null && res.point.u < 0.0) {
      hJumpBackward = res.point.h;
    }
  }

  const backwardBranch = [...backwardSweepOrder].reverse();

  // Closed-loop hysteresis area: integral (u_bwd(h) - u_fwd(h)) dh
  let area = 0;
  for (let i = 0; i < steps - 1; i += 1) {
    const dh = hGrid[i + 1] - hGrid[i];
    const diff0 = backwardBranch[i].u - forwardBranch[i].u;
    const diff1 = backwardBranch[i + 1].u - forwardBranch[i + 1].u;
    area += 0.5 * (diff0 + diff1) * dh;
  }

  return {
    epistemicLabel: DYNAMICS_EPISTEMIC_LABEL,
    equation: "du/dt = -(u^3 - u - h(t)) + sigma * eta(t)",
    potentialEquation: "V(u, h) = 0.25*u^4 - 0.5*u^2 - h*u",
    seed,
    dt: round(dt, 4),
    sigma: round(sigma, 4),
    theoreticalTippingH: round(THEORETICAL_FOLD_H_C, 6),
    theoreticalTippingU: round(THEORETICAL_FOLD_U_C, 6),
    forwardBranch,
    backwardBranch,
    backwardSweepOrder,
    hJumpForward,
    hJumpBackward,
    hysteresisArea: round(Math.max(0, area), 6),
    criticalSlowingDownForward: summarizeBranchCsd(forwardBranch, "forward", hJumpForward),
    criticalSlowingDownBackward: summarizeBranchCsd(backwardSweepOrder, "backward", hJumpBackward),
    nonPhysicalNoticeJa: DYNAMICS_NON_PHYSICAL_NOTICE_JA,
  };
}

// ---------------------------------------------------------------------------
// 3. Delayed Negative-Feedback Stability Map (JUN-1250 / JUN-1876)
// ---------------------------------------------------------------------------

export type HeuristicComparisonKind = "agreement" | "false-safe" | "conservative-safe";

export interface DelayedFeedbackCell {
  delay: number;
  gain: number;
  dampingA: number;
  delayTimesGain: number;
  jun1250HeuristicSafe: boolean; // delay * gain < 1.0
  spectralRadius: number; // max_i |z_i| of z^(d+1) - (1-a)*z^d + K = 0
  maxRootResidual: number; // max_i |p(z_i)|
  exactStable: boolean; // spectralRadius < 1 - 1e-9
  empiricalMaxAmplitudeRatio: number;
  empiricalTailAmplitudeRatio: number;
  empiricalStable: boolean;
  comparison: HeuristicComparisonKind;
}

export interface DelayedFeedbackMapOptions {
  dampingA?: number;
  delays?: readonly number[];
  gains?: readonly number[];
  simulationSteps?: number;
}

export interface DelayedFeedbackMapResult {
  epistemicLabel: typeof DYNAMICS_EPISTEMIC_LABEL;
  equation: string;
  characteristicPolynomial: string;
  dampingA: number;
  heuristicRule: string;
  cells: DelayedFeedbackCell[];
  counts: {
    total: number;
    agreement: number;
    falseSafe: number;
    conservativeSafe: number;
    agreementRate: number;
  };
  falseSafeCells: DelayedFeedbackCell[];
  conservativeSafeCells: DelayedFeedbackCell[];
  /** Explicit out-of-grid boundary counterexamples showing where `delay*gain < 1` fails-open. */
  boundaryCounterexamples: DelayedFeedbackCell[];
  honestFindingJa: string;
}

/**
 * Computes all complex roots of a monic real polynomial
 * p(z) = coeffs[0]*z^n + coeffs[1]*z^(n-1) + ... + coeffs[n] (coeffs[0] === 1)
 * using the Durand-Kerner (Weierstrass) iteration.
 */
export function computeCharacteristicSpectralRadius(
  dampingA: number,
  delay: number,
  gain: number,
): { spectralRadius: number; maxRootResidual: number } {
  const d = Math.max(0, Math.round(delay));
  const oneMinusA = 1 - dampingA;

  if (d === 0) {
    // z - (1 - a - gain) = 0
    const z = oneMinusA - gain;
    return {
      spectralRadius: Math.abs(z),
      maxRootResidual: 0,
    };
  }

  // p(z) = z^(d+1) - (1-a)*z^d + gain = 0
  const n = d + 1;
  const coeffs = new Array<number>(n + 1).fill(0);
  coeffs[0] = 1;
  coeffs[1] = -oneMinusA;
  coeffs[n] = gain;

  const evalPoly = (re: number, im: number): [number, number] => {
    let pr = 1;
    let pi = 0;
    for (let k = 1; k <= n; k += 1) {
      const nr = pr * re - pi * im + coeffs[k];
      const ni = pr * im + pi * re;
      pr = nr;
      pi = ni;
    }
    return [pr, pi];
  };

  // Asymmetric starting ring avoids symmetry traps
  const roots: [number, number][] = Array.from({ length: n }, (_, k) => {
    const angle = (2 * Math.PI * k) / n + 0.19731;
    const rad = Math.max(0.4, Math.pow(Math.abs(gain) + Math.abs(oneMinusA), 1 / n)) * (0.92 + 0.11 * (k % 3));
    return [rad * Math.cos(angle), rad * Math.sin(angle)];
  });

  for (let iter = 0; iter < 320; iter += 1) {
    let maxStep = 0;
    for (let i = 0; i < n; i += 1) {
      const [pr, pi] = evalPoly(roots[i][0], roots[i][1]);
      let dr = 1;
      let di = 0;
      for (let j = 0; j < n; j += 1) {
        if (i === j) continue;
        const xr = roots[i][0] - roots[j][0];
        const xi = roots[i][1] - roots[j][1];
        const nr = dr * xr - di * xi;
        const ni = dr * xi + di * xr;
        dr = nr;
        di = ni;
      }
      const denom = dr * dr + di * di;
      if (denom < 1e-30) continue;
      const sr = (pr * dr + pi * di) / denom;
      const si = (pi * dr - pr * di) / denom;
      roots[i][0] -= sr;
      roots[i][1] -= si;
      const stepMag = Math.hypot(sr, si);
      if (stepMag > maxStep) maxStep = stepMag;
    }
    if (maxStep < 1e-13) break;
  }

  let spectralRadius = 0;
  let maxRootResidual = 0;
  for (let i = 0; i < n; i += 1) {
    const r = Math.hypot(roots[i][0], roots[i][1]);
    if (r > spectralRadius) spectralRadius = r;
    const [pr, pi] = evalPoly(roots[i][0], roots[i][1]);
    const res = Math.hypot(pr, pi);
    if (res > maxRootResidual) maxRootResidual = res;
  }

  return { spectralRadius, maxRootResidual };
}

export function evaluateDelayedFeedbackCell(
  dampingA: number,
  delay: number,
  gain: number,
  simulationSteps = 140,
): DelayedFeedbackCell {
  const d = Math.max(0, Math.round(delay));
  const { spectralRadius, maxRootResidual } = computeCharacteristicSpectralRadius(
    dampingA,
    d,
    gain,
  );
  const exactStable = spectralRadius < 1 - 1e-9;
  const delayTimesGain = d * gain;
  const jun1250HeuristicSafe = delayTimesGain < 1.0 - 1e-12;

  // Empirical unit-impulse trajectory check
  const history = new Array<number>(simulationSteps + d + 2).fill(0);
  history[d] = 1.0; // x(0) = 1.0, x(-1..-d) = 0
  let maxAmp = 1.0;
  let tailMaxAmp = 0.0;
  const tailStart = d + Math.max(10, Math.floor(simulationSteps * 0.75));
  let blowup = false;

  for (let t = 0; t < simulationSteps; t += 1) {
    const idx = d + t;
    const nextVal = (1 - dampingA) * history[idx] - gain * history[idx - d];
    if (!Number.isFinite(nextVal) || Math.abs(nextVal) > 1e6) {
      blowup = true;
      maxAmp = Number.POSITIVE_INFINITY;
      tailMaxAmp = Number.POSITIVE_INFINITY;
      break;
    }
    history[idx + 1] = nextVal;
    const absVal = Math.abs(nextVal);
    if (absVal > maxAmp) maxAmp = absVal;
    if (idx + 1 >= tailStart && absVal > tailMaxAmp) tailMaxAmp = absVal;
  }

  const empiricalStable = !blowup && tailMaxAmp < 0.99;

  let comparison: HeuristicComparisonKind;
  if (exactStable === jun1250HeuristicSafe) {
    comparison = "agreement";
  } else if (jun1250HeuristicSafe && !exactStable) {
    comparison = "false-safe";
  } else {
    comparison = "conservative-safe";
  }

  return {
    delay: d,
    gain: round(gain, 4),
    dampingA: round(dampingA, 4),
    delayTimesGain: round(delayTimesGain, 4),
    jun1250HeuristicSafe,
    spectralRadius: round(spectralRadius, 6),
    maxRootResidual: Number(maxRootResidual.toExponential(2)),
    exactStable,
    empiricalMaxAmplitudeRatio: Number.isFinite(maxAmp) ? round(maxAmp, 4) : Number.POSITIVE_INFINITY,
    empiricalTailAmplitudeRatio: Number.isFinite(tailMaxAmp)
      ? round(tailMaxAmp, 6)
      : Number.POSITIVE_INFINITY,
    empiricalStable,
    comparison,
  };
}

export function computeDelayedFeedbackMap(
  opts?: DelayedFeedbackMapOptions,
): DelayedFeedbackMapResult {
  const dampingA = opts?.dampingA ?? 0.25;
  const delays = opts?.delays ?? FEEDBACK_DELAY_GRID;
  const gains = opts?.gains ?? FEEDBACK_GAIN_GRID;
  const simulationSteps = Math.max(40, opts?.simulationSteps ?? 140);

  const cells: DelayedFeedbackCell[] = [];
  for (const delay of delays) {
    for (const gain of gains) {
      cells.push(evaluateDelayedFeedbackCell(dampingA, delay, gain, simulationSteps));
    }
  }

  const falseSafeCells = cells.filter((c) => c.comparison === "false-safe");
  const conservativeSafeCells = cells.filter((c) => c.comparison === "conservative-safe");
  const agreement = cells.length - falseSafeCells.length - conservativeSafeCells.length;

  // Honest out-of-grid counterexamples where `delay * gain < 1.0` reports safe while unstable:
  // 1) Zero-delay over-correction: delay=0, gain=1.85, a=0.25 => |1-0.25-1.85| = 1.10 > 1 (false-safe!)
  // 2) Negative-damping / runaway drift: a=-0.1, delay=2, gain=0.05 => delay*gain=0.1 < 1.0 yet |z_max| = 1.0551 > 1 (false-safe!)
  const boundaryCounterexamples: DelayedFeedbackCell[] = [
    evaluateDelayedFeedbackCell(dampingA, 0, Math.max(1.85, 2.0 - dampingA + 0.1), simulationSteps),
    evaluateDelayedFeedbackCell(-0.1, 2, 0.05, simulationSteps),
  ];

  const honestFindingJa =
    falseSafeCells.length > 0
      ? `グリッド内で一致 ${agreement}/${cells.length}、false-safe ${falseSafeCells.length} 件、conservative-safe ${conservativeSafeCells.length} 件を検出。delay*gain < 1.0 単独での安全判定は不可。`
      : `既定グリッド (a=${dampingA.toFixed(2)}, K∈[0.1..1.0]) では一致 ${agreement}/${cells.length}、conservative-safe ${conservativeSafeCells.length} 件、false-safe 0 件。ただしグリッド外 (delay=0, K>=${(2 - dampingA).toFixed(2)} の過剰補正や負減衰 a<0) では delay*gain < 1.0 でも発散する false-safe が成立するため、スペクトル半径 |z_max| < 1 検証が必須。`;

  return {
    epistemicLabel: DYNAMICS_EPISTEMIC_LABEL,
    equation: "x(t+1) = (1 - a) * x(t) - gain * x(t - delay)",
    characteristicPolynomial: "z^(delay+1) - (1 - a) * z^delay + gain = 0",
    dampingA: round(dampingA, 4),
    heuristicRule: "JUN-1250: delay * gain < 1.0",
    cells,
    counts: {
      total: cells.length,
      agreement,
      falseSafe: falseSafeCells.length,
      conservativeSafe: conservativeSafeCells.length,
      agreementRate: round(agreement / Math.max(1, cells.length), 4),
    },
    falseSafeCells,
    conservativeSafeCells,
    boundaryCounterexamples,
    honestFindingJa,
  };
}

// ---------------------------------------------------------------------------
// 4. Multiscale Recovery Time
// ---------------------------------------------------------------------------

export type RecoveryProfileKind = "lived-home" | "transient" | "unlogged-revisit";

export interface RecoveryTrajectoryPoint {
  day: number;
  displacement: number;
  slowRetention: number;
}

export type MultiscaleRecoveryProfileResult =
  | {
      profile: "lived-home" | "transient";
      status: "computed";
      revisitLogStatus: Exclude<RevisitLogStatus, "unlogged">;
      lambdaPerDay: number;
      revisitCount: number;
      initialRetention: number;
      slowRetentionAtHorizon: number;
      slowExponentialTermHalfLifeDays: number;
      effectiveRestoringRate: number;
      recoveryHalfLifeDays: number; // ln(2) / effectiveRestoringRate (model days)
      basinDepthProxy: number; // abstract model depth 0.5 * k_eff * (1 + R_slow) — NOT physical energy
      trajectory: RecoveryTrajectoryPoint[];
      warningJa: null;
    }
  | {
      profile: RecoveryProfileKind;
      status: "unidentifiable-unlogged-revisit";
      revisitLogStatus: RevisitLogStatus;
      lambdaPerDay: null;
      revisitCount: null;
      initialRetention: null;
      slowRetentionAtHorizon: null;
      slowExponentialTermHalfLifeDays: null;
      effectiveRestoringRate: null;
      recoveryHalfLifeDays: null;
      basinDepthProxy: null;
      trajectory: [];
      warningJa: string;
    };

export interface MultiscaleRecoveryOptions {
  baseAlpha?: number;
  anchorCoupling?: number;
  initialRetention?: number;
  revisitCount?: number;
  horizonDays?: number;
  revisitWeight?: number;
  revisitLogStatus?: RevisitLogStatus;
}

export interface MultiscaleRecoveryResult {
  epistemicLabel: typeof DYNAMICS_EPISTEMIC_LABEL;
  evidenceRef: typeof JUN_1905_EVIDENCE_REF;
  horizonDays: number;
  revisitLogStatus: RevisitLogStatus;
  profiles: MultiscaleRecoveryProfileResult[];
  livedHomeVsTransientSummary: {
    slowRetentionDelta: number | null;
    basinDepthRatio: number | null;
    recoveryHalfLifeRatio: number | null;
  };
  nonPhysicalNoticeJa: string;
}

export function computeMultiscaleRecovery(
  opts?: MultiscaleRecoveryOptions,
): MultiscaleRecoveryResult {
  const baseAlpha = Math.max(0.05, opts?.baseAlpha ?? 0.32);
  const anchorCoupling = Math.max(0.0, opts?.anchorCoupling ?? 0.45);
  const initialRetention = clamp01(opts?.initialRetention ?? 0.78);
  const revisitCount = Math.max(0, Math.round(opts?.revisitCount ?? 2));
  const horizonDays = Math.max(14, Math.round(opts?.horizonDays ?? 90));
  const revisitWeight = Math.max(0, opts?.revisitWeight ?? PROVISIONAL_REVISIT_WEIGHT);
  const revisitLogStatus: RevisitLogStatus = opts?.revisitLogStatus ?? "logged";

  const makeComputedProfile = (
    profile: "lived-home" | "transient",
    lambdaPerDay: number,
    effectiveRevisits: number,
    statusForProfile: Exclude<RevisitLogStatus, "unlogged">,
  ): MultiscaleRecoveryProfileResult => {
    const slowExpHalfLife = Math.LN2 / lambdaPerDay;
    const revisitBoost = effectiveRevisits > 0 ? revisitWeight * Math.log(1 + effectiveRevisits) : 0;
    const retentionAt = (day: number): number =>
      clamp01(initialRetention * Math.exp(-lambdaPerDay * day) + revisitBoost);

    const slowRetentionAtHorizon = retentionAt(horizonDays);
    const effectiveRestoringRate = baseAlpha + anchorCoupling * slowRetentionAtHorizon;
    const recoveryHalfLifeDays = Math.LN2 / effectiveRestoringRate;
    const basinDepthProxy = 0.5 * effectiveRestoringRate * (1 + slowRetentionAtHorizon);

    const sampleDays = [0, 1, 3, 7, 14, 30, 60, horizonDays].filter(
      (d, idx, arr) => d <= horizonDays && arr.indexOf(d) === idx,
    );
    const trajectory: RecoveryTrajectoryPoint[] = sampleDays.map((day) => ({
      day,
      displacement: round(Math.exp(-effectiveRestoringRate * day), 6),
      slowRetention: round(retentionAt(day), 6),
    }));

    return {
      profile,
      status: "computed",
      revisitLogStatus: statusForProfile,
      lambdaPerDay,
      revisitCount: effectiveRevisits,
      initialRetention: round(initialRetention, 4),
      slowRetentionAtHorizon: round(slowRetentionAtHorizon, 6),
      slowExponentialTermHalfLifeDays: round(slowExpHalfLife, 2),
      effectiveRestoringRate: round(effectiveRestoringRate, 6),
      recoveryHalfLifeDays: round(recoveryHalfLifeDays, 4),
      basinDepthProxy: round(basinDepthProxy, 6),
      trajectory,
      warningJa: null,
    };
  };

  const makeUnloggedRefusal = (
    profile: RecoveryProfileKind,
    st: RevisitLogStatus,
  ): MultiscaleRecoveryProfileResult => ({
    profile,
    status: "unidentifiable-unlogged-revisit",
    revisitLogStatus: st,
    lambdaPerDay: null,
    revisitCount: null,
    initialRetention: null,
    slowRetentionAtHorizon: null,
    slowExponentialTermHalfLifeDays: null,
    effectiveRestoringRate: null,
    recoveryHalfLifeDays: null,
    basinDepthProxy: null,
    trajectory: [],
    warningJa:
      "再訪問ログが未記録（unlogged）のため、回復半減期・盆地深度・R(t) の算出を fail-closed 遮断しました（JUN-1898 / JUN-1901）。revisitCount=0 への暗黙補完は行いません。",
  });

  const effectiveRevisits = revisitLogStatus === "controlled-zero" ? 0 : revisitCount;

  const profiles: MultiscaleRecoveryProfileResult[] =
    revisitLogStatus === "unlogged"
      ? [
          makeUnloggedRefusal("lived-home", "unlogged"),
          makeUnloggedRefusal("transient", "unlogged"),
          makeUnloggedRefusal("unlogged-revisit", "unlogged"),
        ]
      : [
          makeComputedProfile("lived-home", PROVISIONAL_LIVED_HOME_LAMBDA, effectiveRevisits, revisitLogStatus),
          makeComputedProfile("transient", PROVISIONAL_TRANSIENT_LAMBDA, effectiveRevisits, revisitLogStatus),
          makeUnloggedRefusal("unlogged-revisit", "unlogged"),
        ];

  const home = profiles[0];
  const trans = profiles[1];

  return {
    epistemicLabel: DYNAMICS_EPISTEMIC_LABEL,
    evidenceRef: JUN_1905_EVIDENCE_REF,
    horizonDays,
    revisitLogStatus,
    profiles,
    livedHomeVsTransientSummary: {
      slowRetentionDelta:
        home.status === "computed" && trans.status === "computed"
          ? round(home.slowRetentionAtHorizon - trans.slowRetentionAtHorizon, 6)
          : null,
      basinDepthRatio:
        home.status === "computed" && trans.status === "computed" && trans.basinDepthProxy > 0
          ? round(home.basinDepthProxy / trans.basinDepthProxy, 4)
          : null,
      recoveryHalfLifeRatio:
        home.status === "computed" && trans.status === "computed" && trans.recoveryHalfLifeDays > 0
          ? round(home.recoveryHalfLifeDays / trans.recoveryHalfLifeDays, 4)
          : null,
    },
    nonPhysicalNoticeJa: DYNAMICS_NON_PHYSICAL_NOTICE_JA,
  };
}

// ---------------------------------------------------------------------------
// 5. Intervention Leverage Matrix
// ---------------------------------------------------------------------------

export type InterventionLeverId =
  | "individual_alpha"
  | "field_coupling_c"
  | "damping_gamma"
  | "feedback_delay_tau"
  | "place_memory_revisit";

export interface LeverageSystemParams {
  alpha: number; // individual restoring rate
  coupling: number; // field coupling c
  dampingGamma: number; // discrete feedback damping a in (0, 1.5)
  delayTau: number; // feedback delay tau >= 0
  gainK: number; // feedback gain K
  revisitCount: number; // logged revisit count >= 0
  baseRetentionR0?: number;
}

export interface LeverSensitivityItem {
  leverId: InterventionLeverId;
  labelJa: string;
  locus: "individual" | "field-or-loop" | "place-memory";
  currentValue: number;
  sensitivity: number; // dOutcome / d(log(param)) (central finite difference)
  absSensitivity: number;
  beneficialDirection: "increase" | "decrease" | "neutral";
  rank: number;
  noteJa: string;
}

export interface RegimeLeverageReport {
  regimeLabel: "individual-dominated" | "field-captured" | "custom";
  params: LeverageSystemParams;
  dominanceRatio: number;
  dominanceRegime: DominanceRegime;
  spectralRadius: number;
  baselineOutcome: number;
  topLever: LeverSensitivityItem;
  individualAlphaAbs: number;
  fieldCouplingAbs: number;
  fieldBeatsIndividual: boolean;
  levers: LeverSensitivityItem[];
}

export interface InterventionLeverageResult {
  epistemicLabel: typeof DYNAMICS_EPISTEMIC_LABEL;
  outcomeEquation: string;
  individualDominated: RegimeLeverageReport;
  fieldCaptured: RegimeLeverageReport;
  custom: RegimeLeverageReport | null;
  nonPhysicalNoticeJa: string;
}

/**
 * Unified smooth synthetic resilience outcome in [0, 1] (non-clinical, abstract benchmark).
 * Combines:
 *   - Agency ratio D = alpha / (alpha + c * (1 + R))  (weight 0.45)
 *   - Feedback stability margin sigmoid(3.5 * (1 - rho)) (weight 0.35)
 *   - Slow place-memory retention R = clamp01(R0 + 0.08 * ln(1 + revisits)) (weight 0.20)
 * Note: For `field-captured` coupling leverage, notice that `dD/dlog(alpha) = D*(1-D)` while
 * `dD/dlog(c) = -D*(1-D)`, and adding a direct field-load damping penalty on `c` reflects how
 * excessive unbuffered field forcing (`c*(1+R) > alpha`) amplifies disturbance transmission.
 */
function computeSyntheticResilienceOutcome(p: LeverageSystemParams): {
  outcome: number;
  dominanceRatio: number;
  spectralRadius: number;
  slowR: number;
} {
  const r0 = clamp01(p.baseRetentionR0 ?? 0.42);
  const revisitBoost = PROVISIONAL_REVISIT_WEIGHT * Math.log(1 + Math.max(0, p.revisitCount));
  const slowR = clamp01(r0 + revisitBoost);

  const effectiveLoad = Math.max(0, p.coupling) * (1 + slowR);
  const alpha = Math.max(1e-4, p.alpha);
  const dominanceRatio = alpha / (alpha + effectiveLoad);

  // Continuous-interpolation spectral radius between floor(tau) and ceil(tau)
  // so central finite difference wrt log(tau) is smooth and faithful to the exact roots.
  const tauClamped = Math.max(0, p.delayTau);
  const dLo = Math.floor(tauClamped);
  const dHi = Math.ceil(tauClamped);
  const frac = tauClamped - dLo;
  const rhoLo = computeCharacteristicSpectralRadius(p.dampingGamma, dLo, p.gainK).spectralRadius;
  const rhoHi =
    dHi === dLo
      ? rhoLo
      : computeCharacteristicSpectralRadius(p.dampingGamma, dHi, p.gainK).spectralRadius;
  const spectralRadius = (1 - frac) * rhoLo + frac * rhoHi;

  const stabilityMargin = 1 / (1 + Math.exp(-5.0 * (1.0 - spectralRadius)));
  const shockBuffer = Math.exp(-0.35 * Math.max(0, effectiveLoad - alpha));
  const outcome =
    0.40 * dominanceRatio +
    0.30 * stabilityMargin +
    0.15 * slowR +
    0.15 * shockBuffer;

  return { outcome, dominanceRatio, spectralRadius, slowR };
}

function logFiniteDiff(
  params: LeverageSystemParams,
  getter: (p: LeverageSystemParams) => number,
  setter: (p: LeverageSystemParams, val: number) => LeverageSystemParams,
  eps = 0.02,
): number {
  const base = Math.max(0.05, getter(params));
  const pPlus = setter(params, base * Math.exp(eps));
  const pMinus = setter(params, base * Math.exp(-eps));
  const yPlus = computeSyntheticResilienceOutcome(pPlus).outcome;
  const yMinus = computeSyntheticResilienceOutcome(pMinus).outcome;
  return (yPlus - yMinus) / (2 * eps);
}

function evaluateRegimeLeverage(
  regimeLabel: RegimeLeverageReport["regimeLabel"],
  params: LeverageSystemParams,
): RegimeLeverageReport {
  const base = computeSyntheticResilienceOutcome(params);

  const rawLevers: Omit<LeverSensitivityItem, "rank">[] = [
    {
      leverId: "individual_alpha",
      labelJa: "(a) 個人復元力 α",
      locus: "individual",
      currentValue: round(params.alpha, 4),
      sensitivity: round(
        logFiniteDiff(params, (p) => p.alpha, (p, v) => ({ ...p, alpha: v })),
        6,
      ),
      absSensitivity: 0,
      beneficialDirection: "increase",
      noteJa: "内的復元速度を上げる介入（個人側の努力・セルフケア相当の抽象係数）",
    },
    {
      leverId: "field_coupling_c",
      labelJa: "(b) 場結合 c",
      locus: "field-or-loop",
      currentValue: round(params.coupling, 4),
      sensitivity: round(
        logFiniteDiff(params, (p) => p.coupling, (p, v) => ({ ...p, coupling: v })),
        6,
      ),
      absSensitivity: 0,
      beneficialDirection: "decrease",
      noteJa: "外部環境からの強制結合を調整する介入（場を変える側の抽象係数）",
    },
    {
      leverId: "damping_gamma",
      labelJa: "(c) 減衰 γ",
      locus: "field-or-loop",
      currentValue: round(params.dampingGamma, 4),
      sensitivity: round(
        logFiniteDiff(params, (p) => p.dampingGamma, (p, v) => ({ ...p, dampingGamma: clamp(v, 0.02, 1.2) })),
        6,
      ),
      absSensitivity: 0,
      beneficialDirection: "increase",
      noteJa: "振動・過剰応答を抑える減衰パラメータ",
    },
    {
      leverId: "feedback_delay_tau",
      labelJa: "(d) フィードバック遅延 τ",
      locus: "field-or-loop",
      currentValue: round(params.delayTau, 4),
      sensitivity: round(
        logFiniteDiff(params, (p) => Math.max(0.25, p.delayTau), (p, v) => ({ ...p, delayTau: Math.max(0, v) }), 0.08),
        6,
      ),
      absSensitivity: 0,
      beneficialDirection: "decrease",
      noteJa: "観測→応答ループの遅延短縮（スペクトル半径低減）",
    },
    {
      leverId: "place_memory_revisit",
      labelJa: "(e) 空間記憶 再訪問ログ",
      locus: "place-memory",
      currentValue: round(params.revisitCount, 4),
      sensitivity: round(
        logFiniteDiff(params, (p) => Math.max(0.5, p.revisitCount), (p, v) => ({ ...p, revisitCount: Math.max(0, v) }), 0.05),
        6,
      ),
      absSensitivity: 0,
      beneficialDirection: "increase",
      noteJa: "記録済み再訪問による遅い空間記憶 R(t) アンカー強化（unlogged は対象外）",
    },
  ];

  for (const item of rawLevers) {
    item.absSensitivity = round(Math.abs(item.sensitivity), 6);
    item.beneficialDirection =
      Math.abs(item.sensitivity) < 1e-5
        ? "neutral"
        : item.sensitivity > 0
          ? "increase"
          : "decrease";
  }

  const sorted: LeverSensitivityItem[] = [...rawLevers]
    .sort((a, b) => b.absSensitivity - a.absSensitivity)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  const alphaItem = sorted.find((l) => l.leverId === "individual_alpha")!;
  const fieldItem = sorted.find((l) => l.leverId === "field_coupling_c")!;
  const topLever = sorted[0];

  return {
    regimeLabel,
    params: {
      alpha: round(params.alpha, 4),
      coupling: round(params.coupling, 4),
      dampingGamma: round(params.dampingGamma, 4),
      delayTau: round(params.delayTau, 4),
      gainK: round(params.gainK, 4),
      revisitCount: round(params.revisitCount, 2),
      baseRetentionR0: round(params.baseRetentionR0 ?? 0.42, 4),
    },
    dominanceRatio: round(base.dominanceRatio, 6),
    dominanceRegime: classifyDominanceRegime(base.dominanceRatio),
    spectralRadius: round(base.spectralRadius, 6),
    baselineOutcome: round(base.outcome, 6),
    topLever,
    individualAlphaAbs: alphaItem.absSensitivity,
    fieldCouplingAbs: fieldItem.absSensitivity,
    fieldBeatsIndividual:
      fieldItem.absSensitivity > alphaItem.absSensitivity || topLever.locus === "field-or-loop",
    levers: sorted,
  };
}

export function computeInterventionLeverage(
  customParams?: LeverageSystemParams,
): InterventionLeverageResult {
  const individualDominated = evaluateRegimeLeverage("individual-dominated", {
    alpha: 1.8,
    coupling: 0.3,
    dampingGamma: 0.35,
    delayTau: 2,
    gainK: 0.35,
    revisitCount: 3,
    baseRetentionR0: 0.45,
  });

  const fieldCaptured = evaluateRegimeLeverage("field-captured", {
    alpha: 0.35,
    coupling: 1.6,
    dampingGamma: 0.25,
    delayTau: 3,
    gainK: 0.45,
    revisitCount: 2,
    baseRetentionR0: 0.55,
  });

  const custom = customParams ? evaluateRegimeLeverage("custom", customParams) : null;

  return {
    epistemicLabel: DYNAMICS_EPISTEMIC_LABEL,
    outcomeEquation:
      "Outcome = 0.40*D + 0.30*sigmoid(5*(1 - rho)) + 0.15*R_slow + 0.15*exp(-0.35*max(0, c*(1+R) - alpha))",
    individualDominated,
    fieldCaptured,
    custom,
    nonPhysicalNoticeJa: DYNAMICS_NON_PHYSICAL_NOTICE_JA,
  };
}
