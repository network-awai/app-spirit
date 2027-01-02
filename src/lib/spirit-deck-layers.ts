/**
 * Pure TypeScript deck.gl layer spec builders & instance factory for Awai Spirit
 * (JUN-1904 / parent JUN-1898).
 *
 * Palette: Ink & Washi academic monograph (AWAI-4700).
 *   - paper     #faf8f4 (light washi background)
 *   - sumi      #1c1b18 (primary ink)
 *   - vermilion #c2410c (tension / warning / unstable / unlogged fail-closed)
 *   - slate     #334155 (neutral compression / structure)
 *   - jade      #15803d (stable / verified / grounded anchor)
 *
 * Epistemic / Privacy / Physics Boundaries (G2 / G3 / G8 / G10 / ADR-0093):
 * - G2: Zero external network requests, zero basemap tiles, zero CDN fetches.
 * - G3: Non-diagnostic exploratory structural visualization only.
 * - G8: Zero population ranking, cohort comparison, or percentiles (delta-vs-self only).
 * - G10: Explicitly labeled `synthetic-preview` / `provisional-model-assumption-uncalibrated`;
 *   kernel distances, spring stress, regularizer geometry, and wave amplitudes are NOT
 *   physical energy, thermodynamic heat, or electromagnetic fields.
 */
import {
  ArcLayer,
  LineLayer,
  PathLayer,
  PolygonLayer,
  ScatterplotLayer,
  TextLayer,
} from "@deck.gl/layers";
import type { Layer } from "@deck.gl/core";
import {
  DYNAMICS_EPISTEMIC_LABEL,
  DYNAMICS_NON_PHYSICAL_NOTICE_JA,
  JUN_1905_EVIDENCE_REF,
  THEORETICAL_FOLD_H_C,
  THEORETICAL_FOLD_U_C,
  computeAgencyFieldPhaseMap,
  computeDelayedFeedbackMap,
  computeHysteresisAndTipping,
  computeInterventionLeverage,
  computeMultiscaleRecovery,
  doubleWellPotential,
  evaluateDelayedFeedbackCell,
  type AgencyFieldPhaseMapResult,
  type DelayedFeedbackCell,
  type DelayedFeedbackMapResult,
  type DominanceRegime,
  type HysteresisAndTippingResult,
  type InterventionLeverageResult,
  type MultiscaleRecoveryResult,
} from "./power-of-dynamics";
import {
  computeSpiritManifold,
  normalizeEmotionVector,
  type EmotionKey,
  type SpiritEdge,
  type SpiritNodeInput,
} from "./spirit-physics-engine";
import {
  REVISIT_GUARD_EVIDENCE_REF,
  computeSafePlacePersistence,
  type RevisitLogStatus,
  type SafePlaceImprintInput,
} from "./revisit-tracking";

export type RgbaColor = [number, number, number, number];
export type Vec3 = [number, number, number];

export const INK_WASHI_PALETTE = {
  paper: "#faf8f4",
  paperRgb: [250, 248, 244] as const,
  surface: "#f2eee6",
  surfaceRgb: [242, 238, 230] as const,
  sumi: "#1c1b18",
  sumiRgb: [28, 27, 24] as const,
  sumiMuted: "#57534e",
  sumiMutedRgb: [87, 83, 78] as const,
  vermilion: "#c2410c",
  vermilionRgb: [194, 65, 12] as const,
  slate: "#334155",
  slateRgb: [51, 65, 85] as const,
  jade: "#15803d",
  jadeRgb: [21, 128, 61] as const,
  indigo: "#3730a3",
  indigoRgb: [55, 48, 163] as const,
  border: "#d6cfc2",
  borderRgb: [214, 207, 194] as const,
} as const;

export const EPISTEMIC_SYNTHETIC_LABEL =
  "synthetic-preview / provisional-model-assumption-uncalibrated" as const;

export const WORLD_SCALE_PERSONAL = 62;
export const FIELD_PLANE_Z = [100, 0, -100] as const;

export type SigmaUiOption = 0.5 | 1.0 | 1.5 | 2.5;
export const SIGMA_UI_OPTIONS: readonly SigmaUiOption[] = [0.5, 1.0, 1.5, 2.5] as const;

export type GlobalFieldMode = "none" | "shell" | "shell+radial" | "shell+radial+torus";
export const GLOBAL_FIELD_OPTIONS: readonly GlobalFieldMode[] = [
  "none",
  "shell",
  "shell+radial",
  "shell+radial+torus",
] as const;

export type WaveTopology = "hub-mediated" | "direct" | "triangle" | "disconnected";
export const WAVE_TOPOLOGY_OPTIONS: readonly WaveTopology[] = [
  "hub-mediated",
  "direct",
  "triangle",
  "disconnected",
] as const;

/**
 * Layer weights matching `com-junkawasaki/org-spirit-in-physics/research/ontology/waves.mts`
 * and `scripts/field-force-benchmark.mts` (Track 3a / JUN-1898).
 */
export const WAVE_LAYER_SPEC = [
  { id: "language", title: "言葉 (language)", weight: 1.05, z: FIELD_PLANE_Z[0] },
  { id: "body", title: "身体 (body)", weight: 0.84, z: FIELD_PLANE_Z[1] },
  { id: "context", title: "社会的文脈 (context)", weight: 0.96, z: FIELD_PLANE_Z[2] },
] as const;

export const WAVE_TOPOLOGY_EDGES: Readonly<Record<WaveTopology, readonly (readonly [number, number])[]>> = {
  "hub-mediated": [
    [0, 2],
    [1, 2],
  ],
  direct: [[0, 1]],
  triangle: [
    [0, 1],
    [1, 2],
    [0, 2],
  ],
  disconnected: [],
};

// ---------------------------------------------------------------------------
// Typed Serializable deck.gl Layer Descriptors
// ---------------------------------------------------------------------------

export interface ScatterDatum {
  id: string;
  position: Vec3;
  radius: number;
  fillColor: RgbaColor;
  lineColor: RgbaColor;
  label: string;
  kind: string;
  meta?: Record<string, string | number | boolean | null>;
}

export interface LineDatum {
  id: string;
  sourcePosition: Vec3;
  targetPosition: Vec3;
  color: RgbaColor;
  width: number;
  mode: "tension" | "compression" | "lattice";
  weight: number;
}

export interface ArcDatum {
  id: string;
  sourcePosition: Vec3;
  targetPosition: Vec3;
  sourceColor: RgbaColor;
  targetColor: RgbaColor;
  width: number;
  layerPair: string;
}

export interface PolygonDatum {
  id: string;
  polygon: Vec3[];
  fillColor: RgbaColor;
  lineColor: RgbaColor;
  label: string;
  layerId: string;
}

export interface TextDatum {
  id: string;
  position: Vec3;
  text: string;
  color: RgbaColor;
  size: number;
}

export interface PathDatum {
  id: string;
  path: Vec3[];
  color: RgbaColor;
  width: number;
  label: string;
  direction?: "forward" | "backward" | "contour";
}

export type SpiritDeckLayerDescriptor =
  | {
      type: "ScatterplotLayer";
      id: string;
      data: ScatterDatum[];
      pickable?: boolean;
      stroked?: boolean;
      lineWidthMinPixels?: number;
      radiusScale?: number;
      radiusMinPixels?: number;
      radiusMaxPixels?: number;
    }
  | {
      type: "LineLayer";
      id: string;
      data: LineDatum[];
      pickable?: boolean;
      widthUnits?: "pixels" | "meters";
      widthMinPixels?: number;
    }
  | {
      type: "ArcLayer";
      id: string;
      data: ArcDatum[];
      pickable?: boolean;
      widthUnits?: "pixels" | "meters";
      widthMinPixels?: number;
      greatCircle?: boolean;
    }
  | {
      type: "PolygonLayer";
      id: string;
      data: PolygonDatum[];
      pickable?: boolean;
      stroked?: boolean;
      filled?: boolean;
      lineWidthMinPixels?: number;
    }
  | {
      type: "TextLayer";
      id: string;
      data: TextDatum[];
      pickable?: boolean;
      characterSet?: string;
    }
  | {
      type: "PathLayer";
      id: string;
      data: PathDatum[];
      pickable?: boolean;
      widthUnits?: "pixels" | "meters";
      widthMinPixels?: number;
    };

// ---------------------------------------------------------------------------
// Personal Interior Spec (Emotion-Kernel Tensegrity × Self-Referenced 8D)
// ---------------------------------------------------------------------------

export interface PersonalInteriorParams {
  sigmaUi: SigmaUiOption;
  spectralInit: boolean;
  globalField: GlobalFieldMode;
  shellRadius?: number;
  iterations?: number;
}

export interface N1EnvelopeStatus {
  schemaVersion: "n1-envelope-v1";
  cipherSuite: "AES-256-GCM";
  plaintextBytes: 0;
  sealedOnDevice: true;
  attestationState: "sealed-cid" | "unsealed-seed";
}

export interface DimensionSelfDeltaItem {
  dimensionId: string;
  dimensionKey: string;
  displayName: string;
  adrAxisMapping: string;
  status: "ok" | "insufficient" | "unknown";
  deltaMilli: number | null;
  currentCount: number;
  baselineCount: number;
}

export interface PersonalInteriorSummary {
  nodeCount: number;
  anchorCount: number;
  wordNodeCount: number;
  edgeCount: number;
  tensionEdgeCount: number;
  compressionEdgeCount: number;
  tensionRatio: number;
  sigmaUi: number;
  sigmaEff: number;
  spectralGap: number;
  participationRatio: number;
  tensegrityStress: number;
  coherenceIndex: number;
  spectralInit: boolean;
  globalField: GlobalFieldMode;
  sigmaReferenceNote: string;
  epistemicLabel: typeof EPISTEMIC_SYNTHETIC_LABEL;
  nonDiagnosticNotice: string;
}

export interface SpiritDeckSceneSpec {
  mode: "personal" | "field" | "dynamics";
  layers: SpiritDeckLayerDescriptor[];
  bounds: { min: Vec3; max: Vec3; center: Vec3 };
  epistemicLabel: typeof EPISTEMIC_SYNTHETIC_LABEL | typeof DYNAMICS_EPISTEMIC_LABEL;
  externalNetworkCalls: 0;
  basemapTilesUsed: 0;
}

export interface PersonalInteriorDeckSpec extends SpiritDeckSceneSpec {
  mode: "personal";
  summary: PersonalInteriorSummary;
  n1EnvelopeStatus: N1EnvelopeStatus;
  dimensionsSummary: DimensionSelfDeltaItem[];
  edges: SpiritEdge[];
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function rowToSpiritNodeInput(row: Record<string, unknown>, idx: number): SpiritNodeInput {
  const emotionRaw =
    typeof row.emotionVector === "object" && row.emotionVector !== null
      ? (row.emotionVector as Record<string, number>)
      : safeJsonParse<Record<string, number>>(row.emotionVectorJson, { calm: 1 });
  const normalized: Record<EmotionKey, number> = normalizeEmotionVector(emotionRaw);
  return {
    nodeId: String(row.nodeId ?? `node:${idx}`),
    label: String(row.label ?? `Node ${idx}`),
    nodeKind: String(row.nodeKind ?? "word-association"),
    placeId: String(row.placeId ?? "place:unknown"),
    emotionVector: normalized,
    reactionTimeMs:
      typeof row.reactionTimeMs === "number" && Number.isFinite(row.reactionTimeMs)
        ? row.reactionTimeMs
        : undefined,
    fixedAnchor: Boolean(row.fixedAnchor),
  };
}

function sigmaNote(sigmaUi: number): string {
  if (Math.abs(sigmaUi - 1.0) < 1e-6) {
    return "σ=1.0 参照基準（Track 3a ベンチマーク: Spearman 10D↔3D ≈ 0.854 / tension 比 ≈ 0.66、合成モデル・未較正）";
  }
  if (sigmaUi < 1.0) {
    return `σ=${sigmaUi.toFixed(1)}（σ=1.0 参照より狭域: compression 優位・局所クラスタ強調、未較正）`;
  }
  return `σ=${sigmaUi.toFixed(1)}（σ=1.0 参照より広域: tension 飽和傾向・全結合化に注意、未較正）`;
}

/**
 * Deterministic geometric regularizer adjustment (pure geometry — NOT a physical field, G3/G10).
 * Keeps exact `computeSpiritManifold` coordinates untouched when `spectralInit=true` & `globalField="shell"`.
 */
function applyGeometricRegularizerView(
  positions: Vec3[],
  fixedFlags: boolean[],
  edges: readonly SpiritEdge[],
  indexById: Map<string, number>,
  params: PersonalInteriorParams,
  shellRadius: number,
): Vec3[] {
  const n = positions.length;
  if (n === 0) return [];
  if (params.spectralInit && params.globalField === "shell") {
    return positions;
  }

  const pos: Vec3[] = positions.map((p, idx) => {
    if (params.spectralInit || fixedFlags[idx]) {
      return [p[0], p[1], p[2]];
    }
    const angle = (2 * Math.PI * idx) / Math.max(1, n);
    return [
      Math.cos(angle) * shellRadius * 0.65,
      Math.sin(angle) * shellRadius * 0.65,
      Math.sin(angle * 2) * shellRadius * 0.25,
    ];
  });
  const anchorTarget: Vec3[] = positions.map((p) => [p[0], p[1], p[2]]);

  const steps = Math.max(1, Math.min(48, params.iterations ?? 24));
  for (let step = 0; step < steps; step += 1) {
    const forces: Vec3[] = Array.from({ length: n }, () => [0, 0, 0]);
    for (const edge of edges) {
      const i = indexById.get(edge.sourceId);
      const j = indexById.get(edge.targetId);
      if (i === undefined || j === undefined) continue;
      const dx = pos[j][0] - pos[i][0];
      const dy = pos[j][1] - pos[i][1];
      const dz = pos[j][2] - pos[i][2];
      const dist = Math.max(1e-4, Math.hypot(dx, dy, dz));
      let mag = 0;
      if (edge.mode === "tension" && dist > edge.restLength) {
        mag = edge.stiffness * (dist - edge.restLength);
      } else if (edge.mode === "compression" && dist < edge.restLength) {
        mag = edge.stiffness * (dist - edge.restLength);
      }
      if (mag !== 0) {
        const ux = dx / dist;
        const uy = dy / dist;
        const uz = dz / dist;
        forces[i][0] += mag * ux;
        forces[i][1] += mag * uy;
        forces[i][2] += mag * uz;
        forces[j][0] -= mag * ux;
        forces[j][1] -= mag * uy;
        forces[j][2] -= mag * uz;
      }
    }

    for (let i = 0; i < n; i += 1) {
      if (fixedFlags[i]) {
        pos[i] = [...anchorTarget[i]];
        continue;
      }
      const [x, y, z] = pos[i];
      const r = Math.max(1e-4, Math.hypot(x, y, z));

      if (params.globalField !== "none") {
        const shellPull = 0.08 * (shellRadius * 0.72 - r);
        forces[i][0] += (x / r) * shellPull;
        forces[i][1] += (y / r) * shellPull;
        forces[i][2] += (z / r) * shellPull;
      }

      if (params.globalField === "shell+radial" || params.globalField === "shell+radial+torus") {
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

      if (params.globalField === "shell+radial+torus") {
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

      pos[i][0] = Number((x + 0.18 * forces[i][0]).toFixed(4));
      pos[i][1] = Number((y + 0.18 * forces[i][1]).toFixed(4));
      pos[i][2] = Number((z + 0.18 * forces[i][2]).toFixed(4));
    }
  }

  return pos;
}

export function buildPersonalInteriorDeckSpec(input: {
  nodes: readonly Record<string, unknown>[];
  dimensions: readonly Record<string, unknown>[];
  assessments: readonly Record<string, unknown>[];
  params: PersonalInteriorParams;
}): PersonalInteriorDeckSpec {
  const { nodes, dimensions, assessments, params } = input;
  const shellRadius = params.shellRadius ?? 2.4;
  const iterations = params.iterations ?? 24;

  const nodeInputs = nodes.map((row, idx) => rowToSpiritNodeInput(row, idx));
  const manifold = computeSpiritManifold(nodeInputs, {
    sigmaUi: params.sigmaUi,
    shellRadius,
    iterations,
  });

  const indexById = new Map(manifold.nodes.map((n, idx) => [n.nodeId, idx]));
  const basePositions: Vec3[] = manifold.nodes.map((n) => [n.posX, n.posY, n.posZ]);
  const fixedFlags = manifold.nodes.map((n) => n.fixedAnchor);
  const finalPositions = applyGeometricRegularizerView(
    basePositions,
    fixedFlags,
    manifold.edges,
    indexById,
    params,
    shellRadius,
  );

  const scaledPosById = new Map<string, Vec3>();
  const anchorPoints: ScatterDatum[] = [];
  const wordPoints: ScatterDatum[] = [];
  const labels: TextDatum[] = [];

  manifold.nodes.forEach((node, idx) => {
    const rawPos = finalPositions[idx];
    const scaled: Vec3 = [
      Number((rawPos[0] * WORLD_SCALE_PERSONAL).toFixed(3)),
      Number((rawPos[1] * WORLD_SCALE_PERSONAL).toFixed(3)),
      Number((rawPos[2] * WORLD_SCALE_PERSONAL).toFixed(3)),
    ];
    scaledPosById.set(node.nodeId, scaled);

    const isAnchor =
      node.fixedAnchor || node.nodeKind === "place-anchor" || node.nodeKind === "memory-anchor";
    const datum: ScatterDatum = {
      id: node.nodeId,
      position: scaled,
      radius: isAnchor ? 10 + node.surprisalEnergy * 6 : 7 + node.surprisalEnergy * 8,
      fillColor: node.fixedAnchor
        ? [...INK_WASHI_PALETTE.indigoRgb, 235]
        : isAnchor
          ? [...INK_WASHI_PALETTE.jadeRgb, 235]
          : [...INK_WASHI_PALETTE.sumiRgb, 220],
      lineColor: [...INK_WASHI_PALETTE.paperRgb, 255],
      label: node.label,
      kind: node.nodeKind,
      meta: {
        fixedAnchor: node.fixedAnchor,
        surprisalEnergy: node.surprisalEnergy,
        posX: rawPos[0],
        posY: rawPos[1],
        posZ: rawPos[2],
      },
    };
    if (isAnchor) {
      anchorPoints.push(datum);
    } else {
      wordPoints.push(datum);
    }

    labels.push({
      id: `lbl:${node.nodeId}`,
      position: [scaled[0], scaled[1] + 13, scaled[2]],
      text: node.label,
      color: [...INK_WASHI_PALETTE.sumiRgb, 240],
      size: node.fixedAnchor ? 13 : 11,
    });
  });

  const edgeData: LineDatum[] = [];
  let tensionEdgeCount = 0;
  let compressionEdgeCount = 0;

  manifold.edges.forEach((edge, idx) => {
    const src = scaledPosById.get(edge.sourceId);
    const dst = scaledPosById.get(edge.targetId);
    if (!src || !dst) return;
    if (edge.mode === "tension") {
      tensionEdgeCount += 1;
    } else {
      compressionEdgeCount += 1;
    }
    edgeData.push({
      id: `edge:${edge.sourceId}:${edge.targetId}:${idx}`,
      sourcePosition: src,
      targetPosition: dst,
      color:
        edge.mode === "tension"
          ? [...INK_WASHI_PALETTE.vermilionRgb, Math.round(115 + edge.weight * 115)]
          : [...INK_WASHI_PALETTE.slateRgb, 110],
      width: edge.mode === "tension" ? Math.max(1.2, edge.weight * 3.2) : 1.1,
      mode: edge.mode,
      weight: edge.weight,
    });
  });

  const latestAssessment = assessments[0];
  const attestationCid = String(latestAssessment?.attestationCid ?? "");
  const isSealedCid = /^bafkrei[a-z2-7]{52}$/.test(attestationCid);

  const n1EnvelopeStatus: N1EnvelopeStatus = {
    schemaVersion: "n1-envelope-v1",
    cipherSuite: "AES-256-GCM",
    plaintextBytes: 0,
    sealedOnDevice: true,
    attestationState: isSealedCid ? "sealed-cid" : "unsealed-seed",
  };

  const rawDimResults = safeJsonParse<
    Record<string, { status?: string; deltaMilli?: number; currentCount?: number; baselineCount?: number }>
  >(latestAssessment?.dimensionResultsJson, {});

  const dimensionsSummary: DimensionSelfDeltaItem[] = dimensions.map((d) => {
    const key = String(d.dimensionKey ?? "");
    const res = rawDimResults[key];
    const status =
      res?.status === "ok"
        ? "ok"
        : res?.status === "insufficient"
          ? "insufficient"
          : "unknown";
    return {
      dimensionId: String(d.dimensionId ?? `dim:${key}`),
      dimensionKey: key,
      displayName: String(d.displayName ?? key),
      adrAxisMapping: String(d.adrAxisMapping ?? ""),
      status,
      deltaMilli:
        status === "ok" && typeof res?.deltaMilli === "number" && Number.isFinite(res.deltaMilli)
          ? res.deltaMilli
          : null,
      currentCount: Number(res?.currentCount ?? 0),
      baselineCount: Number(res?.baselineCount ?? 0),
    };
  });

  const totalEdges = tensionEdgeCount + compressionEdgeCount;
  const tensionRatio = totalEdges > 0 ? Number((tensionEdgeCount / totalEdges).toFixed(4)) : 0;

  // Optional geometric guide ring when globalField is active
  const guideLines: LineDatum[] = [];
  if (params.globalField !== "none") {
    const r = shellRadius * 0.72 * WORLD_SCALE_PERSONAL;
    const segs = 24;
    for (let i = 0; i < segs; i += 1) {
      const a0 = (2 * Math.PI * i) / segs;
      const a1 = (2 * Math.PI * (i + 1)) / segs;
      guideLines.push({
        id: `shell-guide:${i}`,
        sourcePosition: [Math.cos(a0) * r, Math.sin(a0) * r, 0],
        targetPosition: [Math.cos(a1) * r, Math.sin(a1) * r, 0],
        color: [...INK_WASHI_PALETTE.borderRgb, 160],
        width: 1,
        mode: "lattice",
        weight: 0.2,
      });
    }
  }

  const layers: SpiritDeckLayerDescriptor[] = [
    ...(guideLines.length > 0
      ? [
          {
            type: "LineLayer" as const,
            id: "personal-shell-guide",
            data: guideLines,
            pickable: false,
            widthUnits: "pixels" as const,
            widthMinPixels: 1,
          },
        ]
      : []),
    {
      type: "LineLayer",
      id: "personal-tensegrity-edges",
      data: edgeData,
      pickable: true,
      widthUnits: "pixels",
      widthMinPixels: 1,
    },
    {
      type: "ScatterplotLayer",
      id: "personal-anchors-scatter",
      data: anchorPoints,
      pickable: true,
      stroked: true,
      lineWidthMinPixels: 2,
      radiusScale: 1,
      radiusMinPixels: 6,
      radiusMaxPixels: 26,
    },
    {
      type: "ScatterplotLayer",
      id: "personal-nodes-scatter",
      data: wordPoints,
      pickable: true,
      stroked: true,
      lineWidthMinPixels: 1.5,
      radiusScale: 1,
      radiusMinPixels: 5,
      radiusMaxPixels: 22,
    },
    {
      type: "TextLayer",
      id: "personal-node-labels",
      data: labels,
      pickable: false,
    },
  ];

  const bound = shellRadius * WORLD_SCALE_PERSONAL * 1.15;

  return {
    mode: "personal",
    layers,
    bounds: { min: [-bound, -bound, -bound], max: [bound, bound, bound], center: [0, 0, 0] },
    epistemicLabel: EPISTEMIC_SYNTHETIC_LABEL,
    externalNetworkCalls: 0,
    basemapTilesUsed: 0,
    summary: {
      nodeCount: manifold.nodes.length,
      anchorCount: anchorPoints.length,
      wordNodeCount: wordPoints.length,
      edgeCount: manifold.edges.length,
      tensionEdgeCount,
      compressionEdgeCount,
      tensionRatio,
      sigmaUi: manifold.sigmaUi,
      sigmaEff: manifold.sigmaEff,
      spectralGap: manifold.spectralGap,
      participationRatio: manifold.participationRatio,
      tensegrityStress: manifold.tensegrityStress,
      coherenceIndex: manifold.coherenceIndex,
      spectralInit: params.spectralInit,
      globalField: params.globalField,
      sigmaReferenceNote: sigmaNote(params.sigmaUi),
      epistemicLabel: EPISTEMIC_SYNTHETIC_LABEL,
      nonDiagnosticNotice:
        "非診断・自己参照のみ (G3/G8): カーネル距離や幾何正則化項 (shell/radial/torus) は物理エネルギーや臨床指標ではありません。",
    },
    n1EnvelopeStatus,
    dimensionsSummary,
    edges: manifold.edges,
  };
}

// ---------------------------------------------------------------------------
// Field / Force Spec (3-Layer Multiplex Wave × Spatial Memory R(t))
// ---------------------------------------------------------------------------

export interface FieldForceParams {
  coupling: number;
  damping: number;
  dt: number;
  topology: WaveTopology;
  steps?: number;
  gridWidth?: number;
  gridHeight?: number;
}

export type WaveStabilityStatus = "stable" | "marginal" | "unstable-blowup";

export interface PlacePersistenceView {
  placeId: string;
  name: string;
  placeKind: string;
  occupancyYears: number;
  revisitLogStatus: RevisitLogStatus;
  persistenceStatus: "computed" | "unidentifiable-unlogged-revisit";
  retention: number | null;
  memoryDensityIndex: number | null;
  spiritPersistenceScore: number | null;
  warningJa: string | null;
  imprintCount: number;
}

export interface FieldForceSummary {
  topology: WaveTopology;
  coupling: number;
  damping: number;
  dt: number;
  steps: number;
  gridWidth: number;
  gridHeight: number;
  totalNodes: number;
  intraEdgeCount: number;
  crossLayerArcCount: number;
  maxDegree: number;
  lambdaMax: number;
  gershgorinParam: number;
  spectralParam: number;
  dtGershgorinCrit: number;
  dtSpectralCrit: number;
  gershgorinSafe: boolean;
  spectralStable: boolean;
  empiricalStable: boolean;
  stabilityStatus: WaveStabilityStatus;
  energyRatio: number;
  layerEnergyShares: [number, number, number];
  resonanceCount: number;
  unloggedPlaceCount: number;
  evidenceRef: typeof REVISIT_GUARD_EVIDENCE_REF;
  epistemicLabel: typeof EPISTEMIC_SYNTHETIC_LABEL;
  nonPhysicalNotice: string;
}

export interface FieldForceDeckSpec extends SpiritDeckSceneSpec {
  mode: "field";
  summary: FieldForceSummary;
  placesPersistence: PlacePersistenceView[];
  revisitLogStatus: RevisitLogStatus;
}

type WeightedEdge = readonly [number, number, number];

function buildMiniMultiplexGraph(
  width: number,
  height: number,
  topology: WaveTopology,
  coupling: number,
): {
  size: number;
  area: number;
  edges: WeightedEdge[];
  intraEdges: WeightedEdge[];
  interEdges: WeightedEdge[];
  maxDegree: number;
} {
  const area = width * height;
  const layerCount = WAVE_LAYER_SPEC.length;
  const size = layerCount * area;
  const intraEdges: WeightedEdge[] = [];
  const interEdges: WeightedEdge[] = [];

  for (let l = 0; l < layerCount; l += 1) {
    const w = WAVE_LAYER_SPEC[l].weight;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = l * area + y * width + x;
        if (x > 0) intraEdges.push([i - 1, i, w]);
        if (y > 0) intraEdges.push([i - width, i, w * 0.82]);
        if (y > 0 && x + 1 < width) intraEdges.push([i - width + 1, i, w * 0.45]);
      }
    }
  }

  const c = Math.max(0, Number.isFinite(coupling) ? coupling : 0);
  if (c > 0) {
    for (const [a, b] of WAVE_TOPOLOGY_EDGES[topology]) {
      for (let k = 0; k < area; k += 1) {
        interEdges.push([a * area + k, b * area + k, c]);
      }
    }
  }

  const edges = [...intraEdges, ...interEdges];
  const degrees = new Array<number>(size).fill(0);
  for (const [i, j, w] of edges) {
    degrees[i] += w;
    degrees[j] += w;
  }
  const maxDegree = degrees.length > 0 ? Math.max(...degrees) : 0;
  return { size, area, edges, intraEdges, interEdges, maxDegree };
}

/**
 * Deterministic power iteration for the largest eigenvalue λmax of a symmetric PSD graph Laplacian.
 */
function estimateLaplacianLambdaMax(size: number, edges: readonly WeightedEdge[]): number {
  if (size <= 1 || edges.length === 0) return 0;
  const v = new Float64Array(size);
  const wv = new Float64Array(size);
  let normSq = 0;
  for (let i = 0; i < size; i += 1) {
    const val = Math.sin((i + 1) * 1.73205) + 0.5 * Math.cos((i + 1) * 2.41421);
    v[i] = val;
    normSq += val * val;
  }
  let invNorm = 1 / Math.sqrt(normSq);
  for (let i = 0; i < size; i += 1) v[i] *= invNorm;

  let lambda = 0;
  for (let iter = 0; iter < 140; iter += 1) {
    wv.fill(0);
    for (let e = 0; e < edges.length; e += 1) {
      const [i, j, wt] = edges[e];
      const diff = v[i] - v[j];
      const f = wt * diff;
      wv[i] += f;
      wv[j] -= f;
    }
    let rayleigh = 0;
    let nextNormSq = 0;
    for (let i = 0; i < size; i += 1) {
      rayleigh += v[i] * wv[i];
      nextNormSq += wv[i] * wv[i];
    }
    lambda = rayleigh;
    if (nextNormSq < 1e-18) break;
    invNorm = 1 / Math.sqrt(nextNormSq);
    for (let i = 0; i < size; i += 1) v[i] = wv[i] * invNorm;
  }
  return Math.max(0, Number(lambda.toFixed(6)));
}

function computeLayerWaveEnergies(
  past: Float64Array,
  now: Float64Array,
  edges: readonly WeightedEdge[],
  area: number,
  dt: number,
): [number, number, number] {
  const energies: [number, number, number] = [0, 0, 0];
  const invDtSq = 1 / (dt * dt);
  for (let i = 0; i < now.length; i += 1) {
    const l = Math.trunc(i / area);
    const dv = now[i] - past[i];
    energies[l] += 0.5 * dv * dv * invDtSq;
  }
  for (let e = 0; e < edges.length; e += 1) {
    const [i, j, wt] = edges[e];
    const diff = now[j] - now[i];
    const pe = 0.5 * wt * diff * diff;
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

function mixRgb(a: readonly [number, number, number], b: readonly [number, number, number], t: number): RgbaColor {
  const u = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * u),
    Math.round(a[1] + (b[1] - a[1]) * u),
    Math.round(a[2] + (b[2] - a[2]) * u),
    230,
  ];
}

export function buildFieldForceDeckSpec(input: {
  places: readonly Record<string, unknown>[];
  imprints: readonly Record<string, unknown>[];
  resonances: readonly Record<string, unknown>[];
  revisitLogStatus: RevisitLogStatus;
  params: FieldForceParams;
  currentDay?: number;
}): FieldForceDeckSpec {
  const { places, imprints, resonances, revisitLogStatus, params } = input;
  const currentDay = input.currentDay ?? 110;
  const width = Math.max(3, Math.min(6, params.gridWidth ?? 5));
  const height = Math.max(3, Math.min(5, params.gridHeight ?? 4));
  const steps = Math.max(1, Math.min(160, params.steps ?? 48));
  const dt = Math.max(0.05, Number.isFinite(params.dt) ? params.dt : 0.4);
  const damping = Math.max(0, Number.isFinite(params.damping) ? params.damping : 0.06);
  const coupling = Math.max(0, Number.isFinite(params.coupling) ? params.coupling : 0.09);

  const graph = buildMiniMultiplexGraph(width, height, params.topology, coupling);
  const lambdaMax = estimateLaplacianLambdaMax(graph.size, graph.edges);
  const gershgorinParam = Number((2 * graph.maxDegree * dt * dt).toFixed(4));
  const spectralParam = Number((dt * dt * lambdaMax).toFixed(4));
  const dtGershgorinCrit =
    graph.maxDegree > 1e-9 ? Number(Math.sqrt(2 / graph.maxDegree).toFixed(4)) : Number.POSITIVE_INFINITY;
  const dtSpectralCrit =
    lambdaMax > 1e-9 ? Number(Math.sqrt(4 / lambdaMax).toFixed(4)) : Number.POSITIVE_INFINITY;
  const gershgorinSafe = gershgorinParam < 4.0;
  const spectralStable = spectralParam < 4.0;

  // Run discrete damped leapfrog wave simulation matching field-force-benchmark.mts
  let past = new Float64Array(graph.size);
  let now = new Float64Array(graph.size);
  const impulseX = Math.floor(width / 2);
  const impulseY = Math.floor(height / 2);
  const impulseIdx = impulseY * width + impulseX;
  now[impulseIdx] = dt * 1.0;

  const initLayers = computeLayerWaveEnergies(past, now, graph.edges, graph.area, dt);
  const initialEnergy = initLayers[0] + initLayers[1] + initLayers[2];
  const force = new Float64Array(graph.size);
  const g = (damping * dt) / 2;

  let empiricalStable = true;
  let finalLayers: [number, number, number] = initLayers;
  for (let n = 1; n <= steps; n += 1) {
    force.fill(0);
    for (let e = 0; e < graph.edges.length; e += 1) {
      const [i, j, wt] = graph.edges[e];
      const f = wt * (now[j] - now[i]);
      force[i] += f;
      force[j] -= f;
    }
    for (let i = 0; i < graph.size; i += 1) {
      past[i] = now[i] + ((1 - g) * (now[i] - past[i]) + dt * dt * force[i]) / (1 + g);
    }
    [past, now] = [now, past];

    const layerE = computeLayerWaveEnergies(past, now, graph.edges, graph.area, dt);
    const totalE = layerE[0] + layerE[1] + layerE[2];
    if (!Number.isFinite(totalE) || totalE > Math.max(1e6, initialEnergy * 1e6)) {
      empiricalStable = false;
      finalLayers = layerE;
      break;
    }
    finalLayers = layerE;
  }

  const finalEnergy = finalLayers[0] + finalLayers[1] + finalLayers[2];
  const energyRatio =
    !empiricalStable || !Number.isFinite(finalEnergy)
      ? Number.POSITIVE_INFINITY
      : initialEnergy > 1e-12
        ? Number((finalEnergy / initialEnergy).toFixed(4))
        : 0;
  const layerEnergyShares: [number, number, number] =
    finalEnergy > 1e-12 && Number.isFinite(finalEnergy)
      ? [
          Number((finalLayers[0] / finalEnergy).toFixed(4)),
          Number((finalLayers[1] / finalEnergy).toFixed(4)),
          Number((finalLayers[2] / finalEnergy).toFixed(4)),
        ]
      : [0, 0, 0];

  const stabilityStatus: WaveStabilityStatus =
    !spectralStable || !empiricalStable
      ? "unstable-blowup"
      : !gershgorinSafe || spectralParam >= 3.2
        ? "marginal"
        : "stable";

  // Grid site coordinates centered around (0, 0)
  const spacingX = 54;
  const spacingY = 50;
  const sitePos = (idx: number): Vec3 => {
    const layer = Math.trunc(idx / graph.area);
    const rem = idx % graph.area;
    const x = rem % width;
    const y = Math.trunc(rem / width);
    const px = (x - (width - 1) / 2) * spacingX;
    const py = (y - (height - 1) / 2) * spacingY;
    const pz = WAVE_LAYER_SPEC[layer].z;
    return [px, py, pz];
  };

  // Stacked plane polygons at z = +100, 0, -100
  const halfW = ((width - 1) / 2) * spacingX + 36;
  const halfH = ((height - 1) / 2) * spacingY + 32;
  const planePolygons: PolygonDatum[] = WAVE_LAYER_SPEC.map((layer) => ({
    id: `plane:${layer.id}`,
    layerId: layer.id,
    label: layer.title,
    polygon: [
      [-halfW, -halfH, layer.z],
      [halfW, -halfH, layer.z],
      [halfW, halfH, layer.z],
      [-halfW, halfH, layer.z],
    ],
    fillColor:
      stabilityStatus === "unstable-blowup"
        ? [...INK_WASHI_PALETTE.vermilionRgb, 28]
        : layer.id === "language"
          ? [...INK_WASHI_PALETTE.indigoRgb, 24]
          : layer.id === "body"
            ? [...INK_WASHI_PALETTE.jadeRgb, 24]
            : [...INK_WASHI_PALETTE.slateRgb, 24],
    lineColor:
      stabilityStatus === "unstable-blowup"
        ? [...INK_WASHI_PALETTE.vermilionRgb, 185]
        : [...INK_WASHI_PALETTE.slateRgb, 130],
  }));

  // Intra-layer lattice lines
  const latticeLines: LineDatum[] = graph.intraEdges.map(([i, j, wt], idx) => ({
    id: `lattice:${i}:${j}:${idx}`,
    sourcePosition: sitePos(i),
    targetPosition: sitePos(j),
    color: [...INK_WASHI_PALETTE.slateRgb, 105],
    width: 1.0,
    mode: "lattice",
    weight: wt,
  }));

  // Cross-layer arcs (strictly empty for `disconnected` or coupling <= 0!)
  const crossLayerArcs: ArcDatum[] = graph.interEdges.map(([i, j, wt], idx) => {
    const li = Math.trunc(i / graph.area);
    const lj = Math.trunc(j / graph.area);
    return {
      id: `arc:${li}-${lj}:${i}:${j}:${idx}`,
      sourcePosition: sitePos(i),
      targetPosition: sitePos(j),
      sourceColor:
        stabilityStatus === "unstable-blowup"
          ? [...INK_WASHI_PALETTE.vermilionRgb, 210]
          : [...INK_WASHI_PALETTE.indigoRgb, 170],
      targetColor:
        stabilityStatus === "unstable-blowup"
          ? [...INK_WASHI_PALETTE.vermilionRgb, 210]
          : [...INK_WASHI_PALETTE.jadeRgb, 170],
      width: Math.max(1.2, Math.min(4.5, 1.0 + wt * 2.5)),
      layerPair: `${WAVE_LAYER_SPEC[li].id}->${WAVE_LAYER_SPEC[lj].id}`,
    };
  });

  // Wave node scatter points
  let maxAbsAmp = 1e-6;
  for (let i = 0; i < now.length; i += 1) {
    const a = Number.isFinite(now[i]) ? Math.abs(now[i]) : 0;
    if (a > maxAbsAmp) maxAbsAmp = a;
  }

  const waveNodes: ScatterDatum[] = Array.from({ length: graph.size }, (_, idx) => {
    const [px, py, pz] = sitePos(idx);
    const rawAmp = Number.isFinite(now[idx]) ? now[idx] : 0;
    const norm = Math.min(1, Math.abs(rawAmp) / maxAbsAmp);
    const zOffset = stabilityStatus === "unstable-blowup" ? Math.sign(rawAmp) * 18 * norm : rawAmp * 45;
    const clampedZOffset = Math.max(-24, Math.min(24, zOffset));
    return {
      id: `wavenode:${idx}`,
      position: [px, py, pz + clampedZOffset],
      radius: 4.5 + norm * 8.5,
      fillColor:
        stabilityStatus === "unstable-blowup"
          ? [...INK_WASHI_PALETTE.vermilionRgb, 235]
          : mixRgb(INK_WASHI_PALETTE.slateRgb, INK_WASHI_PALETTE.vermilionRgb, norm),
      lineColor: [...INK_WASHI_PALETTE.paperRgb, 240],
      label: `${WAVE_LAYER_SPEC[Math.trunc(idx / graph.area)].id}[${idx % graph.area}]`,
      kind: "wave-node",
      meta: {
        amplitude: Number(rawAmp.toFixed(5)),
        normAmplitude: Number(norm.toFixed(3)),
      },
    };
  });

  // Safe place persistence via `computeSafePlacePersistence` (fail-closed on unlogged!)
  const placesPersistence: PlacePersistenceView[] = places.map((pl) => {
    const placeId = String(pl.placeId ?? "place:unknown");
    const matching = imprints.filter((imp) => String(imp.placeId ?? "") === placeId);
    const safeImprints: SafePlaceImprintInput[] = matching.map((imp) => {
      const rawCount = Number(imp.revisitCount);
      return {
        retentionStrength: Number(imp.retentionStrength ?? 0.5),
        decayFactorLambda: Number(imp.decayFactorLambda ?? 0.0012),
        lastRevisitedDay: Number(imp.lastRevisitedDay ?? currentDay),
        emotionalChargePermille: Number(imp.emotionalChargePermille ?? 500),
        revisitLogStatus,
        revisitCount:
          revisitLogStatus === "unlogged"
            ? null
            : revisitLogStatus === "controlled-zero"
              ? 0
              : Number.isFinite(rawCount)
                ? rawCount
                : null,
      };
    });

    const result = computeSafePlacePersistence({
      occupancyYears: Number(pl.occupancyYears ?? 1),
      imprints: safeImprints,
      currentDay,
    });

    if (result.status === "unidentifiable-unlogged-revisit") {
      return {
        placeId,
        name: String(pl.name ?? placeId),
        placeKind: String(pl.placeKind ?? "domestic"),
        occupancyYears: Number(pl.occupancyYears ?? 1),
        revisitLogStatus,
        persistenceStatus: "unidentifiable-unlogged-revisit",
        retention: null,
        memoryDensityIndex: null,
        spiritPersistenceScore: null,
        warningJa: result.warningJa,
        imprintCount: matching.length,
      };
    }

    return {
      placeId,
      name: String(pl.name ?? placeId),
      placeKind: String(pl.placeKind ?? "domestic"),
      occupancyYears: Number(pl.occupancyYears ?? 1),
      revisitLogStatus,
      persistenceStatus: "computed",
      retention: result.retention.meanEffectiveRetention,
      memoryDensityIndex: result.retention.memoryDensityIndex,
      spiritPersistenceScore: result.retention.spiritPersistenceScore,
      warningJa: null,
      imprintCount: matching.length,
    };
  });

  const unloggedPlaceCount = placesPersistence.filter(
    (p) => p.persistenceStatus === "unidentifiable-unlogged-revisit",
  ).length;

  // Place R(t) anchors placed along the outer edge of the Context plane (z = -100)
  const placeAnchors: ScatterDatum[] = placesPersistence.map((p, idx) => {
    const isUnlogged = p.persistenceStatus === "unidentifiable-unlogged-revisit";
    const px = -halfW + 30 + idx * 96;
    const py = halfH + 22;
    const pz = FIELD_PLANE_Z[2];
    return {
      id: `anchor:${p.placeId}`,
      position: [px, py, pz],
      radius: isUnlogged ? 13 : 9 + (p.retention ?? 0.3) * 10,
      fillColor: isUnlogged
        ? [...INK_WASHI_PALETTE.vermilionRgb, 245]
        : [...INK_WASHI_PALETTE.jadeRgb, 240],
      lineColor: [...INK_WASHI_PALETTE.sumiRgb, 255],
      label: isUnlogged ? `${p.name} (unlogged 遮断)` : `${p.name} R=${p.retention?.toFixed(2)}`,
      kind: "place-persistence-anchor",
      meta: {
        placeId: p.placeId,
        retention: p.retention,
        persistenceStatus: p.persistenceStatus,
      },
    };
  });

  const textLabels: TextDatum[] = [
    ...WAVE_LAYER_SPEC.map((layer) => ({
      id: `plane-lbl:${layer.id}`,
      position: [halfW + 14, 0, layer.z] as Vec3,
      text: `${layer.title} (w=${layer.weight})`,
      color: [...INK_WASHI_PALETTE.sumiRgb, 240] as RgbaColor,
      size: 13,
    })),
    ...placeAnchors.map((a) => ({
      id: `place-lbl:${a.id}`,
      position: [a.position[0], a.position[1] + 18, a.position[2]] as Vec3,
      text: a.label,
      color: (a.meta?.persistenceStatus === "unidentifiable-unlogged-revisit"
        ? [...INK_WASHI_PALETTE.vermilionRgb, 255]
        : [...INK_WASHI_PALETTE.jadeRgb, 255]) as RgbaColor,
      size: 11,
    })),
  ];

  const layers: SpiritDeckLayerDescriptor[] = [
    {
      type: "PolygonLayer",
      id: "field-wave-planes",
      data: planePolygons,
      pickable: false,
      stroked: true,
      filled: true,
      lineWidthMinPixels: 1.5,
    },
    {
      type: "LineLayer",
      id: "field-intra-lattice",
      data: latticeLines,
      pickable: false,
      widthUnits: "pixels",
      widthMinPixels: 1,
    },
    {
      type: "ArcLayer",
      id: "field-cross-layer-arcs",
      data: crossLayerArcs,
      pickable: true,
      widthUnits: "pixels",
      widthMinPixels: 1,
      greatCircle: false,
    },
    {
      type: "ScatterplotLayer",
      id: "field-wave-nodes",
      data: waveNodes,
      pickable: true,
      stroked: true,
      lineWidthMinPixels: 1,
      radiusScale: 1,
      radiusMinPixels: 4,
      radiusMaxPixels: 18,
    },
    {
      type: "ScatterplotLayer",
      id: "field-place-anchors",
      data: placeAnchors,
      pickable: true,
      stroked: true,
      lineWidthMinPixels: 2,
      radiusScale: 1,
      radiusMinPixels: 7,
      radiusMaxPixels: 24,
    },
    {
      type: "TextLayer",
      id: "field-plane-labels",
      data: textLabels,
      pickable: false,
    },
  ];

  return {
    mode: "field",
    layers,
    bounds: {
      min: [-halfW, -halfH, FIELD_PLANE_Z[2] - 30],
      max: [halfW + 40, halfH + 40, FIELD_PLANE_Z[0] + 30],
      center: [0, 0, 0],
    },
    epistemicLabel: EPISTEMIC_SYNTHETIC_LABEL,
    externalNetworkCalls: 0,
    basemapTilesUsed: 0,
    revisitLogStatus,
    placesPersistence,
    summary: {
      topology: params.topology,
      coupling,
      damping,
      dt,
      steps,
      gridWidth: width,
      gridHeight: height,
      totalNodes: graph.size,
      intraEdgeCount: graph.intraEdges.length,
      crossLayerArcCount: crossLayerArcs.length,
      maxDegree: Number(graph.maxDegree.toFixed(4)),
      lambdaMax,
      gershgorinParam,
      spectralParam,
      dtGershgorinCrit,
      dtSpectralCrit,
      gershgorinSafe,
      spectralStable,
      empiricalStable,
      stabilityStatus,
      energyRatio,
      layerEnergyShares,
      resonanceCount: resonances.length,
      unloggedPlaceCount,
      evidenceRef: REVISIT_GUARD_EVIDENCE_REF,
      epistemicLabel: EPISTEMIC_SYNTHETIC_LABEL,
      nonPhysicalNotice:
        "合成ミニ格子上の離散波応答・未較正モデル (G3/G10): 振幅や E(T)/E(0) 比は物理エネルギー・熱力学量・超常的な場ではありません。",
    },
  };
}

// ---------------------------------------------------------------------------
// Power of Dynamics Spec (Double-Well Hysteresis × Dominance × JUN-1250 Delay)
// ---------------------------------------------------------------------------

export interface DynamicsDeckParams {
  alpha: number;
  coupling: number;
  delayTau: number;
  gainK: number;
  dampingA?: number;
  placeMemoryR?: number;
  revisitLogStatus: RevisitLogStatus;
  revisitCount?: number;
  horizonDays?: number;
  uGridSteps?: number;
  hGridSteps?: number;
}

export interface DynamicsSummary {
  alpha: number;
  coupling: number;
  placeMemoryR: number;
  effectivePlaceMemoryR: number | null;
  dominanceRatio: number | null;
  dominanceRegime: DominanceRegime | "unidentifiable-unlogged-revisit";
  delayTau: number;
  gainK: number;
  dampingA: number;
  delayTimesGain: number;
  jun1250HeuristicSafe: boolean;
  spectralRadius: number;
  exactStable: boolean;
  heuristicComparison: DelayedFeedbackCell["comparison"];
  theoreticalTippingH: number;
  theoreticalTippingU: number;
  hJumpForward: number | null;
  hJumpBackward: number | null;
  hysteresisArea: number;
  csdForwardDetected: boolean;
  csdBackwardDetected: boolean;
  operatingH: number;
  operatingU: number;
  revisitLogStatus: RevisitLogStatus;
  unloggedFailClosed: boolean;
  topLeverLabelJa: string;
  fieldBeatsIndividual: boolean;
  evidenceRef: typeof JUN_1905_EVIDENCE_REF;
  epistemicLabel: typeof DYNAMICS_EPISTEMIC_LABEL;
  nonPhysicalNoticeJa: string;
}

export interface DynamicsDeckSpec extends SpiritDeckSceneSpec {
  mode: "dynamics";
  summary: DynamicsSummary;
  phaseMap: AgencyFieldPhaseMapResult;
  hysteresis: HysteresisAndTippingResult;
  feedbackMap: DelayedFeedbackMapResult;
  feedbackCurrent: DelayedFeedbackCell;
  recovery: MultiscaleRecoveryResult;
  leverage: InterventionLeverageResult;
}

const DYN_SCALE_U = 105; // x axis: u in [-1.5, 1.5] -> [-157.5, +157.5]
const DYN_SCALE_H = 140; // y axis: h in [-0.9, 0.9] -> [-126, +126]
const DYN_SCALE_V = 68; // z axis: potential height (clamped for visual legibility)

function toDynamicsWorld(u: number, h: number, v: number): Vec3 {
  const vClamped = Math.max(-1.25, Math.min(1.45, v));
  return [
    Number((u * DYN_SCALE_U).toFixed(2)),
    Number((h * DYN_SCALE_H).toFixed(2)),
    Number((vClamped * DYN_SCALE_V).toFixed(2)),
  ];
}

function solveStableAttractorForH(h: number, preferPositive: boolean): number {
  let u = preferPositive ? 1.15 : -1.15;
  const dt = 0.05;
  for (let i = 0; i < 160; i += 1) {
    u -= (u * u * u - u - h) * dt;
  }
  return Math.max(-1.5, Math.min(1.5, u));
}

function potentialToColor(vNorm: number): RgbaColor {
  // Ink & Washi elevation coloring: jade low wells -> paper mid -> vermilion ridge
  const t = Math.max(0, Math.min(1, vNorm));
  if (t < 0.45) {
    return mixRgb(INK_WASHI_PALETTE.jadeRgb, INK_WASHI_PALETTE.surfaceRgb, t / 0.45);
  }
  if (t < 0.78) {
    return mixRgb(INK_WASHI_PALETTE.surfaceRgb, INK_WASHI_PALETTE.slateRgb, (t - 0.45) / 0.33);
  }
  return mixRgb(INK_WASHI_PALETTE.slateRgb, INK_WASHI_PALETTE.vermilionRgb, (t - 0.78) / 0.22);
}

export function buildDynamicsDeckSpec(params: DynamicsDeckParams): DynamicsDeckSpec {
  const alpha = Math.max(0.05, Number.isFinite(params.alpha) ? params.alpha : 1.0);
  const coupling = Math.max(0, Number.isFinite(params.coupling) ? params.coupling : 0.8);
  const delayTau = Math.max(0, Math.round(Number.isFinite(params.delayTau) ? params.delayTau : 2));
  const gainK = Math.max(0, Number.isFinite(params.gainK) ? params.gainK : 0.35);
  const dampingA = params.dampingA ?? 0.25;
  const rawPlaceR = Math.max(0, Math.min(1, params.placeMemoryR ?? 0.45));
  const revisitLogStatus = params.revisitLogStatus;
  const unloggedFailClosed = revisitLogStatus === "unlogged";
  const effectivePlaceMemoryR = unloggedFailClosed ? null : rawPlaceR;
  const revisitCount = revisitLogStatus === "controlled-zero" ? 0 : (params.revisitCount ?? 2);

  const phaseMap = computeAgencyFieldPhaseMap({
    focal: unloggedFailClosed
      ? undefined
      : { alpha, coupling, placeMemoryR: rawPlaceR, beta: 1.0 },
  });

  const hysteresis = computeHysteresisAndTipping({
    hMin: -0.95,
    hMax: 0.95,
    steps: 61,
    relaxStepsPerH: 90,
    sampleStepsPerH: 140,
    dt: 0.04,
    sigma: 0.025,
    seed: 20270102,
  });

  const feedbackMap = computeDelayedFeedbackMap({ dampingA });
  const feedbackCurrent = evaluateDelayedFeedbackCell(dampingA, delayTau, gainK);

  const recovery = computeMultiscaleRecovery({
    baseAlpha: alpha,
    anchorCoupling: coupling * 0.5,
    revisitCount,
    horizonDays: params.horizonDays ?? 90,
    revisitLogStatus,
  });

  const leverage = computeInterventionLeverage({
    alpha,
    coupling,
    dampingGamma: dampingA,
    delayTau,
    gainK,
    revisitCount,
    baseRetentionR0: rawPlaceR,
  });

  // 1) 3D Double-well potential surface grid V(u, h) = 0.25*u^4 - 0.5*u^2 - h*u
  const uMin = -1.45;
  const uMax = 1.45;
  const hMin = -0.85;
  const hMax = 0.85;
  const uSteps = Math.max(8, Math.min(24, params.uGridSteps ?? 14));
  const hSteps = Math.max(6, Math.min(18, params.hGridSteps ?? 10));

  const du = (uMax - uMin) / uSteps;
  const dh = (hMax - hMin) / hSteps;

  const surfacePolys: PolygonDatum[] = [];
  const surfaceLines: LineDatum[] = [];
  let vMin = Number.POSITIVE_INFINITY;
  let vMax = Number.NEGATIVE_INFINITY;

  for (let iu = 0; iu <= uSteps; iu += 1) {
    for (let ih = 0; ih <= hSteps; ih += 1) {
      const v = Math.max(-1.25, Math.min(1.45, doubleWellPotential(uMin + iu * du, hMin + ih * dh)));
      if (v < vMin) vMin = v;
      if (v > vMax) vMax = v;
    }
  }
  const vSpan = Math.max(1e-6, vMax - vMin);

  for (let iu = 0; iu < uSteps; iu += 1) {
    const u0 = uMin + iu * du;
    const u1 = u0 + du;
    for (let ih = 0; ih < hSteps; ih += 1) {
      const h0 = hMin + ih * dh;
      const h1 = h0 + dh;
      const v00 = doubleWellPotential(u0, h0);
      const v10 = doubleWellPotential(u1, h0);
      const v11 = doubleWellPotential(u1, h1);
      const v01 = doubleWellPotential(u0, h1);
      const vAvg = (v00 + v10 + v11 + v01) / 4;
      const vNorm = (Math.max(-1.25, Math.min(1.45, vAvg)) - vMin) / vSpan;
      const fill = potentialToColor(vNorm);
      fill[3] = 105;

      surfacePolys.push({
        id: `dw:${iu}:${ih}`,
        layerId: "double-well",
        label: `V=${vAvg.toFixed(2)}`,
        polygon: [
          toDynamicsWorld(u0, h0, v00),
          toDynamicsWorld(u1, h0, v10),
          toDynamicsWorld(u1, h1, v11),
          toDynamicsWorld(u0, h1, v01),
        ],
        fillColor: fill,
        lineColor: [...INK_WASHI_PALETTE.borderRgb, 95],
      });
    }
  }

  // Sparse grid lines for crisp isometric depth readability
  for (let ih = 0; ih <= hSteps; ih += 2) {
    const h = hMin + ih * dh;
    for (let iu = 0; iu < uSteps; iu += 1) {
      const u0 = uMin + iu * du;
      const u1 = u0 + du;
      surfaceLines.push({
        id: `dw-wire-h:${ih}:${iu}`,
        sourcePosition: toDynamicsWorld(u0, h, doubleWellPotential(u0, h)),
        targetPosition: toDynamicsWorld(u1, h, doubleWellPotential(u1, h)),
        color: [...INK_WASHI_PALETTE.slateRgb, 85],
        width: 0.9,
        mode: "lattice",
        weight: 0.25,
      });
    }
  }

  // 2) PathLayer: forward (jade) & backward (vermilion) hysteresis trajectories in (u, h, V)
  const forwardPathCoords: Vec3[] = hysteresis.forwardBranch.map((pt) =>
    toDynamicsWorld(pt.u, pt.h, pt.potential + 0.04),
  );
  const backwardPathCoords: Vec3[] = hysteresis.backwardSweepOrder.map((pt) =>
    toDynamicsWorld(pt.u, pt.h, pt.potential + 0.07),
  );

  const hysteresisPaths: PathDatum[] = [
    {
      id: "hysteresis-forward",
      path: forwardPathCoords,
      color: [...INK_WASHI_PALETTE.jadeRgb, 245],
      width: 3.4,
      label: "前進掃引 h: -0.95→+0.95 (jade)",
      direction: "forward",
    },
    {
      id: "hysteresis-backward",
      path: backwardPathCoords,
      color: [...INK_WASHI_PALETTE.vermilionRgb, 245],
      width: 3.4,
      label: "後退掃引 h: +0.95→-0.95 (vermilion)",
      direction: "backward",
    },
  ];

  // 3) ScatterplotLayer: critical tipping points & live operating attractor
  const rForOperating = unloggedFailClosed ? 0 : rawPlaceR;
  const operatingH = Math.max(
    -0.8,
    Math.min(0.8, Number(((coupling * (1 + rForOperating) - alpha) * 0.35).toFixed(4))),
  );
  const operatingU = solveStableAttractorForH(operatingH, operatingH >= 0);
  const operatingV = doubleWellPotential(operatingU, operatingH);

  const tippingMarkers: ScatterDatum[] = [
    {
      id: "tipping-fold-plus",
      position: toDynamicsWorld(
        -THEORETICAL_FOLD_U_C,
        THEORETICAL_FOLD_H_C,
        doubleWellPotential(-THEORETICAL_FOLD_U_C, THEORETICAL_FOLD_H_C) + 0.09,
      ),
      radius: 10,
      fillColor: [...INK_WASHI_PALETTE.jadeRgb, 245],
      lineColor: [...INK_WASHI_PALETTE.sumiRgb, 255],
      label: `+h_c = +${THEORETICAL_FOLD_H_C.toFixed(3)}`,
      kind: "tipping-point",
    },
    {
      id: "tipping-fold-minus",
      position: toDynamicsWorld(
        THEORETICAL_FOLD_U_C,
        -THEORETICAL_FOLD_H_C,
        doubleWellPotential(THEORETICAL_FOLD_U_C, -THEORETICAL_FOLD_H_C) + 0.09,
      ),
      radius: 10,
      fillColor: [...INK_WASHI_PALETTE.vermilionRgb, 245],
      lineColor: [...INK_WASHI_PALETTE.sumiRgb, 255],
      label: `-h_c = -${THEORETICAL_FOLD_H_C.toFixed(3)}`,
      kind: "tipping-point",
    },
    {
      id: "attractor-left-well",
      position: toDynamicsWorld(-1.0, 0, doubleWellPotential(-1.0, 0) + 0.06),
      radius: 7,
      fillColor: [...INK_WASHI_PALETTE.slateRgb, 220],
      lineColor: [...INK_WASHI_PALETTE.paperRgb, 255],
      label: "安定アトラクタ u=-1",
      kind: "attractor",
    },
    {
      id: "attractor-right-well",
      position: toDynamicsWorld(1.0, 0, doubleWellPotential(1.0, 0) + 0.06),
      radius: 7,
      fillColor: [...INK_WASHI_PALETTE.slateRgb, 220],
      lineColor: [...INK_WASHI_PALETTE.paperRgb, 255],
      label: "安定アトラクタ u=+1",
      kind: "attractor",
    },
    {
      id: "operating-attractor",
      position: toDynamicsWorld(operatingU, operatingH, operatingV + 0.14),
      radius: unloggedFailClosed ? 13 : 12,
      fillColor: unloggedFailClosed
        ? [...INK_WASHI_PALETTE.vermilionRgb, 250]
        : !feedbackCurrent.exactStable
          ? [...INK_WASHI_PALETTE.vermilionRgb, 245]
          : [...INK_WASHI_PALETTE.indigoRgb, 245],
      lineColor: [...INK_WASHI_PALETTE.paperRgb, 255],
      label: unloggedFailClosed
        ? "動作点 (unlogged 遮断中)"
        : `現在動作点 (h=${operatingH.toFixed(2)}, u=${operatingU.toFixed(2)})`,
      kind: "operating-attractor",
      meta: {
        alpha,
        coupling,
        operatingH,
        operatingU: Number(operatingU.toFixed(4)),
        dominanceRatio: phaseMap.focalPoint?.dominanceRatio ?? null,
      },
    },
  ];

  const labels: TextDatum[] = [
    {
      id: "lbl-well-left",
      position: toDynamicsWorld(-1.15, -0.78, doubleWellPotential(-1.15, -0.78) + 0.18),
      text: "u < 0 井戸",
      color: [...INK_WASHI_PALETTE.sumiRgb, 235],
      size: 11,
    },
    {
      id: "lbl-well-right",
      position: toDynamicsWorld(1.15, 0.78, doubleWellPotential(1.15, 0.78) + 0.18),
      text: "u > 0 井戸",
      color: [...INK_WASHI_PALETTE.sumiRgb, 235],
      size: 11,
    },
    {
      id: "lbl-hc-plus",
      position: toDynamicsWorld(
        -THEORETICAL_FOLD_U_C,
        THEORETICAL_FOLD_H_C,
        doubleWellPotential(-THEORETICAL_FOLD_U_C, THEORETICAL_FOLD_H_C) + 0.28,
      ),
      text: `+h_c≈${THEORETICAL_FOLD_H_C.toFixed(3)}`,
      color: [...INK_WASHI_PALETTE.jadeRgb, 255],
      size: 11,
    },
    {
      id: "lbl-hc-minus",
      position: toDynamicsWorld(
        THEORETICAL_FOLD_U_C,
        -THEORETICAL_FOLD_H_C,
        doubleWellPotential(THEORETICAL_FOLD_U_C, -THEORETICAL_FOLD_H_C) + 0.28,
      ),
      text: `-h_c≈-${THEORETICAL_FOLD_H_C.toFixed(3)}`,
      color: [...INK_WASHI_PALETTE.vermilionRgb, 255],
      size: 11,
    },
    {
      id: "lbl-operating",
      position: toDynamicsWorld(operatingU, operatingH, operatingV + 0.34),
      text: unloggedFailClosed ? "遮断(unlogged)" : "現在点",
      color: unloggedFailClosed
        ? [...INK_WASHI_PALETTE.vermilionRgb, 255]
        : [...INK_WASHI_PALETTE.indigoRgb, 255],
      size: 12,
    },
  ];

  const layers: SpiritDeckLayerDescriptor[] = [
    {
      type: "PolygonLayer",
      id: "dynamics-potential-surface",
      data: surfacePolys,
      pickable: false,
      stroked: true,
      filled: true,
      lineWidthMinPixels: 0.7,
    },
    {
      type: "LineLayer",
      id: "dynamics-potential-wireframe",
      data: surfaceLines,
      pickable: false,
      widthUnits: "pixels",
      widthMinPixels: 1,
    },
    {
      type: "PathLayer",
      id: "dynamics-hysteresis-trajectory",
      data: hysteresisPaths,
      pickable: true,
      widthUnits: "pixels",
      widthMinPixels: 2.5,
    },
    {
      type: "ScatterplotLayer",
      id: "dynamics-tipping-attractors",
      data: tippingMarkers,
      pickable: true,
      stroked: true,
      lineWidthMinPixels: 2,
      radiusScale: 1,
      radiusMinPixels: 6,
      radiusMaxPixels: 24,
    },
    {
      type: "TextLayer",
      id: "dynamics-axis-labels",
      data: labels,
      pickable: false,
    },
  ];

  const activeLeverage = leverage.custom ?? leverage.fieldCaptured;

  return {
    mode: "dynamics",
    layers,
    bounds: {
      min: [-uMax * DYN_SCALE_U, -hMax * DYN_SCALE_H, -1.3 * DYN_SCALE_V],
      max: [uMax * DYN_SCALE_U, hMax * DYN_SCALE_H, 1.5 * DYN_SCALE_V],
      center: [0, 0, 0],
    },
    epistemicLabel: DYNAMICS_EPISTEMIC_LABEL,
    externalNetworkCalls: 0,
    basemapTilesUsed: 0,
    phaseMap,
    hysteresis,
    feedbackMap,
    feedbackCurrent,
    recovery,
    leverage,
    summary: {
      alpha,
      coupling,
      placeMemoryR: rawPlaceR,
      effectivePlaceMemoryR,
      dominanceRatio: phaseMap.focalPoint?.dominanceRatio ?? null,
      dominanceRegime: unloggedFailClosed
        ? "unidentifiable-unlogged-revisit"
        : (phaseMap.focalPoint?.regime ?? "co-resonant"),
      delayTau,
      gainK,
      dampingA,
      delayTimesGain: feedbackCurrent.delayTimesGain,
      jun1250HeuristicSafe: feedbackCurrent.jun1250HeuristicSafe,
      spectralRadius: feedbackCurrent.spectralRadius,
      exactStable: feedbackCurrent.exactStable,
      heuristicComparison: feedbackCurrent.comparison,
      theoreticalTippingH: hysteresis.theoreticalTippingH,
      theoreticalTippingU: hysteresis.theoreticalTippingU,
      hJumpForward: hysteresis.hJumpForward,
      hJumpBackward: hysteresis.hJumpBackward,
      hysteresisArea: hysteresis.hysteresisArea,
      csdForwardDetected: hysteresis.criticalSlowingDownForward.csdDetected,
      csdBackwardDetected: hysteresis.criticalSlowingDownBackward.csdDetected,
      operatingH,
      operatingU: Number(operatingU.toFixed(4)),
      revisitLogStatus,
      unloggedFailClosed,
      topLeverLabelJa: activeLeverage.topLever.labelJa,
      fieldBeatsIndividual: activeLeverage.fieldBeatsIndividual,
      evidenceRef: JUN_1905_EVIDENCE_REF,
      epistemicLabel: DYNAMICS_EPISTEMIC_LABEL,
      nonPhysicalNoticeJa: DYNAMICS_NON_PHYSICAL_NOTICE_JA,
    },
  };
}

// ---------------------------------------------------------------------------
// deck.gl Layer Instantiation Factory
// ---------------------------------------------------------------------------

export function instantiateDeckLayers(
  spec: Pick<SpiritDeckSceneSpec, "layers">,
): Layer[] {
  return spec.layers.map((desc) => {
    switch (desc.type) {
      case "PolygonLayer":
        return new PolygonLayer<PolygonDatum>({
          id: desc.id,
          data: desc.data,
          pickable: desc.pickable ?? false,
          stroked: desc.stroked ?? true,
          filled: desc.filled ?? true,
          lineWidthMinPixels: desc.lineWidthMinPixels ?? 1,
          getPolygon: (d) => d.polygon,
          getFillColor: (d) => d.fillColor,
          getLineColor: (d) => d.lineColor,
          getLineWidth: 1.5,
        });
      case "LineLayer":
        return new LineLayer<LineDatum>({
          id: desc.id,
          data: desc.data,
          pickable: desc.pickable ?? false,
          widthUnits: desc.widthUnits ?? "pixels",
          widthMinPixels: desc.widthMinPixels ?? 1,
          getSourcePosition: (d) => d.sourcePosition,
          getTargetPosition: (d) => d.targetPosition,
          getColor: (d) => d.color,
          getWidth: (d) => d.width,
        });
      case "ArcLayer":
        return new ArcLayer<ArcDatum>({
          id: desc.id,
          data: desc.data,
          pickable: desc.pickable ?? false,
          widthUnits: desc.widthUnits ?? "pixels",
          widthMinPixels: desc.widthMinPixels ?? 1,
          getSourcePosition: (d) => d.sourcePosition,
          getTargetPosition: (d) => d.targetPosition,
          getSourceColor: (d) => d.sourceColor,
          getTargetColor: (d) => d.targetColor,
          getWidth: (d) => d.width,
        });
      case "ScatterplotLayer":
        return new ScatterplotLayer<ScatterDatum>({
          id: desc.id,
          data: desc.data,
          pickable: desc.pickable ?? true,
          stroked: desc.stroked ?? true,
          lineWidthMinPixels: desc.lineWidthMinPixels ?? 1.5,
          radiusUnits: "pixels",
          radiusScale: desc.radiusScale ?? 1,
          radiusMinPixels: desc.radiusMinPixels ?? 4,
          radiusMaxPixels: desc.radiusMaxPixels ?? 24,
          getPosition: (d) => d.position,
          getRadius: (d) => d.radius,
          getFillColor: (d) => d.fillColor,
          getLineColor: (d) => d.lineColor,
        });
      case "TextLayer":
        return new TextLayer<TextDatum>({
          id: desc.id,
          data: desc.data,
          pickable: desc.pickable ?? false,
          getPosition: (d) => d.position,
          getText: (d) => d.text,
          getColor: (d) => d.color,
          getSize: (d) => d.size,
          sizeUnits: "pixels",
          getTextAnchor: "middle",
          getAlignmentBaseline: "center",
          fontFamily: "Hiragino Sans, Noto Sans JP, sans-serif",
        });
      case "PathLayer":
        return new PathLayer<PathDatum>({
          id: desc.id,
          data: desc.data,
          pickable: desc.pickable ?? false,
          widthUnits: desc.widthUnits ?? "pixels",
          widthMinPixels: desc.widthMinPixels ?? 2,
          getPath: (d) => d.path,
          getColor: (d) => d.color,
          getWidth: (d) => d.width,
        });
    }
  });
}

// ---------------------------------------------------------------------------
// Isometric Fallback Projection (for non-WebGL / jsdom / headless environments)
// ---------------------------------------------------------------------------

export function projectOrbitIso(
  pos: Vec3,
  yawDeg: number,
  pitchDeg: number,
  width: number,
  height: number,
  zoom = 1.0,
): { x: number; y: number; depth: number } {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  const [px, py, pz] = pos;

  const rx = px * Math.cos(yaw) - py * Math.sin(yaw);
  const ry = px * Math.sin(yaw) + py * Math.cos(yaw);
  const sy = ry * Math.sin(pitch) - pz * Math.cos(pitch);
  const depth = ry * Math.cos(pitch) + pz * Math.sin(pitch);

  return {
    x: width / 2 + rx * zoom,
    y: height / 2 + sy * zoom,
    depth,
  };
}

export function rgbaToCss(color: RgbaColor): string {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${(color[3] / 255).toFixed(3)})`;
}
