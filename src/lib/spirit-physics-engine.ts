/**
 * Spirit in Physics computational core:
 * - 10D Emotion Kernel (RBF affinity matrix W)
 * - Normalized Graph Laplacian spectral embedding (L_sym)
 * - Bounded Unilateral Tensegrity relaxation (tension + compression springs + shell + PBD)
 * - Surprisal energy & self-referenced distance (delta-vs-self)
 * - Home/Place memory persistence & decay model ("家には思い出がつく、spirit が残りやすい")
 */

export type EmotionKey =
  | "joy"
  | "sadness"
  | "anger"
  | "fear"
  | "surprise"
  | "disgust"
  | "calm"
  | "focus"
  | "excitement"
  | "confusion";

export const EMOTION_KEYS: readonly EmotionKey[] = [
  "joy",
  "sadness",
  "anger",
  "fear",
  "surprise",
  "disgust",
  "calm",
  "focus",
  "excitement",
  "confusion",
] as const;

export interface SpiritNodeInput {
  nodeId: string;
  label: string;
  nodeKind: "emotion-anchor" | "word-association" | "memory-anchor" | "place-anchor" | string;
  placeId: string;
  emotionVector: Record<string, number>;
  reactionTimeMs?: number;
  fixedAnchor?: boolean;
}

export interface SpiritEdge {
  sourceId: string;
  targetId: string;
  weight: number;
  mode: "tension" | "compression";
  restLength: number;
  stiffness: number;
}

export interface ComputedSpiritNode {
  nodeId: string;
  label: string;
  nodeKind: string;
  placeId: string;
  emotionVector: Record<EmotionKey, number>;
  surprisalEnergy: number;
  eigenE2: number;
  eigenE3: number;
  eigenE4: number;
  posX: number;
  posY: number;
  posZ: number;
  fixedAnchor: boolean;
}

export interface SpiritManifoldResult {
  nodes: ComputedSpiritNode[];
  edges: SpiritEdge[];
  eigenvalues: number[];
  sigmaUi: number;
  sigmaEff: number;
  spectralGap: number;
  participationRatio: number;
  tensegrityStress: number;
  coherenceIndex: number;
  selfDeltaDistance: number;
}

export interface ManifoldOptions {
  sigmaUi?: number;
  shellRadius?: number;
  iterations?: number;
  previousNodes?: readonly Pick<ComputedSpiritNode, "nodeId" | "posX" | "posY" | "posZ" | "emotionVector">[];
}

export function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export function normalizeEmotionVector(
  input: Record<string, number> | undefined,
): Record<EmotionKey, number> {
  const raw: Record<EmotionKey, number> = {
    joy: 0,
    sadness: 0,
    anger: 0,
    fear: 0,
    surprise: 0,
    disgust: 0,
    calm: 0,
    focus: 0,
    excitement: 0,
    confusion: 0,
  };
  let normSq = 0;
  for (const key of EMOTION_KEYS) {
    const val = Math.max(0, Number(input?.[key] ?? 0));
    raw[key] = Number.isFinite(val) ? val : 0;
    normSq += raw[key] * raw[key];
  }
  const norm = Math.sqrt(normSq);
  if (norm < 1e-9) {
    raw.calm = 1;
    return raw;
  }
  for (const key of EMOTION_KEYS) {
    raw[key] = Number((raw[key] / norm).toFixed(6));
  }
  return raw;
}

export function emotionVectorArray(vec: Record<EmotionKey, number>): number[] {
  return EMOTION_KEYS.map((k) => vec[k] ?? 0);
}

function l2Distance(a: readonly number[], b: readonly number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

function medianValue(xs: readonly number[]): number {
  if (xs.length === 0) return 1;
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.trunc(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return 0.5 * (sorted[mid - 1] + sorted[mid]);
}

export function computeRbfAffinity(
  vectors: readonly Record<EmotionKey, number>[],
  sigmaUi = 1.0,
): { weights: number[][]; sigmaEff: number; distances: number[][] } {
  const n = vectors.length;
  const arrays = vectors.map(emotionVectorArray);
  const distances: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  const pairwise: number[] = [];

  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const d = l2Distance(arrays[i], arrays[j]);
      distances[i][j] = d;
      distances[j][i] = d;
      if (d > 1e-9) pairwise.push(d);
    }
  }

  const medianDist = pairwise.length > 0 ? medianValue(pairwise) : 1.0;
  const sigmaEff = Math.max(1e-4, medianDist * Math.max(0.15, sigmaUi));
  const denom = sigmaEff * sigmaEff;

  const weights: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const w = Math.exp(-(distances[i][j] * distances[i][j]) / denom);
      weights[i][j] = w;
      weights[j][i] = w;
    }
  }

  return { weights, sigmaEff, distances };
}

/**
 * Deterministic Jacobi symmetric eigensolver returning eigenvalues ascending and column eigenvectors.
 */
export function jacobiSymmetricEigen(
  matrix: readonly (readonly number[])[],
  maxIter = 180,
): { eigenvalues: number[]; eigenvectors: number[][] } {
  const n = matrix.length;
  if (n === 0) return { eigenvalues: [], eigenvectors: [] };
  const A = matrix.map((row) => [...row]);
  const V: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)),
  );

  for (let iter = 0; iter < maxIter * Math.max(1, n); iter += 1) {
    let p = 0;
    let q = 1;
    let maxOff = 0;
    for (let i = 0; i < n; i += 1) {
      for (let j = i + 1; j < n; j += 1) {
        const val = Math.abs(A[i][j]);
        if (val > maxOff) {
          maxOff = val;
          p = i;
          q = j;
        }
      }
    }
    if (maxOff < 1e-10) break;

    const app = A[p][p];
    const aqq = A[q][q];
    const apq = A[p][q];
    const tau = (aqq - app) / (2 * apq);
    const t =
      tau >= 0
        ? 1 / (tau + Math.sqrt(1 + tau * tau))
        : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    A[p][p] = app - t * apq;
    A[q][q] = aqq + t * apq;
    A[p][q] = 0;
    A[q][p] = 0;

    for (let r = 0; r < n; r += 1) {
      if (r === p || r === q) continue;
      const arp = A[r][p];
      const arq = A[r][q];
      A[r][p] = c * arp - s * arq;
      A[p][r] = A[r][p];
      A[r][q] = s * arp + c * arq;
      A[q][r] = A[r][q];
    }

    for (let r = 0; r < n; r += 1) {
      const vrp = V[r][p];
      const vrq = V[r][q];
      V[r][p] = c * vrp - s * vrq;
      V[r][q] = s * vrp + c * vrq;
    }
  }

  const pairs = Array.from({ length: n }, (_, idx) => ({
    val: Math.abs(A[idx][idx]) < 1e-10 ? 0 : A[idx][idx],
    vec: V.map((row) => row[idx]),
  })).sort((a, b) => a.val - b.val);

  return {
    eigenvalues: pairs.map((p) => Number(p.val.toFixed(6))),
    eigenvectors: pairs.map((p) => p.vec),
  };
}

function computeNodeSurprisal(
  vec: Record<EmotionKey, number>,
  reactionTimeMs?: number,
): number {
  const vals = emotionVectorArray(vec);
  const sum = vals.reduce((acc, v) => acc + v, 0) || 1;
  let entropy = 0;
  for (const v of vals) {
    const p = v / sum;
    if (p > 1e-9) {
      entropy -= p * Math.log(p);
    }
  }
  const normalizedEntropy = entropy / Math.log(EMOTION_KEYS.length);
  const rtTerm = reactionTimeMs && reactionTimeMs > 0 ? clamp01(reactionTimeMs / 4000) * 0.35 : 0;
  return Number((0.65 * normalizedEntropy + rtTerm).toFixed(4));
}

export function computeSpiritManifold(
  inputs: readonly SpiritNodeInput[],
  options?: ManifoldOptions,
): SpiritManifoldResult {
  const sigmaUi = options?.sigmaUi ?? 1.0;
  const shellRadius = options?.shellRadius ?? 2.4;
  const iterations = options?.iterations ?? 24;
  const n = inputs.length;

  if (n === 0) {
    return {
      nodes: [],
      edges: [],
      eigenvalues: [],
      sigmaUi,
      sigmaEff: 1,
      spectralGap: 0,
      participationRatio: 0,
      tensegrityStress: 0,
      coherenceIndex: 0,
      selfDeltaDistance: 0,
    };
  }

  const normalizedVecs = inputs.map((item) => normalizeEmotionVector(item.emotionVector));
  const { weights, sigmaEff } = computeRbfAffinity(normalizedVecs, sigmaUi);

  // Normalized Graph Laplacian L_sym = I - D^{-1/2} W D^{-1/2}
  const degrees = weights.map((row) => row.reduce((a, b) => a + b, 0));
  const invSqrtDeg = degrees.map((d) => (d > 1e-9 ? 1 / Math.sqrt(d) : 0));
  const laplacian: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (__, j) => {
      if (i === j) return degrees[i] > 1e-9 ? 1 : 0;
      return -weights[i][j] * invSqrtDeg[i] * invSqrtDeg[j];
    }),
  );

  const { eigenvalues, eigenvectors } = jacobiSymmetricEigen(laplacian);
  const scale = shellRadius * 0.8;

  // Spectral embedding from non-trivial eigenvectors e2, e3, e4
  const getEig = (modeIdx: number, nodeIdx: number): number => {
    const vec = eigenvectors[modeIdx];
    if (!vec) return 0;
    return vec[nodeIdx] ?? 0;
  };

  const pos: Array<[number, number, number]> = inputs.map((item, idx) => {
    const e2 = getEig(1, idx);
    const e3 = getEig(2, idx);
    const e4 = getEig(3, idx);
    const rawVec = [e2, e3, e4];
    const r = Math.hypot(rawVec[0], rawVec[1], rawVec[2]);
    if (item.fixedAnchor) {
      if (r > 1e-6) {
        return [
          (rawVec[0] / r) * shellRadius,
          (rawVec[1] / r) * shellRadius,
          (rawVec[2] / r) * shellRadius,
        ];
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
  });

  const anchorTarget = pos.map((p) => [...p] as [number, number, number]);

  // Build unilateral springs (tension for strong bindings, compression for weak/crowding)
  const edges: SpiritEdge[] = [];
  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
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

  const indexById = new Map(inputs.map((item, idx) => [item.nodeId, idx]));

  // Unilateral tensegrity + PBD projection
  for (let step = 0; step < iterations; step += 1) {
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
      if (edge.mode === "tension" && dist > edge.restLength) {
        mag = edge.stiffness * (dist - edge.restLength);
      } else if (edge.mode === "compression" && dist < edge.restLength) {
        mag = edge.stiffness * (dist - edge.restLength);
      }
      if (mag !== 0) {
        forces[i][0] += mag * ux;
        forces[i][1] += mag * uy;
        forces[i][2] += mag * uz;
        forces[j][0] -= mag * ux;
        forces[j][1] -= mag * uy;
        forces[j][2] -= mag * uz;
      }
    }

    for (let i = 0; i < n; i += 1) {
      if (inputs[i].fixedAnchor) {
        pos[i] = [...anchorTarget[i]];
        continue;
      }
      const r = Math.max(1e-4, Math.hypot(pos[i][0], pos[i][1], pos[i][2]));
      const shellPull = 0.08 * (shellRadius * 0.72 - r);
      forces[i][0] += (pos[i][0] / r) * shellPull;
      forces[i][1] += (pos[i][1] / r) * shellPull;
      forces[i][2] += (pos[i][2] / r) * shellPull;

      pos[i][0] += 0.18 * forces[i][0];
      pos[i][1] += 0.18 * forces[i][1];
      pos[i][2] += 0.18 * forces[i][2];
    }
  }

  let stressAccum = 0;
  for (const edge of edges) {
    const i = indexById.get(edge.sourceId);
    const j = indexById.get(edge.targetId);
    if (i === undefined || j === undefined) continue;
    const dist = Math.hypot(
      pos[j][0] - pos[i][0],
      pos[j][1] - pos[i][1],
      pos[j][2] - pos[i][2],
    );
    if (edge.mode === "tension" && dist > edge.restLength) {
      stressAccum += (dist - edge.restLength) ** 2;
    } else if (edge.mode === "compression" && dist < edge.restLength) {
      stressAccum += (edge.restLength - dist) ** 2;
    }
  }
  const tensegrityStress =
    edges.length > 0 ? Number(Math.sqrt(stressAccum / edges.length).toFixed(4)) : 0;

  const spectralGap =
    eigenvalues.length >= 2 ? Number(Math.max(0, eigenvalues[1] - eigenvalues[0]).toFixed(4)) : 0;
  const nonzero = eigenvalues.filter((v) => v > 1e-6);
  const sumEig = nonzero.reduce((a, b) => a + b, 0);
  const sumEigSq = nonzero.reduce((a, b) => a + b * b, 0);
  const participationRatio =
    sumEigSq > 1e-9 ? Number(((sumEig * sumEig) / sumEigSq).toFixed(3)) : 0;

  const nodes: ComputedSpiritNode[] = inputs.map((item, idx) => ({
    nodeId: item.nodeId,
    label: item.label,
    nodeKind: item.nodeKind,
    placeId: item.placeId,
    emotionVector: normalizedVecs[idx],
    surprisalEnergy: computeNodeSurprisal(normalizedVecs[idx], item.reactionTimeMs),
    eigenE2: Number(getEig(1, idx).toFixed(4)),
    eigenE3: Number(getEig(2, idx).toFixed(4)),
    eigenE4: Number(getEig(3, idx).toFixed(4)),
    posX: Number(pos[idx][0].toFixed(4)),
    posY: Number(pos[idx][1].toFixed(4)),
    posZ: Number(pos[idx][2].toFixed(4)),
    fixedAnchor: Boolean(item.fixedAnchor),
  }));

  const coherenceIndex = Number(
    clamp01(0.55 * clamp01(spectralGap) + 0.45 * (1 / (1 + tensegrityStress))).toFixed(4),
  );

  let selfDeltaDistance = 0;
  if (options?.previousNodes && options.previousNodes.length > 0) {
    const prevById = new Map(options.previousNodes.map((p) => [p.nodeId, p]));
    let sumDist = 0;
    let matched = 0;
    for (const cur of nodes) {
      const prev = prevById.get(cur.nodeId);
      if (!prev) continue;
      const spatialD = Math.hypot(
        cur.posX - prev.posX,
        cur.posY - prev.posY,
        cur.posZ - prev.posZ,
      );
      const vecD = l2Distance(
        emotionVectorArray(cur.emotionVector),
        emotionVectorArray(prev.emotionVector),
      );
      sumDist += 0.5 * spatialD + 0.5 * vecD;
      matched += 1;
    }
    if (matched > 0) {
      selfDeltaDistance = Number((sumDist / matched).toFixed(4));
    }
  }

  return {
    nodes,
    edges,
    eigenvalues,
    sigmaUi,
    sigmaEff: Number(sigmaEff.toFixed(4)),
    spectralGap,
    participationRatio,
    tensegrityStress,
    coherenceIndex,
    selfDeltaDistance,
  };
}

export interface PlaceImprintPersistenceInput {
  retentionStrength: number;
  decayFactorLambda: number;
  revisitCount: number;
  lastRevisitedDay: number;
  emotionalChargePermille: number;
}

export interface PlaceSpiritPersistenceSummary {
  memoryDensityIndex: number;
  spiritPersistenceScore: number;
  meanEffectiveRetention: number;
  suggestedResonanceCoupling: number;
}

/**
 * Quantifies "家には思い出がつく、spirit が残りやすい":
 * Repeated lived experience and low spatial turnover decay constants maintain persistent
 * relational/informational imprint coupling in domestic spaces.
 */
export function computePlaceSpiritPersistence(
  occupancyYears: number,
  imprints: readonly PlaceImprintPersistenceInput[],
  currentDay: number,
  revisitWeight = 0.08,
): PlaceSpiritPersistenceSummary {
  if (imprints.length === 0) {
    const baseDensity = clamp01(Math.log1p(Math.max(0, occupancyYears)) / 4);
    return {
      memoryDensityIndex: Number(baseDensity.toFixed(4)),
      spiritPersistenceScore: Number((baseDensity * 0.4).toFixed(4)),
      meanEffectiveRetention: 0,
      suggestedResonanceCoupling: Number((baseDensity * 0.35).toFixed(4)),
    };
  }

  const effectiveRetentions = imprints.map((imp) => {
    const dt = Math.max(0, currentDay - imp.lastRevisitedDay);
    const decayed = imp.retentionStrength * Math.exp(-Math.max(0, imp.decayFactorLambda) * dt);
    const revisitTerm = revisitWeight * Math.log1p(Math.max(0, imp.revisitCount));
    return clamp01(decayed + revisitTerm);
  });

  const meanEffectiveRetention =
    effectiveRetentions.reduce((a, b) => a + b, 0) / effectiveRetentions.length;
  const meanCharge =
    imprints.reduce((a, imp) => a + clamp01(imp.emotionalChargePermille / 1000), 0) /
    imprints.length;

  const occupancyTerm = clamp01(Math.log1p(Math.max(0, occupancyYears)) / 3.5);
  const countTerm = clamp01(imprints.length / 8);
  const memoryDensityIndex = clamp01(0.45 * occupancyTerm + 0.35 * countTerm + 0.2 * meanCharge);
  const spiritPersistenceScore = clamp01(
    0.58 * meanEffectiveRetention + 0.42 * memoryDensityIndex,
  );
  const suggestedResonanceCoupling = clamp01(
    0.65 * spiritPersistenceScore + 0.35 * meanCharge,
  );

  return {
    memoryDensityIndex: Number(memoryDensityIndex.toFixed(4)),
    spiritPersistenceScore: Number(spiritPersistenceScore.toFixed(4)),
    meanEffectiveRetention: Number(meanEffectiveRetention.toFixed(4)),
    suggestedResonanceCoupling: Number(suggestedResonanceCoupling.toFixed(4)),
  };
}
