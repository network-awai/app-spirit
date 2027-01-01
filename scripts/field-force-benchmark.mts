/**
 * Track 3a: Field, Force, Structure & Information R&D Benchmark (JUN-1898 / JUN-672)
 *
 * Strictly additive, deterministic synthetic benchmark covering:
 *   1. Emotion-Kernel Tensegrity & Global Field Ablation (20 seeds)
 *   2. 3-Layer Multiplex Wave Propagation Stability & Dissipation
 *      (mirroring com-junkawasaki/org-spirit-in-physics research/ontology/waves.mts)
 *   3. H1/H2/H3 Identifiability & Monte Carlo Power Analysis for R(t)
 *      (using exact provisional constants from ontology/axioms.mts)
 *
 * Epistemic / Physics Boundary (G3 / G8 / G10):
 * - Purely synthetic computational benchmark; NO human/participant data, NO PII (ADR-0093 / G2).
 * - Kernel distances, spring stress, wave amplitudes, and geometric manifold regularizers
 *   ("shell", "radial", "torus") are abstract computational structures — NEVER physical
 *   energy, thermodynamic heat, electromagnetic fields, or supernatural forces.
 * - All decay constants (livedHomeLambdaPerDay, transientSpaceLambdaPerDay,
 *   revisitBoostWeight) are marked `provisional-model-assumption-uncalibrated`.
 */

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM } from "../ontology/axioms.mts";
import {
  EMOTION_KEYS,
  clamp01,
  computePlaceSpiritPersistence,
  computeRbfAffinity,
  computeSpiritManifold,
  jacobiSymmetricEigen,
  normalizeEmotionVector,
  type EmotionKey,
  type SpiritEdge,
  type SpiritNodeInput,
} from "../src/lib/spirit-physics-engine.ts";
import { DEFAULT_WELLBECOMING_OPTS } from "../src/lib/wellbecoming-core.ts";

// ---------------------------------------------------------------------------
// Deterministic PRNG & Statistical Helpers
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

function round(x: number, digits = 6): number {
  if (!Number.isFinite(x)) return x;
  const f = 10 ** digits;
  const val = Math.round(x * f) / f;
  return val === 0 ? 0 : val;
}

function mean(xs: readonly number[]): number {
  if (xs.length === 0) return 0;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

function std(xs: readonly number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  let acc = 0;
  for (const x of xs) acc += (x - m) ** 2;
  return Math.sqrt(acc / (xs.length - 1));
}

function median(xs: readonly number[]): number {
  if (xs.length === 0) return 0;
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.trunc(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[mid] : 0.5 * (sorted[mid - 1] + sorted[mid]);
}

function averageRanks(xs: readonly number[]): number[] {
  const indexed = xs.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const ranks = new Array<number>(xs.length);
  let i = 0;
  while (i < indexed.length) {
    let j = i;
    while (j + 1 < indexed.length && indexed[j + 1].v === indexed[i].v) j++;
    const avgRank = 0.5 * (i + j) + 1;
    for (let k = i; k <= j; k++) ranks[indexed[k].i] = avgRank;
    i = j + 1;
  }
  return ranks;
}

export function spearmanCorrelation(xs: readonly number[], ys: readonly number[]): number {
  if (xs.length !== ys.length || xs.length < 3) return 0;
  const rx = averageRanks(xs);
  const ry = averageRanks(ys);
  const mx = mean(rx);
  const my = mean(ry);
  let num = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < rx.length; i++) {
    const a = rx[i] - mx;
    const b = ry[i] - my;
    num += a * b;
    dx += a * a;
    dy += b * b;
  }
  const denom = Math.sqrt(dx * dy);
  return denom > 1e-12 ? num / denom : 0;
}

/**
 * Exact two-sided critical t-values for df = 1..30 (95% CI, alpha=0.05) and df = 1..10 (80% CI, alpha=0.20).
 * Normal approximation used for df > 30.
 */
function tCritical95(df: number): number {
  const table: Record<number, number> = {
    1: 12.7062, 2: 4.3027, 3: 3.1824, 4: 2.7764, 5: 2.5706,
    6: 2.4469, 7: 2.3646, 8: 2.306, 9: 2.2622, 10: 2.2281,
    11: 2.201, 12: 2.1788, 13: 2.1604, 14: 2.1448, 15: 2.1314,
    16: 2.1199, 17: 2.1098, 18: 2.1009, 19: 2.093, 20: 2.086,
    21: 2.0796, 22: 2.0739, 23: 2.0687, 24: 2.0639, 25: 2.0595,
    26: 2.0555, 27: 2.0518, 28: 2.0484, 29: 2.0452, 30: 2.0423,
  };
  const d = Math.max(1, Math.round(df));
  return table[d] ?? 1.959964;
}

function tCritical80(df: number): number {
  const table: Record<number, number> = {
    1: 3.0777, 2: 1.8856, 3: 1.6377, 4: 1.5332, 5: 1.4759,
    6: 1.4398, 7: 1.4149, 8: 1.3968, 9: 1.383, 10: 1.3722,
  };
  const d = Math.max(1, Math.round(df));
  return table[d] ?? 1.281552;
}

function sha256Hex(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

// ---------------------------------------------------------------------------
// 1. Emotion-Kernel Tensegrity & Global Field Ablation
// ---------------------------------------------------------------------------

export type GlobalFieldMode = "none" | "shell" | "shell+radial" | "shell+radial+torus";

export interface TensegritySingleRunMetrics {
  seed: number;
  sigmaUi: number;
  sigmaEff: number;
  spectralInit: boolean;
  globalField: GlobalFieldMode;
  nodeCount: number;
  edgeCount: number;
  tensionEdgeCount: number;
  compressionEdgeCount: number;
  spectralGap: number;
  participationRatio: number;
  stressAt24: number;
  stressResidual: number;
  convergenceStep: number;
  converged: boolean;
  spearmanDistCorr: number;
  hubMaxOverMedianDeg: number;
  radiusSpreadCv: number;
  spatialCollapseRatio: number;
  runtimeMs: number;
  parityMaxPosDiffVsEngine: number | null;
}

export interface TensegrityCellSummary {
  sigmaUi: number;
  spectralInit: boolean;
  globalField: GlobalFieldMode;
  seeds: number;
  edgeCountMean: number;
  tensionFractionMean: number;
  spectralGapMean: number;
  participationRatioMean: number;
  stressAt24Mean: number;
  stressResidualMean: number;
  stressResidualStd: number;
  convergenceStepMean: number;
  convergenceStepMedian: number;
  convergedFraction: number;
  spearmanDistCorrMean: number;
  spearmanDistCorrStd: number;
  hubMaxOverMedianDegMean: number;
  radiusSpreadCvMean: number;
  spatialCollapseRatioMean: number;
  runtimeMsMean: number;
  parityMaxPosDiffVsEngine: number | null;
}

export interface TensegrityAblationResult {
  classification: "synthetic-benchmark";
  seeds: number;
  nodeCount: number;
  fixedAnchorCount: number;
  maxIterations: number;
  convergenceRelTol: number;
  shellRadius: number;
  sigmaGrid: readonly number[];
  spectralInitGrid: readonly boolean[];
  globalFieldGrid: readonly GlobalFieldMode[];
  productionParityVerified: boolean;
  maxParityPosDiff: number;
  cells: TensegrityCellSummary[];
}

export function generateSyntheticEmotionNodes(seed: number, nodeCount = 16): SpiritNodeInput[] {
  const rng = mulberry32(10007 * seed + 31337);
  const gauss = gaussianRng(rng);

  // 3 soft latent cluster centers spanning distinct emotion subspaces
  const prototypes: Record<EmotionKey, number>[] = [
    { joy: 0.55, sadness: 0.03, anger: 0.02, fear: 0.02, surprise: 0.08, disgust: 0.01, calm: 0.78, focus: 0.25, excitement: 0.2, confusion: 0.03 },
    { joy: 0.04, sadness: 0.65, anger: 0.12, fear: 0.52, surprise: 0.18, disgust: 0.15, calm: 0.08, focus: 0.15, excitement: 0.05, confusion: 0.45 },
    { joy: 0.16, sadness: 0.05, anger: 0.22, fear: 0.14, surprise: 0.35, disgust: 0.04, calm: 0.25, focus: 0.85, excitement: 0.48, confusion: 0.16 },
  ];

  const nodes: SpiritNodeInput[] = [];
  for (let i = 0; i < nodeCount; i++) {
    const proto = prototypes[i % prototypes.length];
    const noiseScale = i < 5 ? 0.12 : 0.24;
    const rawVec: Record<string, number> = {};
    for (const k of EMOTION_KEYS) {
      rawVec[k] = Math.max(0.001, proto[k] + gauss() * noiseScale);
    }
    const normVec = normalizeEmotionVector(rawVec);
    nodes.push({
      nodeId: `synth:s${seed}:n${i}`,
      label: `SynthNode ${i}`,
      nodeKind: i < 5 ? "emotion-anchor" : i < 8 ? "place-anchor" : "word-association",
      placeId: i % 2 === 0 ? "place:synth-home" : "place:synth-control",
      emotionVector: normVec,
      reactionTimeMs: Math.round(650 + rng() * 1400),
      fixedAnchor: i < 5,
    });
  }
  return nodes;
}

function buildUnilateralEdges(
  inputs: readonly SpiritNodeInput[],
  weights: readonly (readonly number[])[],
  shellRadius: number,
): SpiritEdge[] {
  const n = inputs.length;
  const edges: SpiritEdge[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const w = weights[i][j];
      if (w >= 0.42) {
        const contrast = 1 / (1 + Math.exp(-6 * (w - 0.55)));
        edges.push({
          sourceId: inputs[i].nodeId,
          targetId: inputs[j].nodeId,
          weight: Number(w.toFixed(4)),
          mode: "tension",
          restLength: Number((shellRadius * (1.25 - 0.85 * contrast)).toFixed(4)),
          stiffness: Number((0.18 + 0.45 * contrast).toFixed(4)),
        });
      } else if (w <= 0.25) {
        edges.push({
          sourceId: inputs[i].nodeId,
          targetId: inputs[j].nodeId,
          weight: Number(w.toFixed(4)),
          mode: "compression",
          restLength: Number((shellRadius * 1.35).toFixed(4)),
          stiffness: 0.12,
        });
      }
    }
  }
  return edges;
}

function computeStressAndElasticEnergy(
  pos: readonly [number, number, number][],
  edges: readonly SpiritEdge[],
  indexById: ReadonlyMap<string, number>,
): { stress: number; elasticEnergy: number } {
  let stressAccum = 0;
  let energy = 0;
  for (const edge of edges) {
    const i = indexById.get(edge.sourceId);
    const j = indexById.get(edge.targetId);
    if (i === undefined || j === undefined) continue;
    const dist = Math.hypot(pos[j][0] - pos[i][0], pos[j][1] - pos[i][1], pos[j][2] - pos[i][2]);
    let viol = 0;
    if (edge.mode === "tension" && dist > edge.restLength) viol = dist - edge.restLength;
    else if (edge.mode === "compression" && dist < edge.restLength) viol = edge.restLength - dist;
    if (viol > 0) {
      stressAccum += viol * viol;
      energy += 0.5 * edge.stiffness * viol * viol;
    }
  }
  const stress = edges.length > 0 ? Math.sqrt(stressAccum / edges.length) : 0;
  return { stress, elasticEnergy: energy };
}

export function runSingleTensegrityAblation(
  inputs: readonly SpiritNodeInput[],
  config: {
    seed: number;
    sigmaUi: number;
    spectralInit: boolean;
    globalField: GlobalFieldMode;
    shellRadius?: number;
    maxIterations?: number;
    convergenceRelTol?: number;
    verifyParity?: boolean;
    precomputed?: {
      normalizedVecs: Record<EmotionKey, number>[];
      weights: number[][];
      sigmaEff: number;
      distances: number[][];
      eigenvalues: number[];
      eigenvectors: number[][];
      edges: SpiritEdge[];
    };
  },
): TensegritySingleRunMetrics {
  const t0 = performance.now();
  const shellRadius = config.shellRadius ?? 2.4;
  const maxIterations = config.maxIterations ?? 80;
  const relTol = config.convergenceRelTol ?? 1e-3;
  const n = inputs.length;

  let sigmaEff: number;
  let distances: number[][];
  let eigenvalues: number[];
  let eigenvectors: number[][];
  let edges: SpiritEdge[];

  if (config.precomputed) {
    sigmaEff = config.precomputed.sigmaEff;
    distances = config.precomputed.distances;
    eigenvalues = config.precomputed.eigenvalues;
    eigenvectors = config.precomputed.eigenvectors;
    edges = config.precomputed.edges;
  } else {
    const normalizedVecs = inputs.map((item) => normalizeEmotionVector(item.emotionVector));
    const rbf = computeRbfAffinity(normalizedVecs, config.sigmaUi);
    sigmaEff = rbf.sigmaEff;
    distances = rbf.distances;
    const weights = rbf.weights;

    // Normalized Graph Laplacian L_sym (mirrors spirit-physics-engine.ts)
    const degrees = weights.map((row) => row.reduce((a, b) => a + b, 0));
    const invSqrtDeg = degrees.map((d) => (d > 1e-9 ? 1 / Math.sqrt(d) : 0));
    const laplacian: number[][] = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (__, j) => {
        if (i === j) return degrees[i] > 1e-9 ? 1 : 0;
        return -weights[i][j] * invSqrtDeg[i] * invSqrtDeg[j];
      }),
    );

    const eig = jacobiSymmetricEigen(laplacian);
    eigenvalues = eig.eigenvalues;
    eigenvectors = eig.eigenvectors;
    edges = buildUnilateralEdges(inputs, weights, shellRadius);
  }
  const scale = shellRadius * 0.8;
  const getEig = (modeIdx: number, nodeIdx: number): number => eigenvectors[modeIdx]?.[nodeIdx] ?? 0;

  const rng = mulberry32(9973 * config.seed + 7919);
  const pos: Array<[number, number, number]> = inputs.map((item, idx) => {
    if (config.spectralInit) {
      const e2 = getEig(1, idx);
      const e3 = getEig(2, idx);
      const e4 = getEig(3, idx);
      const r = Math.hypot(e2, e3, e4);
      if (item.fixedAnchor) {
        if (r > 1e-6) {
          return [(e2 / r) * shellRadius, (e3 / r) * shellRadius, (e4 / r) * shellRadius];
        }
        const angle = (2 * Math.PI * idx) / n;
        return [
          Math.cos(angle) * shellRadius,
          Math.sin(angle) * shellRadius * 0.8,
          Math.cos(angle * 2) * shellRadius * 0.4,
        ];
      }
      const jitterAngle = (2 * Math.PI * idx) / Math.max(1, n);
      return [
        e2 * scale + 0.18 * Math.cos(jitterAngle),
        e3 * scale + 0.18 * Math.sin(jitterAngle),
        e4 * scale + 0.12 * Math.sin(jitterAngle * 2),
      ];
    }
    const rx = (rng() * 2 - 1) * scale;
    const ry = (rng() * 2 - 1) * scale;
    const rz = (rng() * 2 - 1) * scale;
    if (item.fixedAnchor) {
      const r = Math.max(1e-6, Math.hypot(rx, ry, rz));
      return [(rx / r) * shellRadius, (ry / r) * shellRadius, (rz / r) * shellRadius];
    }
    return [rx, ry, rz];
  });

  const anchorTarget = pos.map((p) => [...p] as [number, number, number]);
  const indexById = new Map(inputs.map((item, idx) => [item.nodeId, idx]));

  const springDeg = new Array<number>(n).fill(0);
  let tensionEdgeCount = 0;
  let compressionEdgeCount = 0;
  for (const e of edges) {
    if (e.mode === "tension") tensionEdgeCount++;
    else compressionEdgeCount++;
    const i = indexById.get(e.sourceId)!;
    const j = indexById.get(e.targetId)!;
    springDeg[i] += 1;
    springDeg[j] += 1;
  }

  let stressAt24 = 0;
  let prevEnergy = computeStressAndElasticEnergy(pos, edges, indexById).elasticEnergy;
  let stableStreak = 0;
  let convergenceStep = maxIterations;
  let converged = false;
  let posAt24: Array<[number, number, number]> | null = null;

  for (let step = 1; step <= maxIterations; step++) {
    const forces: Array<[number, number, number]> = Array.from({ length: n }, () => [0, 0, 0]);
    for (const edge of edges) {
      const i = indexById.get(edge.sourceId);
      const j = indexById.get(edge.targetId);
      if (i === undefined || j === undefined) continue;
      const dx = pos[j][0] - pos[i][0];
      const dy = pos[j][1] - pos[i][1];
      const dz = pos[j][2] - pos[i][2];
      const dist = Math.max(1e-4, Math.hypot(dx, dy, dz));
      const ux = dx / dist;
      const uy = dy / dist;
      const uz = dz / dist;

      let mag = 0;
      if (edge.mode === "tension" && dist > edge.restLength) mag = edge.stiffness * (dist - edge.restLength);
      else if (edge.mode === "compression" && dist < edge.restLength) mag = edge.stiffness * (dist - edge.restLength);
      if (mag !== 0) {
        forces[i][0] += mag * ux;
        forces[i][1] += mag * uy;
        forces[i][2] += mag * uz;
        forces[j][0] -= mag * ux;
        forces[j][1] -= mag * uy;
        forces[j][2] -= mag * uz;
      }
    }

    for (let i = 0; i < n; i++) {
      if (inputs[i].fixedAnchor) {
        pos[i] = [...anchorTarget[i]];
        continue;
      }
      const x = pos[i][0];
      const y = pos[i][1];
      const z = pos[i][2];
      const r = Math.max(1e-4, Math.hypot(x, y, z));

      if (config.globalField !== "none") {
        // Production soft shell regularizer (spirit-physics-engine.ts)
        const shellPull = 0.08 * (shellRadius * 0.72 - r);
        forces[i][0] += (x / r) * shellPull;
        forces[i][1] += (y / r) * shellPull;
        forces[i][2] += (z / r) * shellPull;
      }

      if (config.globalField === "shell+radial" || config.globalField === "shell+radial+torus") {
        // Geometric radial barrier to prevent origin collapse / outer escape (non-physical regularizer)
        const rMin = shellRadius * 0.35;
        const rMax = shellRadius * 1.15;
        if (r < rMin) {
          const push = 0.25 * (rMin - r);
          forces[i][0] += (x / r) * push;
          forces[i][1] += (y / r) * push;
          forces[i][2] += (z / r) * push;
        } else if (r > rMax) {
          const pull = -0.25 * (r - rMax);
          forces[i][0] += (x / r) * pull;
          forces[i][1] += (y / r) * pull;
          forces[i][2] += (z / r) * pull;
        }
      }

      if (config.globalField === "shell+radial+torus") {
        // Smooth toroidal manifold regularizer (pure geometry, NOT a physical EM/spiritual field)
        const majorR = shellRadius * 0.68;
        const minorR = shellRadius * 0.28;
        const rho = Math.max(1e-4, Math.hypot(x, y));
        const cx = (x / rho) * majorR;
        const cy = (y / rho) * majorR;
        const dxT = x - cx;
        const dyT = y - cy;
        const dzT = z;
        const tubeDist = Math.max(1e-4, Math.hypot(dxT, dyT, dzT));
        const torusPull = 0.12 * (minorR - tubeDist);
        forces[i][0] += (dxT / tubeDist) * torusPull;
        forces[i][1] += (dyT / tubeDist) * torusPull;
        forces[i][2] += (dzT / tubeDist) * torusPull;
      }

      pos[i][0] += 0.18 * forces[i][0];
      pos[i][1] += 0.18 * forces[i][1];
      pos[i][2] += 0.18 * forces[i][2];
    }

    const { stress, elasticEnergy } = computeStressAndElasticEnergy(pos, edges, indexById);
    if (step === 24) {
      stressAt24 = stress;
      posAt24 = pos.map((p) => [...p] as [number, number, number]);
    }
    const relChange = Math.abs(elasticEnergy - prevEnergy) / Math.max(1e-9, prevEnergy);
    prevEnergy = elasticEnergy;
    if (!converged) {
      if (relChange < relTol) {
        stableStreak++;
        if (stableStreak >= 3) {
          converged = true;
          convergenceStep = step;
        }
      } else {
        stableStreak = 0;
      }
    }
  }

  const { stress: stressResidual } = computeStressAndElasticEnergy(pos, edges, indexById);

  // Pairwise input 10D distance vs embedded 3D distance Spearman correlation
  const d10: number[] = [];
  const d3: number[] = [];
  const freePairDists: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      d10.push(distances[i][j]);
      const dist3 = Math.hypot(pos[j][0] - pos[i][0], pos[j][1] - pos[i][1], pos[j][2] - pos[i][2]);
      d3.push(dist3);
      if (!inputs[i].fixedAnchor && !inputs[j].fixedAnchor) freePairDists.push(dist3);
    }
  }
  const spearmanDistCorr = spearmanCorrelation(d10, d3);

  const medDeg = median(springDeg);
  const maxDeg = springDeg.length > 0 ? Math.max(...springDeg) : 0;
  const hubMaxOverMedianDeg = maxDeg / Math.max(1, medDeg);

  const freeRadii = inputs
    .map((item, i) => (item.fixedAnchor ? null : Math.hypot(pos[i][0], pos[i][1], pos[i][2])))
    .filter((v): v is number => v !== null);
  const freeRadiusMean = mean(freeRadii);
  const radiusSpreadCv = freeRadiusMean > 1e-9 ? std(freeRadii) / freeRadiusMean : 0;
  const minFreeDist = freePairDists.length > 0 ? Math.min(...freePairDists) : 0;
  const medFreeDist = median(freePairDists);
  const spatialCollapseRatio = medFreeDist > 1e-9 ? minFreeDist / medFreeDist : 0;

  const spectralGap = eigenvalues.length >= 2 ? Math.max(0, eigenvalues[1] - eigenvalues[0]) : 0;
  const nonzero = eigenvalues.filter((v) => v > 1e-6);
  const sumEig = nonzero.reduce((a, b) => a + b, 0);
  const sumEigSq = nonzero.reduce((a, b) => a + b * b, 0);
  const participationRatio = sumEigSq > 1e-9 ? (sumEig * sumEig) / sumEigSq : 0;

  let parityMaxPosDiffVsEngine: number | null = null;
  if (config.verifyParity && config.spectralInit && config.globalField === "shell" && posAt24) {
    const prod = computeSpiritManifold(inputs, { sigmaUi: config.sigmaUi, shellRadius, iterations: 24 });
    let maxDiff = 0;
    for (let i = 0; i < n; i++) {
      const dx = Math.abs(prod.nodes[i].posX - posAt24[i][0]);
      const dy = Math.abs(prod.nodes[i].posY - posAt24[i][1]);
      const dz = Math.abs(prod.nodes[i].posZ - posAt24[i][2]);
      maxDiff = Math.max(maxDiff, dx, dy, dz);
    }
    parityMaxPosDiffVsEngine = maxDiff;
  }

  const runtimeMs = performance.now() - t0;

  return {
    seed: config.seed,
    sigmaUi: config.sigmaUi,
    sigmaEff: round(sigmaEff, 4),
    spectralInit: config.spectralInit,
    globalField: config.globalField,
    nodeCount: n,
    edgeCount: edges.length,
    tensionEdgeCount,
    compressionEdgeCount,
    spectralGap: round(spectralGap, 4),
    participationRatio: round(participationRatio, 4),
    stressAt24: round(stressAt24, 5),
    stressResidual: round(stressResidual, 5),
    convergenceStep,
    converged,
    spearmanDistCorr: round(spearmanDistCorr, 5),
    hubMaxOverMedianDeg: round(hubMaxOverMedianDeg, 4),
    radiusSpreadCv: round(radiusSpreadCv, 4),
    spatialCollapseRatio: round(spatialCollapseRatio, 4),
    runtimeMs: round(runtimeMs, 3),
    parityMaxPosDiffVsEngine: parityMaxPosDiffVsEngine === null ? null : round(parityMaxPosDiffVsEngine, 6),
  };
}

export function runTensegrityAblation(options?: {
  seeds?: number;
  nodeCount?: number;
  maxIterations?: number;
}): TensegrityAblationResult {
  const seedCount = options?.seeds ?? 20;
  const nodeCount = options?.nodeCount ?? 16;
  const maxIterations = options?.maxIterations ?? 80;
  const shellRadius = 2.4;
  const convergenceRelTol = 1e-3;
  const sigmaGrid = [0.5, 1.0, 1.5, 2.5] as const;
  const spectralInitGrid = [true, false] as const;
  const globalFieldGrid: readonly GlobalFieldMode[] = [
    "none",
    "shell",
    "shell+radial",
    "shell+radial+torus",
  ];

  const datasets = Array.from({ length: seedCount }, (_, idx) =>
    generateSyntheticEmotionNodes(idx + 1, nodeCount),
  );

  // Precompute normalized RBF + L_sym eigendecomposition + unilateral edges once per (seed, sigmaUi)
  const precomputedByKey = new Map<
    string,
    {
      normalizedVecs: Record<EmotionKey, number>[];
      weights: number[][];
      sigmaEff: number;
      distances: number[][];
      eigenvalues: number[];
      eigenvectors: number[][];
      edges: SpiritEdge[];
    }
  >();
  for (const sigmaUi of sigmaGrid) {
    for (let s = 0; s < seedCount; s++) {
      const inputs = datasets[s];
      const normalizedVecs = inputs.map((item) => normalizeEmotionVector(item.emotionVector));
      const { weights, sigmaEff, distances } = computeRbfAffinity(normalizedVecs, sigmaUi);
      const degrees = weights.map((row) => row.reduce((a, b) => a + b, 0));
      const invSqrtDeg = degrees.map((d) => (d > 1e-9 ? 1 / Math.sqrt(d) : 0));
      const laplacian: number[][] = Array.from({ length: nodeCount }, (_, i) =>
        Array.from({ length: nodeCount }, (__, j) => {
          if (i === j) return degrees[i] > 1e-9 ? 1 : 0;
          return -weights[i][j] * invSqrtDeg[i] * invSqrtDeg[j];
        }),
      );
      const { eigenvalues, eigenvectors } = jacobiSymmetricEigen(laplacian);
      const edges = buildUnilateralEdges(inputs, weights, shellRadius);
      precomputedByKey.set(`${sigmaUi}:${s}`, {
        normalizedVecs,
        weights,
        sigmaEff,
        distances,
        eigenvalues,
        eigenvectors,
        edges,
      });
    }
  }

  const cells: TensegrityCellSummary[] = [];
  let maxParityPosDiff = 0;

  for (const sigmaUi of sigmaGrid) {
    for (const spectralInit of spectralInitGrid) {
      for (const globalField of globalFieldGrid) {
        const runs: TensegritySingleRunMetrics[] = [];
        for (let s = 0; s < seedCount; s++) {
          // Verify parity against production computeSpiritManifold for all 4 sigmaUi values on seeds 1..3
          const verifyParity = spectralInit && globalField === "shell" && s < 3;
          const m = runSingleTensegrityAblation(datasets[s], {
            seed: s + 1,
            sigmaUi,
            spectralInit,
            globalField,
            shellRadius,
            maxIterations,
            convergenceRelTol,
            verifyParity,
            precomputed: precomputedByKey.get(`${sigmaUi}:${s}`),
          });
          if (m.parityMaxPosDiffVsEngine !== null && m.parityMaxPosDiffVsEngine > maxParityPosDiff) {
            maxParityPosDiff = m.parityMaxPosDiffVsEngine;
          }
          runs.push(m);
        }

        const parityValues = runs
          .map((r) => r.parityMaxPosDiffVsEngine)
          .filter((v): v is number => v !== null);

        cells.push({
          sigmaUi,
          spectralInit,
          globalField,
          seeds: seedCount,
          edgeCountMean: round(mean(runs.map((r) => r.edgeCount)), 2),
          tensionFractionMean: round(
            mean(runs.map((r) => (r.edgeCount > 0 ? r.tensionEdgeCount / r.edgeCount : 0))),
            4,
          ),
          spectralGapMean: round(mean(runs.map((r) => r.spectralGap)), 4),
          participationRatioMean: round(mean(runs.map((r) => r.participationRatio)), 3),
          stressAt24Mean: round(mean(runs.map((r) => r.stressAt24)), 5),
          stressResidualMean: round(mean(runs.map((r) => r.stressResidual)), 5),
          stressResidualStd: round(std(runs.map((r) => r.stressResidual)), 5),
          convergenceStepMean: round(mean(runs.map((r) => r.convergenceStep)), 2),
          convergenceStepMedian: round(median(runs.map((r) => r.convergenceStep)), 1),
          convergedFraction: round(mean(runs.map((r) => (r.converged ? 1 : 0))), 3),
          spearmanDistCorrMean: round(mean(runs.map((r) => r.spearmanDistCorr)), 4),
          spearmanDistCorrStd: round(std(runs.map((r) => r.spearmanDistCorr)), 4),
          hubMaxOverMedianDegMean: round(mean(runs.map((r) => r.hubMaxOverMedianDeg)), 4),
          radiusSpreadCvMean: round(mean(runs.map((r) => r.radiusSpreadCv)), 4),
          spatialCollapseRatioMean: round(mean(runs.map((r) => r.spatialCollapseRatio)), 4),
          runtimeMsMean: round(mean(runs.map((r) => r.runtimeMs)), 3),
          parityMaxPosDiffVsEngine: parityValues.length > 0 ? round(Math.max(...parityValues), 6) : null,
        });
      }
    }
  }

  return {
    classification: "synthetic-benchmark",
    seeds: seedCount,
    nodeCount,
    fixedAnchorCount: 5,
    maxIterations,
    convergenceRelTol,
    shellRadius,
    sigmaGrid,
    spectralInitGrid,
    globalFieldGrid,
    productionParityVerified: maxParityPosDiff <= 1e-4,
    maxParityPosDiff: round(maxParityPosDiff, 6),
    cells,
  };
}

// ---------------------------------------------------------------------------
// 2. 3-Layer Multiplex Wave Propagation Stability & Dissipation
// ---------------------------------------------------------------------------

export type WaveTopology = "hub-mediated" | "direct" | "triangle" | "disconnected";

export const WAVE_LAYER_SPEC = [
  { id: "language", title: "言葉", weight: 1.05 },
  { id: "body", title: "身体", weight: 0.84 },
  { id: "context", title: "社会的文脈", weight: 0.96 },
] as const;

export const WAVE_TOPOLOGY_EDGES: Record<WaveTopology, readonly (readonly [number, number])[]> = {
  "hub-mediated": [[0, 2], [1, 2]],
  direct: [[0, 1]],
  triangle: [[0, 1], [1, 2], [0, 2]],
  disconnected: [],
};

type WeightedEdge = readonly [number, number, number];

export interface WaveCellResult {
  topology: WaveTopology;
  coupling: number;
  damping: number;
  dt: number;
  steps: number;
  maxDegree: number;
  lambda2: number;
  lambdaMinPositive: number;
  lambdaMax: number;
  gershgorinParam: number;
  spectralParam: number;
  gershgorinSafe: boolean;
  spectralStable: boolean;
  empiricalStable: boolean;
  initialEnergy: number;
  finalEnergyRatio: number;
  symplecticDriftRatio: number | null;
  layer1EnergyShareOfFinal: number;
  layer1EnergyRatioToInitial: number;
  layer2EnergyShareOfFinal: number;
  peakLayer1EnergyRatio: number;
  analyticalTau: number | null;
  empiricalTau: number | null;
  fullGrid133x99MaxDegree: number;
  fullGrid133x99GershgorinParam: number;
}

export interface StabilityBoundaryProbeRow {
  topology: WaveTopology;
  coupling: number;
  damping: number;
  dt: number;
  dtGershgorinCrit: number;
  dtSpectralCrit: number;
  gershgorinParam: number;
  spectralParam: number;
  gershgorinSafe: boolean;
  spectralStable: boolean;
  empiricalStable: boolean;
  finalEnergyRatio: number;
  maxEnergyRatio: number;
}

export interface MultiplexWaveAblationResult {
  classification: "synthetic-benchmark";
  referenceSource: "com-junkawasaki/org-spirit-in-physics/research/ontology/waves.mts";
  gridWidth: number;
  gridHeight: number;
  nodesPerLayer: number;
  totalNodes: number;
  dt: number;
  steps: number;
  impulseLayer: number;
  impulseSite: { x: number; y: number; velocity: number };
  couplingGrid: readonly number[];
  dampingGrid: readonly number[];
  topologyGrid: readonly WaveTopology[];
  zeroDampingMaxSymplecticDrift: number;
  cells: WaveCellResult[];
  stabilityBoundaryProbe: StabilityBoundaryProbeRow[];
}

export function buildMultiplexWaveGraph(
  width: number,
  height: number,
  topology: WaveTopology,
  coupling: number,
): { size: number; edges: WeightedEdge[]; degrees: number[]; maxDegree: number; area: number } {
  const area = width * height;
  const layerCount = WAVE_LAYER_SPEC.length;
  const size = layerCount * area;
  const edges: WeightedEdge[] = [];

  for (let l = 0; l < layerCount; l++) {
    const w = WAVE_LAYER_SPEC[l].weight;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = l * area + y * width + x;
        if (x > 0) edges.push([i - 1, i, w]);
        if (y > 0) edges.push([i - width, i, w * 0.82]);
        if (y > 0 && x + 1 < width) edges.push([i - width + 1, i, w * 0.45]);
      }
    }
  }

  for (const [a, b] of WAVE_TOPOLOGY_EDGES[topology]) {
    if (coupling <= 0) continue;
    for (let k = 0; k < area; k++) {
      edges.push([a * area + k, b * area + k, coupling]);
    }
  }

  const degrees = new Array<number>(size).fill(0);
  for (const [i, j, w] of edges) {
    degrees[i] += w;
    degrees[j] += w;
  }
  const maxDegree = degrees.length > 0 ? Math.max(...degrees) : 0;
  return { size, edges, degrees, maxDegree, area };
}

function buildLaplacianMatrix(size: number, edges: readonly WeightedEdge[]): number[][] {
  const L: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  for (const [i, j, w] of edges) {
    L[i][i] += w;
    L[j][j] += w;
    L[i][j] -= w;
    L[j][i] -= w;
  }
  return L;
}

/**
 * Exact real-symmetric eigenvalues via Householder tridiagonalization (tred1)
 * followed by implicit QL with Wilkinson shift (tql1). O(n^3) fast & accurate (~1e-13),
 * avoiding slow argmax-Jacobi convergence on sparse 2D/3D Laplacians.
 */
export function symmetricEigenvalues(matrix: readonly (readonly number[])[]): number[] {
  const n = matrix.length;
  if (n === 0) return [];
  const a: number[][] = matrix.map((r) => [...r]);
  const d = new Float64Array(n);
  const e = new Float64Array(n);

  // Householder reduction to symmetric tridiagonal form
  for (let i = n - 1; i > 0; i--) {
    const l = i - 1;
    let h = 0;
    let scale = 0;
    if (l > 0) {
      for (let k = 0; k <= l; k++) scale += Math.abs(a[i][k]);
      if (scale === 0) {
        e[i] = a[i][l];
      } else {
        for (let k = 0; k <= l; k++) {
          a[i][k] /= scale;
          h += a[i][k] * a[i][k];
        }
        let f = a[i][l];
        const g = f >= 0 ? -Math.sqrt(h) : Math.sqrt(h);
        e[i] = scale * g;
        h -= f * g;
        a[i][l] = f - g;
        f = 0;
        for (let j = 0; j <= l; j++) {
          let g2 = 0;
          for (let k = 0; k <= j; k++) g2 += a[j][k] * a[i][k];
          for (let k = j + 1; k <= l; k++) g2 += a[k][j] * a[i][k];
          e[j] = g2 / h;
          f += e[j] * a[i][j];
        }
        const hh = f / (h + h);
        for (let j = 0; j <= l; j++) {
          const f2 = a[i][j];
          const g2 = e[j] - hh * f2;
          e[j] = g2;
          for (let k = 0; k <= j; k++) {
            a[j][k] -= f2 * e[k] + g2 * a[i][k];
          }
        }
      }
    } else {
      e[i] = a[i][l];
    }
    d[i] = h;
  }
  e[0] = 0;
  for (let i = 0; i < n; i++) d[i] = a[i][i];

  // Shift e down: e[i] holds subdiagonal between d[i] and d[i+1]
  for (let i = 1; i < n; i++) e[i - 1] = e[i];
  e[n - 1] = 0;

  // Implicit QL iterations
  for (let l = 0; l < n; l++) {
    let iter = 0;
    let m: number;
    do {
      for (m = l; m < n - 1; m++) {
        const dd = Math.abs(d[m]) + Math.abs(d[m + 1]);
        if (Math.abs(e[m]) + dd === dd) break;
      }
      if (m !== l) {
        if (iter++ >= 60) throw new Error("symmetricEigenvalues failed to converge");
        let g = (d[l + 1] - d[l]) / (2 * e[l]);
        let r = Math.hypot(g, 1);
        g = d[m] - d[l] + e[l] / (g + (g >= 0 ? Math.abs(r) : -Math.abs(r)));
        let s = 1;
        let c = 1;
        let p = 0;
        let i: number;
        for (i = m - 1; i >= l; i--) {
          let f = s * e[i];
          const b = c * e[i];
          r = Math.hypot(f, g);
          e[i + 1] = r;
          if (r === 0) {
            d[i + 1] -= p;
            e[m] = 0;
            break;
          }
          s = f / r;
          c = g / r;
          g = d[i + 1] - p;
          r = (d[i] - g) * s + 2 * c * b;
          p = s * r;
          d[i + 1] = g + p;
          g = c * r - b;
        }
        if (r === 0 && i >= l) continue;
        d[l] -= p;
        e[l] = g;
        e[m] = 0;
      }
    } while (m !== l);
  }

  return Array.from(d)
    .map((v) => (Math.abs(v) < 1e-12 ? 0 : v))
    .sort((x, y) => x - y);
}

/**
 * Discrete characteristic-root spectral radius for centered-difference damped wave mode:
 *   (1 + g) r^2 - (2 - dt^2 * lambda) r + (1 - g) = 0,  g = damping * dt / 2
 */
export function discreteModeSpectralRadius(lambda: number, dt: number, damping: number): number {
  const g = (damping * dt) / 2;
  const a = 1 + g;
  const b = -(2 - dt * dt * lambda);
  const c = 1 - g;
  const disc = b * b - 4 * a * c;
  if (disc < 0) {
    return Math.sqrt(Math.max(0, c / a));
  }
  const sqrtD = Math.sqrt(disc);
  const r1 = (-b + sqrtD) / (2 * a);
  const r2 = (-b - sqrtD) / (2 * a);
  return Math.max(Math.abs(r1), Math.abs(r2));
}

function computeLayerEnergies(
  past: Float64Array,
  now: Float64Array,
  edges: readonly WeightedEdge[],
  area: number,
  dt: number,
): [number, number, number] {
  const energies: [number, number, number] = [0, 0, 0];
  const invDtSq = 1 / (dt * dt);
  for (let i = 0; i < now.length; i++) {
    const l = Math.trunc(i / area);
    const v = now[i] - past[i];
    energies[l] += 0.5 * v * v * invDtSq;
  }
  for (const [i, j, w] of edges) {
    const diff = now[j] - now[i];
    const pe = 0.5 * w * diff * diff;
    const li = Math.trunc(i / area);
    const lj = Math.trunc(j / area);
    if (li === lj) {
      energies[li] += pe;
    } else {
      energies[li] += 0.5 * pe;
      energies[lj] += 0.5 * pe;
    }
  }
  return energies;
}

function computeSymplecticEnergy(
  past: Float64Array,
  now: Float64Array,
  edges: readonly WeightedEdge[],
  dt: number,
): number {
  let ke = 0;
  const invDtSq = 1 / (dt * dt);
  for (let i = 0; i < now.length; i++) {
    const d = now[i] - past[i];
    ke += 0.5 * d * d * invDtSq;
  }
  // 0.5 * now^T L past = 0.5 * sum_{(i,j,w)} w * (now[i]-now[j]) * (past[i]-past[j])
  let pe = 0;
  for (const [i, j, w] of edges) {
    pe += 0.5 * w * (now[i] - now[j]) * (past[i] - past[j]);
  }
  return ke + pe;
}

function simulateWave(
  size: number,
  area: number,
  edges: readonly WeightedEdge[],
  impulseIdx: number,
  velocity: number,
  dt: number,
  damping: number,
  steps: number,
): {
  empiricalStable: boolean;
  initialEnergy: number;
  finalEnergy: number;
  maxEnergy: number;
  symplecticDriftRatio: number | null;
  finalLayerEnergies: [number, number, number];
  peakLayer1Energy: number;
  empiricalTau: number | null;
} {
  let past = new Float64Array(size);
  let now = new Float64Array(size);
  now[impulseIdx] = dt * velocity;

  const initLayers = computeLayerEnergies(past, now, edges, area, dt);
  const initialEnergy = initLayers[0] + initLayers[1] + initLayers[2];
  const initSymp = computeSymplecticEnergy(past, now, edges, dt);
  const force = new Float64Array(size);
  const g = (damping * dt) / 2;

  let maxEnergy = initialEnergy;
  let peakLayer1Energy = 0;
  let lastAboveInvE = 0;
  let empiricalStable = true;
  let finalLayers = initLayers;
  let finalSymp = initSymp;

  for (let n = 1; n <= steps; n++) {
    force.fill(0);
    for (let e = 0; e < edges.length; e++) {
      const [i, j, w] = edges[e];
      const f = w * (now[j] - now[i]);
      force[i] += f;
      force[j] -= f;
    }
    for (let i = 0; i < size; i++) {
      past[i] = now[i] + ((1 - g) * (now[i] - past[i]) + dt * dt * force[i]) / (1 + g);
    }
    [past, now] = [now, past];

    const layerE = computeLayerEnergies(past, now, edges, area, dt);
    const totalE = layerE[0] + layerE[1] + layerE[2];
    if (!Number.isFinite(totalE) || totalE > Math.max(1e6, initialEnergy * 1e6)) {
      empiricalStable = false;
      finalLayers = layerE;
      maxEnergy = Math.max(maxEnergy, Number.isFinite(totalE) ? totalE : Number.POSITIVE_INFINITY);
      finalSymp = Number.POSITIVE_INFINITY;
      break;
    }
    finalLayers = layerE;
    if (totalE > maxEnergy) maxEnergy = totalE;
    if (layerE[1] > peakLayer1Energy) peakLayer1Energy = layerE[1];
    if (totalE >= initialEnergy / Math.E) lastAboveInvE = n;
    if (n === steps) finalSymp = computeSymplecticEnergy(past, now, edges, dt);
  }

  const finalEnergy = finalLayers[0] + finalLayers[1] + finalLayers[2];
  const empiricalTau =
    empiricalStable && damping > 0 && lastAboveInvE < steps ? (lastAboveInvE + 1) * dt : null;
  const symplecticDriftRatio =
    empiricalStable && initSymp > 1e-12 ? Math.abs(finalSymp / initSymp - 1) : null;

  return {
    empiricalStable,
    initialEnergy,
    finalEnergy,
    maxEnergy,
    symplecticDriftRatio,
    finalLayerEnergies: finalLayers,
    peakLayer1Energy,
    empiricalTau,
  };
}

function fullGridMaxDegree(topology: WaveTopology, coupling: number): number {
  const maxIntra = 2 * (1 + 0.82 + 0.45);
  const conns = WAVE_TOPOLOGY_EDGES[topology];
  let best = 0;
  for (let l = 0; l < WAVE_LAYER_SPEC.length; l++) {
    let interDeg = 0;
    for (const [a, b] of conns) {
      if (a === l || b === l) interDeg += coupling;
    }
    best = Math.max(best, maxIntra * WAVE_LAYER_SPEC[l].weight + interDeg);
  }
  return best;
}

export function runMultiplexWaveAblation(): MultiplexWaveAblationResult {
  const width = 6;
  const height = 5;
  const dt = 0.4;
  const steps = 120;
  const impulseX = 2;
  const impulseY = 2;
  const impulseLayer = 0;
  const velocity = 1.0;

  const couplingGrid = [0.0, 0.03, 0.09, 0.25, 0.6, 1.2] as const;
  const dampingGrid = [0.0, 0.02, 0.06, 0.15] as const;
  const topologyGrid: readonly WaveTopology[] = ["hub-mediated", "direct", "triangle", "disconnected"];

  const cells: WaveCellResult[] = [];
  let zeroDampingMaxSymplecticDrift = 0;

  const eigCache = new Map<
    string,
    {
      size: number;
      area: number;
      edges: WeightedEdge[];
      maxDegree: number;
      lambda2: number;
      lambdaMinPositive: number;
      lambdaMax: number;
    }
  >();

  for (const topology of topologyGrid) {
    for (const coupling of couplingGrid) {
      const key = `${topology}:${coupling}`;
      const graph = buildMultiplexWaveGraph(width, height, topology, coupling);
      const L = buildLaplacianMatrix(graph.size, graph.edges);
      const eigenvalues = symmetricEigenvalues(L);
      const lambda2 = eigenvalues.length >= 2 ? Math.max(0, eigenvalues[1]) : 0;
      const lambdaMinPositive = eigenvalues.find((v) => v > 1e-6) ?? 0;
      const lambdaMax = eigenvalues.length > 0 ? Math.max(0, eigenvalues[eigenvalues.length - 1]) : 0;
      eigCache.set(key, {
        size: graph.size,
        area: graph.area,
        edges: graph.edges,
        maxDegree: graph.maxDegree,
        lambda2,
        lambdaMinPositive,
        lambdaMax,
      });

      const impulseIdx = impulseLayer * graph.area + impulseY * width + impulseX;
      const gershgorinParam = 2 * graph.maxDegree * dt * dt;
      const spectralParam = dt * dt * lambdaMax;
      const fullDeg = fullGridMaxDegree(topology, coupling);
      const fullGersh = 2 * fullDeg * dt * dt;

      for (const damping of dampingGrid) {
        const sim = simulateWave(
          graph.size,
          graph.area,
          graph.edges,
          impulseIdx,
          velocity,
          dt,
          damping,
          steps,
        );

        if (damping === 0 && sim.symplecticDriftRatio !== null) {
          zeroDampingMaxSymplecticDrift = Math.max(zeroDampingMaxSymplecticDrift, sim.symplecticDriftRatio);
        }

        const rhoSlow =
          lambdaMinPositive > 0 ? discreteModeSpectralRadius(lambdaMinPositive, dt, damping) : 1;
        const analyticalTau =
          damping > 0 && rhoSlow > 0 && rhoSlow < 1 ? -dt / Math.log(rhoSlow) : null;

        cells.push({
          topology,
          coupling,
          damping,
          dt,
          steps,
          maxDegree: round(graph.maxDegree, 4),
          lambda2: round(lambda2, 5),
          lambdaMinPositive: round(lambdaMinPositive, 5),
          lambdaMax: round(lambdaMax, 5),
          gershgorinParam: round(gershgorinParam, 5),
          spectralParam: round(spectralParam, 5),
          gershgorinSafe: gershgorinParam < 4,
          spectralStable: spectralParam < 4,
          empiricalStable: sim.empiricalStable,
          initialEnergy: round(sim.initialEnergy, 6),
          finalEnergyRatio: sim.empiricalStable ? round(sim.finalEnergy / sim.initialEnergy, 6) : Infinity,
          symplecticDriftRatio:
            sim.symplecticDriftRatio === null ? null : round(sim.symplecticDriftRatio, 10),
          layer1EnergyShareOfFinal:
            sim.empiricalStable && sim.finalEnergy > 1e-12
              ? round(sim.finalLayerEnergies[1] / sim.finalEnergy, 6)
              : 0,
          layer1EnergyRatioToInitial: sim.empiricalStable
            ? round(sim.finalLayerEnergies[1] / sim.initialEnergy, 6)
            : Infinity,
          layer2EnergyShareOfFinal:
            sim.empiricalStable && sim.finalEnergy > 1e-12
              ? round(sim.finalLayerEnergies[2] / sim.finalEnergy, 6)
              : 0,
          peakLayer1EnergyRatio: sim.empiricalStable
            ? round(sim.peakLayer1Energy / sim.initialEnergy, 6)
            : Infinity,
          analyticalTau: analyticalTau === null ? null : round(analyticalTau, 3),
          empiricalTau: sim.empiricalTau === null ? null : round(sim.empiricalTau, 3),
          fullGrid133x99MaxDegree: round(fullDeg, 4),
          fullGrid133x99GershgorinParam: round(fullGersh, 5),
        });
      }
    }
  }

  // Dedicated stability boundary probe between Gershgorin guard and exact Jury/spectral boundary
  const stabilityBoundaryProbe: StabilityBoundaryProbeRow[] = [];
  const probeConfigs: Array<{ topology: WaveTopology; coupling: number; damping: number }> = [
    { topology: "hub-mediated", coupling: 0.09, damping: 0.06 },
    { topology: "triangle", coupling: 1.2, damping: 0.06 },
    { topology: "hub-mediated", coupling: 0.09, damping: 0.0 },
  ];

  for (const pc of probeConfigs) {
    const info = eigCache.get(`${pc.topology}:${pc.coupling}`)!;
    const dtGersh = Math.sqrt(2 / info.maxDegree);
    const dtSpec = 2 / Math.sqrt(info.lambdaMax);
    const dtValues = [
      dtGersh * 0.96,
      dtGersh * 1.04,
      dtSpec * 0.98,
      dtSpec * 1.02,
      dtSpec * 1.06,
    ];
    const impulseIdx = impulseLayer * info.area + impulseY * width + impulseX;
    for (const dtProbe of dtValues) {
      const sim = simulateWave(
        info.size,
        info.area,
        info.edges,
        impulseIdx,
        velocity,
        dtProbe,
        pc.damping,
        120,
      );
      const gParam = 2 * info.maxDegree * dtProbe * dtProbe;
      const sParam = dtProbe * dtProbe * info.lambdaMax;
      stabilityBoundaryProbe.push({
        topology: pc.topology,
        coupling: pc.coupling,
        damping: pc.damping,
        dt: round(dtProbe, 5),
        dtGershgorinCrit: round(dtGersh, 5),
        dtSpectralCrit: round(dtSpec, 5),
        gershgorinParam: round(gParam, 5),
        spectralParam: round(sParam, 5),
        gershgorinSafe: gParam < 4,
        spectralStable: sParam < 4,
        empiricalStable: sim.empiricalStable,
        finalEnergyRatio: sim.empiricalStable ? round(sim.finalEnergy / sim.initialEnergy, 6) : Infinity,
        maxEnergyRatio: Number.isFinite(sim.maxEnergy)
          ? round(sim.maxEnergy / sim.initialEnergy, 6)
          : Infinity,
      });
    }
  }

  return {
    classification: "synthetic-benchmark",
    referenceSource: "com-junkawasaki/org-spirit-in-physics/research/ontology/waves.mts",
    gridWidth: width,
    gridHeight: height,
    nodesPerLayer: width * height,
    totalNodes: width * height * WAVE_LAYER_SPEC.length,
    dt,
    steps,
    impulseLayer,
    impulseSite: { x: impulseX, y: impulseY, velocity },
    couplingGrid,
    dampingGrid,
    topologyGrid,
    zeroDampingMaxSymplecticDrift: Number(zeroDampingMaxSymplecticDrift.toExponential(3)),
    cells,
    stabilityBoundaryProbe,
  };
}

// ---------------------------------------------------------------------------
// 3. H1/H2/H3 Identifiability & Monte Carlo Power Analysis for R(t)
// ---------------------------------------------------------------------------

export type LagScheduleId = "pilot-6" | "lags-1-7-30" | "lags-1-7-30-90" | "lags-1-7-30-90-180";
export type RevisitMode = "controlled-zero" | "logged-known-weight" | "unlogged-bias";

export interface PersistenceCellResult {
  scheduleId: LagScheduleId;
  lagsDays: readonly number[];
  observationsPerCondition: number;
  noiseSigma: number;
  revisitMode: RevisitMode;
  trials: number;
  // Alternative (H2 true: lambda_home=0.0012, lambda_control=0.045, trueDelta=0.0438)
  trueDeltaLambdaH2: number;
  deltaLambdaBiasH2: number;
  deltaLambdaMaeH2: number;
  deltaLambdaRmseH2: number;
  ci95CoverageH2: number;
  meanCiWidthH2: number;
  powerSupportDeltaGe0005: number;
  falseRefuteUnderH2: number;
  inconclusiveRateH2: number;
  // Null (H0: lambda_home=lambda_control=0.015, trueDelta=0.0)
  nullDeltaLambdaBias: number;
  nullDeltaLambdaRmse: number;
  nullCi95Coverage: number;
  falseSupportRateNull: number;
  refuteRateNull: number;
}

export interface H1PilotPowerRow {
  pairsB: number;
  trueContrastD: number;
  intervalLevel: string;
  trials: number;
  meanEstimate: number;
  supportRate: number;
  refuteThresholdRate: number;
  inconclusiveRate: number;
  meanHalfWidth: number;
}

export interface RevisitFloorCheckRow {
  revisitCount: number;
  additiveFloor: number;
  homeAtDay0: number;
  homeAtDay180: number;
  homeAtDay577: number;
  transientAtDay15: number;
  transientAtDay180: number;
  saturatedAtDay0: boolean;
  engineParityVerified: boolean;
}

export interface PersistenceIdentifiabilityResult {
  classification: "synthetic-benchmark";
  parameterStatus: "provisional-model-assumption-uncalibrated";
  axiomId: string;
  formula: string;
  constants: {
    livedHomeLambdaPerDay: number;
    transientSpaceLambdaPerDay: number;
    revisitBoostWeight: number;
    minDeltaLambdaPerDay: number;
    retentionStrength: number;
    nullLambdaPerDay: number;
    h1ContrastThreshold: number;
    wellbecomingMadFloorPermille: number;
    wellbecomingTauMilli: number;
  };
  trialsPerCell: number;
  revisitFloorCheck: RevisitFloorCheckRow[];
  cells: PersistenceCellResult[];
  h1PilotPower: H1PilotPowerRow[];
  h3SeparationNote: string;
}

const LAG_SCHEDULES: ReadonlyArray<{ id: LagScheduleId; lags: readonly number[] }> = [
  { id: "pilot-6", lags: [1, 2, 3] },
  { id: "lags-1-7-30", lags: [1, 7, 30] },
  { id: "lags-1-7-30-90", lags: [1, 7, 30, 90] },
  { id: "lags-1-7-30-90-180", lags: [1, 7, 30, 90, 180] },
];

function retentionLatent(
  retentionStrength: number,
  lambda: number,
  dt: number,
  revisitCount: number,
  revisitWeight: number,
): number {
  const decayed = retentionStrength * Math.exp(-Math.max(0, lambda) * Math.max(0, dt));
  const revisitTerm = revisitWeight * Math.log1p(Math.max(0, revisitCount));
  return clamp01(decayed + revisitTerm);
}

/**
 * Variable-projection nonlinear least squares fit for:
 *   y_k - offset_k ≈ A * exp(-lambda * dt_k),   A ∈ [0.1, 1.0], lambda ∈ [0, 0.25]
 * Returns MLE-style estimate of lambda and Gauss-Newton asymptotic standard error.
 */
function fitExpDecayVarProj(
  dts: readonly number[],
  ys: readonly number[],
  offsets: readonly number[],
): { lambdaHat: number; aHat: number; seLambda: number; rss: number } {
  const n = dts.length;
  const LAMBDA_MAX = 0.25;

  const evalLambda = (lam: number): { rss: number; a: number } => {
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      const e = Math.exp(-lam * dts[i]);
      const target = ys[i] - offsets[i];
      num += e * target;
      den += e * e;
    }
    const a = den > 1e-12 ? Math.max(0.1, Math.min(1.0, num / den)) : 0.85;
    let rss = 0;
    for (let i = 0; i < n; i++) {
      const resid = ys[i] - offsets[i] - a * Math.exp(-lam * dts[i]);
      rss += resid * resid;
    }
    return { rss, a };
  };

  // Coarse grid over [0, LAMBDA_MAX] for guaranteed global basin (dense near small lambda)
  const gridN = 60;
  let bestLam = 0;
  let bestRss = Number.POSITIVE_INFINITY;
  let bestIdx = 0;
  const gridVals: number[] = [];
  for (let k = 0; k <= gridN; k++) {
    const t = k / gridN;
    const lam = LAMBDA_MAX * (t * t);
    gridVals.push(lam);
    const { rss } = evalLambda(lam);
    if (rss < bestRss) {
      bestRss = rss;
      bestLam = lam;
      bestIdx = k;
    }
  }

  // Golden-section refinement around best grid cell
  let lo = gridVals[Math.max(0, bestIdx - 1)];
  let hi = gridVals[Math.min(gridN, bestIdx + 1)];
  const phi = (Math.sqrt(5) - 1) / 2;
  let c = hi - phi * (hi - lo);
  let d = lo + phi * (hi - lo);
  let fc = evalLambda(c).rss;
  let fd = evalLambda(d).rss;
  for (let iter = 0; iter < 18; iter++) {
    if (fc < fd) {
      hi = d;
      d = c;
      fd = fc;
      c = hi - phi * (hi - lo);
      fc = evalLambda(c).rss;
    } else {
      lo = c;
      c = d;
      fc = fd;
      d = lo + phi * (hi - lo);
      fd = evalLambda(d).rss;
    }
  }
  const lamHat = fc < fd ? c : d;
  const finalEval = evalLambda(lamHat);
  bestLam = lamHat;

  // Profiled residual variance & 2x2 Gauss-Newton Fisher information inverse for Var(lambdaHat)
  const df = Math.max(1, n - 2);
  const s2 = Math.max(1e-8, finalEval.rss / df);
  let j00 = 0;
  let j01 = 0;
  let j11 = 0;
  for (let i = 0; i < n; i++) {
    const e = Math.exp(-bestLam * dts[i]);
    const gA = e;
    const gL = -finalEval.a * dts[i] * e;
    j00 += gA * gA;
    j01 += gA * gL;
    j11 += gL * gL;
  }
  const det = j00 * j11 - j01 * j01;
  // Cap standard error at large-uncertainty ceiling when Jacobian is nearly singular (e.g., pilot-6)
  const seLambda = det > 1e-12 ? Math.min(0.5, Math.sqrt((s2 * j00) / det)) : 0.5;

  return {
    lambdaHat: bestLam,
    aHat: finalEval.a,
    seLambda,
    rss: finalEval.rss,
  };
}

function revisitCountFor(dt: number, isHome: boolean, mode: RevisitMode): number {
  if (mode === "controlled-zero") return 0;
  return isHome ? Math.round(0.25 * dt) : Math.round(0.03 * dt);
}

function runDecayMonteCarloCell(params: {
  seed: number;
  lagsDays: readonly number[];
  noiseSigma: number;
  revisitMode: RevisitMode;
  lambdaHome: number;
  lambdaControl: number;
  retentionStrength: number;
  revisitWeight: number;
  minDeltaLambda: number;
  trials: number;
}): {
  bias: number;
  mae: number;
  rmse: number;
  coverage: number;
  meanCiWidth: number;
  supportRate: number;
  refuteRate: number;
  inconclusiveRate: number;
} {
  const rng = mulberry32(params.seed);
  const gauss = gaussianRng(rng);
  const repsPerLag = 2;
  const dts: number[] = [];
  const revsHome: number[] = [];
  const revsCtrl: number[] = [];
  for (const lag of params.lagsDays) {
    for (let r = 0; r < repsPerLag; r++) {
      dts.push(lag);
      revsHome.push(revisitCountFor(lag, true, params.revisitMode));
      revsCtrl.push(revisitCountFor(lag, false, params.revisitMode));
    }
  }
  const n = dts.length;
  const dfTotal = Math.max(2, 2 * (n - 2));
  const tCrit = tCritical95(dfTotal);
  const trueDelta = params.lambdaControl - params.lambdaHome;

  const errs: number[] = [];
  const ciWidths: number[] = [];
  let covered = 0;
  let supported = 0;
  let refuted = 0;
  let inconclusive = 0;

  for (let tr = 0; tr < params.trials; tr++) {
    const yHome: number[] = [];
    const yCtrl: number[] = [];
    const offHome: number[] = [];
    const offCtrl: number[] = [];

    for (let i = 0; i < n; i++) {
      const rh = retentionLatent(params.retentionStrength, params.lambdaHome, dts[i], revsHome[i], params.revisitWeight);
      const rc = retentionLatent(params.retentionStrength, params.lambdaControl, dts[i], revsCtrl[i], params.revisitWeight);
      yHome.push(clamp01(rh + gauss() * params.noiseSigma));
      yCtrl.push(clamp01(rc + gauss() * params.noiseSigma));

      if (params.revisitMode === "logged-known-weight") {
        offHome.push(params.revisitWeight * Math.log1p(revsHome[i]));
        offCtrl.push(params.revisitWeight * Math.log1p(revsCtrl[i]));
      } else {
        offHome.push(0);
        offCtrl.push(0);
      }
    }

    const fitH = fitExpDecayVarProj(dts, yHome, offHome);
    const fitC = fitExpDecayVarProj(dts, yCtrl, offCtrl);
    const deltaHat = fitC.lambdaHat - fitH.lambdaHat;
    const seDelta = Math.sqrt(fitC.seLambda ** 2 + fitH.seLambda ** 2);
    const halfWidth = tCrit * seDelta;
    const lo = deltaHat - halfWidth;
    const hi = deltaHat + halfWidth;

    errs.push(deltaHat - trueDelta);
    ciWidths.push(2 * halfWidth);
    if (lo <= trueDelta && trueDelta <= hi) covered++;

    if (lo >= params.minDeltaLambda) supported++;
    else if (hi < params.minDeltaLambda) refuted++;
    else inconclusive++;
  }

  return {
    bias: round(mean(errs), 5),
    mae: round(mean(errs.map((e) => Math.abs(e))), 5),
    rmse: round(Math.sqrt(mean(errs.map((e) => e * e))), 5),
    coverage: round(covered / params.trials, 4),
    meanCiWidth: round(mean(ciWidths), 5),
    supportRate: round(supported / params.trials, 4),
    refuteRate: round(refuted / params.trials, 4),
    inconclusiveRate: round(inconclusive / params.trials, 4),
  };
}

export function runH1PilotPowerCheck(trials = 300): H1PilotPowerRow[] {
  const threshold = HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.contrastThreshold;
  const rows: H1PilotPowerRow[] = [];
  const blockSigma = 0.14; // Illustrative within-person paired contrast SD on [-2, 2]
  const configs: Array<{ pairsB: number; isConfirmatory: boolean }> = [
    { pairsB: 3, isConfirmatory: false },
    { pairsB: 8, isConfirmatory: true },
  ];
  const trueValues = [0.0, 0.15, 0.25];

  for (const cfg of configs) {
    const tCrit = cfg.isConfirmatory ? tCritical95(cfg.pairsB - 1) : tCritical80(cfg.pairsB - 1);
    for (const trueD of trueValues) {
      const rng = mulberry32(42001 + cfg.pairsB * 1000 + Math.round(trueD * 100));
      const gauss = gaussianRng(rng);
      let support = 0;
      let refute = 0;
      let inc = 0;
      const ests: number[] = [];
      const hws: number[] = [];

      for (let tr = 0; tr < trials; tr++) {
        const ds: number[] = [];
        for (let b = 0; b < cfg.pairsB; b++) ds.push(trueD + gauss() * blockSigma);
        const m = mean(ds);
        const s = std(ds);
        const hw = tCrit * (s / Math.sqrt(cfg.pairsB));
        ests.push(m);
        hws.push(hw);
        if (m - hw >= threshold) support++;
        else if (m + hw < threshold) refute++;
        else inc++;
      }

      rows.push({
        pairsB: cfg.pairsB,
        trueContrastD: trueD,
        intervalLevel: cfg.isConfirmatory ? "95% paired-t (confirmatory)" : "80% paired-t (exploratory)",
        trials,
        meanEstimate: round(mean(ests), 4),
        supportRate: round(support / trials, 4),
        refuteThresholdRate: round(refute / trials, 4),
        inconclusiveRate: round(inc / trials, 4),
        meanHalfWidth: round(mean(hws), 4),
      });
    }
  }
  return rows;
}

export function runPersistenceIdentifiabilityAnalysis(trialsPerCell = 300): PersistenceIdentifiabilityResult {
  const dp = HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile;
  const minDeltaLambda = HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.h2DecayProtocolSpec.minDeltaLambdaPerDay;
  const retentionStrength = 0.85;
  const nullLambda = 0.015;
  const noiseGrid = [0.02, 0.05, 0.1, 0.15] as const;
  const revisitModes: readonly RevisitMode[] = ["controlled-zero", "logged-known-weight", "unlogged-bias"];

  // Verify additive revisit floor and parity with production computePlaceSpiritPersistence
  const revisitFloorCheck: RevisitFloorCheckRow[] = [0, 1, 5, 20, 28].map((rev) => {
    const floor = dp.revisitBoostWeight * Math.log1p(rev);
    const home0 = retentionLatent(retentionStrength, dp.livedHomeLambdaPerDay, 0, rev, dp.revisitBoostWeight);
    const home180 = retentionLatent(retentionStrength, dp.livedHomeLambdaPerDay, 180, rev, dp.revisitBoostWeight);
    const home577 = retentionLatent(retentionStrength, dp.livedHomeLambdaPerDay, 577, rev, dp.revisitBoostWeight);
    const tr15 = retentionLatent(retentionStrength, dp.transientSpaceLambdaPerDay, 15, rev, dp.revisitBoostWeight);
    const tr180 = retentionLatent(retentionStrength, dp.transientSpaceLambdaPerDay, 180, rev, dp.revisitBoostWeight);
    const prod = computePlaceSpiritPersistence(
      5,
      [
        {
          retentionStrength,
          decayFactorLambda: dp.livedHomeLambdaPerDay,
          revisitCount: rev,
          lastRevisitedDay: 100,
          emotionalChargePermille: 700,
        },
      ],
      280,
      dp.revisitBoostWeight,
    );
    const parityOk = Math.abs(prod.meanEffectiveRetention - home180) <= 1e-4;
    return {
      revisitCount: rev,
      additiveFloor: round(floor, 4),
      homeAtDay0: round(home0, 4),
      homeAtDay180: round(home180, 4),
      homeAtDay577: round(home577, 4),
      transientAtDay15: round(tr15, 4),
      transientAtDay180: round(tr180, 4),
      saturatedAtDay0: retentionStrength + floor > 1.0,
      engineParityVerified: parityOk,
    };
  });

  const cells: PersistenceCellResult[] = [];
  let seedCounter = 70001;

  for (const sched of LAG_SCHEDULES) {
    for (const noiseSigma of noiseGrid) {
      for (const revisitMode of revisitModes) {
        const h2 = runDecayMonteCarloCell({
          seed: seedCounter++,
          lagsDays: sched.lags,
          noiseSigma,
          revisitMode,
          lambdaHome: dp.livedHomeLambdaPerDay,
          lambdaControl: dp.transientSpaceLambdaPerDay,
          retentionStrength,
          revisitWeight: dp.revisitBoostWeight,
          minDeltaLambda,
          trials: trialsPerCell,
        });

        const h0 = runDecayMonteCarloCell({
          seed: seedCounter++,
          lagsDays: sched.lags,
          noiseSigma,
          revisitMode,
          lambdaHome: nullLambda,
          lambdaControl: nullLambda,
          retentionStrength,
          revisitWeight: dp.revisitBoostWeight,
          minDeltaLambda,
          trials: trialsPerCell,
        });

        cells.push({
          scheduleId: sched.id,
          lagsDays: sched.lags,
          observationsPerCondition: sched.lags.length * 2,
          noiseSigma,
          revisitMode,
          trials: trialsPerCell,
          trueDeltaLambdaH2: round(dp.transientSpaceLambdaPerDay - dp.livedHomeLambdaPerDay, 5),
          deltaLambdaBiasH2: h2.bias,
          deltaLambdaMaeH2: h2.mae,
          deltaLambdaRmseH2: h2.rmse,
          ci95CoverageH2: h2.coverage,
          meanCiWidthH2: h2.meanCiWidth,
          powerSupportDeltaGe0005: h2.supportRate,
          falseRefuteUnderH2: h2.refuteRate,
          inconclusiveRateH2: h2.inconclusiveRate,
          nullDeltaLambdaBias: h0.bias,
          nullDeltaLambdaRmse: h0.rmse,
          nullCi95Coverage: h0.coverage,
          falseSupportRateNull: h0.supportRate,
          refuteRateNull: h0.refuteRate,
        });
      }
    }
  }

  return {
    classification: "synthetic-benchmark",
    parameterStatus: dp.parameterStatus,
    axiomId: HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.axiomId,
    formula: "R(t) = clamp01(retentionStrength * exp(-lambdaPerDay * dt) + revisitWeight * ln(1 + revisitCount))",
    constants: {
      livedHomeLambdaPerDay: dp.livedHomeLambdaPerDay,
      transientSpaceLambdaPerDay: dp.transientSpaceLambdaPerDay,
      revisitBoostWeight: dp.revisitBoostWeight,
      minDeltaLambdaPerDay: minDeltaLambda,
      retentionStrength,
      nullLambdaPerDay: nullLambda,
      h1ContrastThreshold: HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.contrastThreshold,
      wellbecomingMadFloorPermille: DEFAULT_WELLBECOMING_OPTS.floorPermille,
      wellbecomingTauMilli: DEFAULT_WELLBECOMING_OPTS.tauMilli,
    },
    trialsPerCell,
    revisitFloorCheck,
    cells,
    h1PilotPower: runH1PilotPowerCheck(trialsPerCell),
    h3SeparationNote:
      "H3 intervention efficacy threshold (>= 0.15 paired contrast, or ADR 2611071400 confirmed 'improving' at tauMilli=500) is strictly separated from floorPermille=50 (MAD denominator stabilizer only) and from independent safetyStopPolicy.",
  };
}

// ---------------------------------------------------------------------------
// Full Benchmark Orchestration & Report Rendering
// ---------------------------------------------------------------------------

export interface FieldForceBenchmarkReceipt {
  schemaVersion: "field-force-rd-receipt-v1";
  linearRefs: readonly string[];
  botItem: number;
  repository: "network-awai/app-spirit";
  targetBranch: "release/spirit-source";
  generatedAt: string;
  command: string;
  nodeVersion: string;
  epistemicBoundary: {
    classification: "synthetic-benchmark-and-provisional-model-audit";
    parameterStatus: "provisional-model-assumption-uncalibrated";
    physicalClaimDisclaimer: string;
    privacyStatus: "zero-pii-zero-secrets-synthetic-only";
    gatesChecked: readonly string[];
  };
  sourceDigestsSha256: Record<string, string>;
  deterministicContentDigestSha256: string;
  experiment1Tensegrity: TensegrityAblationResult;
  experiment2MultiplexWave: MultiplexWaveAblationResult;
  experiment3PersistenceIdentifiability: PersistenceIdentifiabilityResult;
}

function fmtNum(v: number | null, digits = 4): string {
  if (v === null) return "—";
  if (!Number.isFinite(v)) return "∞ (発散)";
  return v.toFixed(digits);
}

export function renderJapaneseMarkdownReport(
  receipt: FieldForceBenchmarkReceipt,
  receiptSha256: string,
): string {
  const lines: string[] = [];
  lines.push("# Track 3a: 場と力・構造・情報 R&D 定量計測レポート（JUN-1898 / JUN-672）");
  lines.push("");
  lines.push("## 0. メタデータと認識論的境界（G2 / G3 / G8 / G10）");
  lines.push("");
  lines.push(`- **対象リポジトリ**: \`${receipt.repository}\` (base \`${receipt.targetBranch}\`)`);
  lines.push(`- **Linear / Bot Item**: \`JUN-1898\` (親 \`JUN-672\`), Bot Item \`${receipt.botItem}\``);
  lines.push(`- **実行コマンド**: \`${receipt.command}\``);
  lines.push(`- **Node**: \`${receipt.nodeVersion}\``);
  lines.push(`- **receipt.json SHA-256**: \`${receiptSha256}\``);
  lines.push(`- **決定論的コンテンツダイジェスト (runtimeMs/日時除外)**: \`${receipt.deterministicContentDigestSha256}\``);
  lines.push(`- **認識論区分**: \`${receipt.epistemicBoundary.classification}\` / \`${receipt.epistemicBoundary.parameterStatus}\``);
  lines.push(`- **物理境界 (G3/G10)**: ${receipt.epistemicBoundary.physicalClaimDisclaimer}`);
  lines.push("");
  lines.push("### 参照ソース SHA-256");
  lines.push("");
  lines.push("| ファイル | SHA-256 |");
  lines.push("|---|---|");
  for (const [k, v] of Object.entries(receipt.sourceDigestsSha256)) {
    lines.push(`| \`${k}\` | \`${v}\` |`);
  }
  lines.push("");

  // Experiment 1
  const e1 = receipt.experiment1Tensegrity;
  lines.push("## 1. Emotion-Kernel Tensegrity & Global Field アブレーション（20シード）");
  lines.push("");
  lines.push(
    `- **条件**: \`N=${e1.nodeCount}\` ノード（固定アンカー ${e1.fixedAnchorCount}）、\`seeds=${e1.seeds}\`、\`maxIterations=${e1.maxIterations}\`、収束判定相対誤差 \`< ${e1.convergenceRelTol}\`（3ステップ連続）。`,
  );
  lines.push(
    `- **本番エンジン一致検証 (` +
      "`computeSpiritManifold` @ step=24, `spectralInit=true`, `globalField=shell`" +
      `)**: \`verified=${e1.productionParityVerified}\`, \`maxPosDiff=${e1.maxParityPosDiff}\`。`,
  );
  lines.push(
    "- **注意**: `shell` / `shell+radial` / `shell+radial+torus` は3D可視化上の幾何正則化項であり、物理的な電磁場・熱力学エネルギー・超常力ではない（G3/G10）。",
  );
  lines.push("");
  lines.push(
    "| σ | spectralInit | globalField | edges | tension比 | λ2 | PR | stress@24 | stress残差 | 収束step(中央値) | 収束率 | Spearman(10D↔3D) | hub度(max/med) | 半径CV | 最小/中央距離比 | ms |",
  );
  lines.push(
    "|---:|:---:|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
  );
  for (const c of e1.cells) {
    lines.push(
      `| ${c.sigmaUi.toFixed(1)} | ${c.spectralInit ? "on" : "off"} | \`${c.globalField}\` | ${c.edgeCountMean.toFixed(1)} | ${c.tensionFractionMean.toFixed(2)} | ${c.spectralGapMean.toFixed(3)} | ${c.participationRatioMean.toFixed(2)} | ${c.stressAt24Mean.toFixed(4)} | ${c.stressResidualMean.toFixed(4)} | ${c.convergenceStepMedian.toFixed(0)} | ${c.convergedFraction.toFixed(2)} | ${c.spearmanDistCorrMean.toFixed(3)} | ${c.hubMaxOverMedianDegMean.toFixed(2)} | ${c.radiusSpreadCvMean.toFixed(3)} | ${c.spatialCollapseRatioMean.toFixed(3)} | ${c.runtimeMsMean.toFixed(2)} |`,
    );
  }
  lines.push("");

  // Experiment 2
  const e2 = receipt.experiment2MultiplexWave;
  lines.push("## 2. 3層多層波伝播（language / body / context）安定性・散逸計測");
  lines.push("");
  lines.push(`- **参照元**: \`${e2.referenceSource}\`（開放2D格子重み: language \`1.05\`, body \`0.84\`, context \`0.96\`, 水平 \`1.0\`, 垂直 \`0.82\`, 対角 \`0.45\`, \`dt=${e2.dt}\`）。`);
  lines.push(`- **固有値検証用ミニ格子**: \`${e2.gridWidth}×${e2.gridHeight}\` × 3層 = \`${e2.totalNodes}\` ノード、インパルス: 層0中央 (\`x=${e2.impulseSite.x}, y=${e2.impulseSite.y}\`), \`steps=${e2.steps}\`。`);
  lines.push(`- **無減衰 (\`γ=0\`) シンプレクティック離散エネルギー保存最大ドリフト**: \`${e2.zeroDampingMaxSymplecticDrift}\`。`);
  lines.push("- **注意**: 波振幅および離散エネルギー比は合成座標グラフ上の数値応答であり、物理的エネルギーや心理伝播の実測値ではない（G3/G10）。");
  lines.push("");
  lines.push("### 2.1 全トポロジ × 結合 `c` × 減衰 `γ` 計測表（`dt = 0.4`）");
  lines.push("");
  lines.push(
    "| topology | c | γ | λ2 | λmax | 2·dmax·dt² | dt²·λmax | E(T)/E(0) | E1(T)/E(T) | E1(T)/E(0) | E2(T)/E(T) | τ_解析 | τ_実測 | 安定(G/S/E) | 133×99 2·d·dt² |",
  );
  lines.push(
    "|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|:---:|---:|",
  );
  for (const c of e2.cells) {
    const flags = `${c.gershgorinSafe ? "Y" : "N"}/${c.spectralStable ? "Y" : "N"}/${c.empiricalStable ? "Y" : "N"}`;
    lines.push(
      `| \`${c.topology}\` | ${c.coupling.toFixed(2)} | ${c.damping.toFixed(2)} | ${c.lambda2.toFixed(4)} | ${c.lambdaMax.toFixed(3)} | ${c.gershgorinParam.toFixed(3)} | ${c.spectralParam.toFixed(3)} | ${fmtNum(c.finalEnergyRatio, 4)} | ${c.layer1EnergyShareOfFinal.toFixed(4)} | ${fmtNum(c.layer1EnergyRatioToInitial, 4)} | ${c.layer2EnergyShareOfFinal.toFixed(4)} | ${fmtNum(c.analyticalTau, 2)} | ${fmtNum(c.empiricalTau, 2)} | ${flags} | ${c.fullGrid133x99GershgorinParam.toFixed(3)} |`,
    );
  }
  lines.push("");
  lines.push(
    "- `τ_解析` は最も減衰の遅い非零固有モードの**振幅**包絡線時定数 (`-dt / ln|r_max| ≈ 2/γ`)、`τ_実測` は全**エネルギー** `E(n)` が初期値 `E(0)/e` を恒久的に下回る時刻 (`≈ 1/γ` オーダー) である。両者の約 2〜3 倍の差は振幅²∝エネルギーと高周波初期成分の減衰による。",
  );
  lines.push("");
  lines.push("### 2.2 離散安定性境界プローブ（Gershgorin 十分条件 vs Jury/スペクトル厳密境界 `dt²·λmax < 4`）");
  lines.push("");
  lines.push("| topology | c | γ | dt | dt_Gersh | dt_Spec | 2·dmax·dt² | dt²·λmax | G/S/E | E(T)/E(0) | max E/E(0) |");
  lines.push("|:---|---:|---:|---:|---:|---:|---:|---:|:---:|---:|---:|");
  for (const p of e2.stabilityBoundaryProbe) {
    const flags = `${p.gershgorinSafe ? "Y" : "N"}/${p.spectralStable ? "Y" : "N"}/${p.empiricalStable ? "Y" : "N"}`;
    lines.push(
      `| \`${p.topology}\` | ${p.coupling.toFixed(2)} | ${p.damping.toFixed(2)} | ${p.dt.toFixed(4)} | ${p.dtGershgorinCrit.toFixed(4)} | ${p.dtSpectralCrit.toFixed(4)} | ${p.gershgorinParam.toFixed(3)} | ${p.spectralParam.toFixed(3)} | ${flags} | ${fmtNum(p.finalEnergyRatio, 4)} | ${fmtNum(p.maxEnergyRatio, 3)} |`,
    );
  }
  lines.push("");

  // Experiment 3
  const e3 = receipt.experiment3PersistenceIdentifiability;
  lines.push("## 3. 空間記憶 `R(t)` の H1/H2/H3 識別性・Monte Carlo 検出力分析");
  lines.push("");
  lines.push(`- **公理 ID**: \`${e3.axiomId}\` (\`${e3.parameterStatus}\`)`);
  lines.push(`- **暫定モデル式**: \`${e3.formula}\``);
  lines.push(
    `- **暫定定数（未較正仮定）**: \`λ_home=${e3.constants.livedHomeLambdaPerDay}/d\`, \`λ_transient=${e3.constants.transientSpaceLambdaPerDay}/d\`, \`w_revisit=${e3.constants.revisitBoostWeight}\`, \`H2閾値 Δλ>=${e3.constants.minDeltaLambdaPerDay}/d\`, \`trials=${e3.trialsPerCell}/cell\``,
  );
  lines.push("");
  lines.push("### 3.1 再訪問加算フロアと `clamp01` 飽和検証（`computePlaceSpiritPersistence` 一致確認）");
  lines.push("");
  lines.push("| revisitCount | w·ln(1+r) | Home d=0 | Home d=180 | Home d=577 | Transient d=15 | Transient d=180 | d=0飽和 | 本番一致 |");
  lines.push("|---:|---:|---:|---:|---:|---:|---:|:---:|:---:|");
  for (const r of e3.revisitFloorCheck) {
    lines.push(
      `| ${r.revisitCount} | ${r.additiveFloor.toFixed(4)} | ${r.homeAtDay0.toFixed(4)} | ${r.homeAtDay180.toFixed(4)} | ${r.homeAtDay577.toFixed(4)} | ${r.transientAtDay15.toFixed(4)} | ${r.transientAtDay180.toFixed(4)} | ${r.saturatedAtDay0 ? "YES" : "NO"} | ${r.engineParityVerified ? "OK" : "NG"} |`,
    );
  }
  lines.push("");
  lines.push("### 3.2 H2 減衰差 `Δλ = λ_control - λ_home` 推定精度・検出力・偽陽性率（各セル 300試行）");
  lines.push("");
  lines.push(
    "| schedule | n/条件 | σ | revisit条件 | H2 bias | H2 MAE | H2 RMSE | H2 95%CI被覆 | H2平均CI幅 | H2検出力(≥0.005) | H0 bias | H0 95%CI被覆 | H0偽支持率(≥0.005) |",
  );
  lines.push(
    "|:---|---:|---:|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
  );
  for (const c of e3.cells) {
    lines.push(
      `| \`${c.scheduleId}\` | ${c.observationsPerCondition} | ${c.noiseSigma.toFixed(2)} | \`${c.revisitMode}\` | ${c.deltaLambdaBiasH2.toFixed(4)} | ${c.deltaLambdaMaeH2.toFixed(4)} | ${c.deltaLambdaRmseH2.toFixed(4)} | ${c.ci95CoverageH2.toFixed(3)} | ${c.meanCiWidthH2.toFixed(4)} | ${c.powerSupportDeltaGe0005.toFixed(3)} | ${c.nullDeltaLambdaBias.toFixed(4)} | ${c.nullCi95Coverage.toFixed(3)} | ${c.falseSupportRateNull.toFixed(3)} |`,
    );
  }
  lines.push("");
  lines.push("### 3.3 H1 ペアブロックパイロット検出力参考（`SD_pair = 0.14`, 閾値 `0.15`）");
  lines.push("");
  lines.push("| B(ペア) | 区間 | 真のD | 平均推定値 | 平均半幅 | 支持率 | 閾値棄却率 | 保留率 |");
  lines.push("|---:|:---|---:|---:|---:|---:|---:|---:|");
  for (const h of e3.h1PilotPower) {
    lines.push(
      `| ${h.pairsB} | ${h.intervalLevel} | ${h.trueContrastD.toFixed(2)} | ${h.meanEstimate.toFixed(4)} | ${h.meanHalfWidth.toFixed(4)} | ${h.supportRate.toFixed(3)} | ${h.refuteThresholdRate.toFixed(3)} | ${h.inconclusiveRate.toFixed(3)} |`,
    );
  }
  lines.push("");
  lines.push(`- **H3 分離注記**: ${e3.h3SeparationNote}`);
  lines.push("");

  lines.push("## 4. 制約・限界・今後の課題");
  lines.push("");
  lines.push(
    "1. **完全合成データ (`synthetic-benchmark`)**: 人間対象の縦断実測データ・N-of-1 パイロットは未実施であり、`λ_home`, `λ_transient`, `revisitBoostWeight`, 閾値 `0.15` / `0.005/day` はすべて未較正の暫定モデル仮定 (`provisional-model-assumption-uncalibrated`) である。",
  );
  lines.push(
    "2. **物理境界 (G3/G10)**: RBF 感情カーネル、テンセグリティばね、トーラス幾何正則化、3層波方程式の振幅・エネルギー比は情報幾何・数値計算上の抽象モデルであり、熱力学エネルギー・物理的な場・超常現象を証明しない。",
  );
  lines.push(
    "3. **波伝播のミニ格子スケーリング**: 固有値分解 (`symmetricEigenvalues`: Householder 三重対角化 + 陰的 QL) を厳密に行うため `6×5×3 = 90` ノードで計測した。元仕様 `133×99` の Gershgorin 指標 (`2·dmax·dt²`) は表に併記したが、固有値分布の厳密値と到達時間コンターは別途疎行列反復法 (Lanczos) での確認が必要。",
  );
  lines.push(
    "4. **H2 観測リンクモデルの簡略化**: `logged-known-weight` は `revisitBoostWeight = 0.08` を既知とする上限ケースである。実測では `revisitBoostWeight` の同時推定が必要になり、さらに `clamp01` による上側飽和と `revisitCount` の自己報告誤差が信頼区間を広げる。また漸近 Gauss-Newton 分散は小標本 (`pilot-6`)・境界張り付き (`λ̂ = 0` または `0.25`) で過少・過大被覆し得る。",
  );
  lines.push(
    "5. **H1 パイロットの制約**: `B = 3` ペアの単純ランダム化最小片側 p 値は `1/8 = 0.125` であり、探索的パイロットに留まる。`λPerDay` を 6 セッションから推定しないという `ontology/axioms.mts` の制限は定量結果からも裏付けられた。",
  );
  lines.push(
    "6. **テンセグリティ計測時間 `ms` の注記**: 本番エンジン一致済みの共通 RBF / ラプラシアン固有値分解 (`jacobiSymmetricEigen`) を `(seed, sigmaUi)` ごとに事前計算した後の緩和・指標算出時間（ホスト負荷を含む壁時計時間）である。",
  );
  lines.push("");

  return lines.join("\n");
}

export function runFieldForceBenchmark(options?: {
  repoRoot?: string;
  outDir?: string;
  command?: string;
  seeds?: number;
  mcTrials?: number;
}): {
  receipt: FieldForceBenchmarkReceipt;
  receiptPath?: string;
  reportPath?: string;
  receiptSha256?: string;
  reportSha256?: string;
} {
  const repoRoot = options?.repoRoot ?? resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const command =
    options?.command ?? "node scripts/field-force-benchmark.mts --out-dir docs/evidence/field-force-rd-20270102";

  const e1 = runTensegrityAblation({ seeds: options?.seeds ?? 20 });
  const e2 = runMultiplexWaveAblation();
  const e3 = runPersistenceIdentifiabilityAnalysis(options?.mcTrials ?? 300);

  const sourceFiles = [
    "ontology/axioms.mts",
    "src/lib/spirit-physics-engine.ts",
    "src/lib/wellbecoming-core.ts",
    "scripts/field-force-benchmark.mts",
  ];
  const sourceDigestsSha256: Record<string, string> = {};
  for (const rel of sourceFiles) {
    sourceDigestsSha256[rel] = sha256Hex(readFileSync(join(repoRoot, rel)));
  }

  // Strip wall-clock runtimeMs for deterministic digest stability across runs
  const deterministicPayload = {
    experiment1Tensegrity: {
      ...e1,
      cells: e1.cells.map(({ runtimeMsMean: _rt, ...rest }) => rest),
    },
    experiment2MultiplexWave: e2,
    experiment3PersistenceIdentifiability: e3,
  };
  const deterministicContentDigestSha256 = sha256Hex(JSON.stringify(deterministicPayload));

  const receipt: FieldForceBenchmarkReceipt = {
    schemaVersion: "field-force-rd-receipt-v1",
    linearRefs: ["JUN-1898", "JUN-672"],
    botItem: 1840,
    repository: "network-awai/app-spirit",
    targetBranch: "release/spirit-source",
    generatedAt: new Date().toISOString(),
    command,
    nodeVersion: process.version,
    epistemicBoundary: {
      classification: "synthetic-benchmark-and-provisional-model-audit",
      parameterStatus: "provisional-model-assumption-uncalibrated",
      physicalClaimDisclaimer:
        "All kernel distances, spring stress values, manifold regularizers (shell/radial/torus), wave amplitudes, and retention scores are abstract synthetic computational constructs — NOT physical energy, thermodynamic heat, electromagnetic fields, or supernatural forces.",
      privacyStatus: "zero-pii-zero-secrets-synthetic-only",
      gatesChecked: ["G2", "G3", "G8", "G10", "ADR-0093", "ADR-2611071400"],
    },
    sourceDigestsSha256,
    deterministicContentDigestSha256,
    experiment1Tensegrity: e1,
    experiment2MultiplexWave: e2,
    experiment3PersistenceIdentifiability: e3,
  };

  if (!options?.outDir) {
    return { receipt };
  }

  const outDirAbs = resolve(repoRoot, options.outDir);
  mkdirSync(outDirAbs, { recursive: true });
  const receiptPath = join(outDirAbs, "receipt.json");
  const reportPath = join(outDirAbs, "report.md");

  const receiptJson = JSON.stringify(receipt, null, 2) + "\n";
  const receiptSha256 = sha256Hex(receiptJson);
  const reportMd = renderJapaneseMarkdownReport(receipt, receiptSha256) + "\n";
  const reportSha256 = sha256Hex(reportMd);

  writeFileSync(receiptPath, receiptJson, "utf8");
  writeFileSync(reportPath, reportMd, "utf8");

  return { receipt, receiptPath, reportPath, receiptSha256, reportSha256 };
}

function parseOutDirArg(argv: readonly string[]): string {
  const idx = argv.indexOf("--out-dir");
  if (idx >= 0 && argv[idx + 1]) return argv[idx + 1];
  return "docs/evidence/field-force-rd-20270102";
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const outDir = parseOutDirArg(process.argv.slice(2));
  const res = runFieldForceBenchmark({
    outDir,
    command: `node scripts/field-force-benchmark.mts --out-dir ${outDir}`,
  });
  console.log(
    JSON.stringify(
      {
        status: "ok",
        receiptPath: res.receiptPath,
        reportPath: res.reportPath,
        receiptSha256: res.receiptSha256,
        reportSha256: res.reportSha256,
        deterministicContentDigestSha256: res.receipt.deterministicContentDigestSha256,
        tensegrityCells: res.receipt.experiment1Tensegrity.cells.length,
        tensegrityParityVerified: res.receipt.experiment1Tensegrity.productionParityVerified,
        waveCells: res.receipt.experiment2MultiplexWave.cells.length,
        waveZeroDampingMaxDrift: res.receipt.experiment2MultiplexWave.zeroDampingMaxSymplecticDrift,
        persistenceCells: res.receipt.experiment3PersistenceIdentifiability.cells.length,
      },
      null,
      2,
    ),
  );
}
