import { useMemo, useState } from "react";
import { DeckGL } from "@deck.gl/react";
import { OrbitView, type OrbitViewState } from "@deck.gl/core";
import {
  GLOBAL_FIELD_OPTIONS,
  INK_WASHI_PALETTE,
  SIGMA_UI_OPTIONS,
  WAVE_TOPOLOGY_OPTIONS,
  buildDynamicsDeckSpec,
  buildFieldForceDeckSpec,
  buildPersonalInteriorDeckSpec,
  instantiateDeckLayers,
  projectOrbitIso,
  rgbaToCss,
  type GlobalFieldMode,
  type SigmaUiOption,
  type SpiritDeckSceneSpec,
  type WaveTopology,
} from "../lib/spirit-deck-layers";
import {
  FEEDBACK_DELAY_GRID,
  FEEDBACK_GAIN_GRID,
} from "../lib/power-of-dynamics";
import {
  REVISIT_LOG_STATUS_LABELS_JA,
  type RevisitLogStatus,
} from "../lib/revisit-tracking";

export type SpiritDeckMode = "personal" | "field" | "dynamics";

export interface SpiritDeckFieldViewProps {
  nodes: readonly Record<string, unknown>[];
  dimensions: readonly Record<string, unknown>[];
  assessments: readonly Record<string, unknown>[];
  places: readonly Record<string, unknown>[];
  imprints: readonly Record<string, unknown>[];
  resonances: readonly Record<string, unknown>[];
  revisitLogStatus: RevisitLogStatus;
  onRevisitLogStatusChange?: (status: RevisitLogStatus) => void;
  initialMode?: SpiritDeckMode;
  forceSvgFallback?: boolean;
}

const COUPLING_OPTIONS = [0.0, 0.03, 0.09, 0.25, 0.6, 1.2] as const;
const DAMPING_OPTIONS = [0.0, 0.02, 0.06, 0.15] as const;
const DYN_ALPHA_OPTIONS = [0.2, 0.5, 1.0, 1.5, 2.5] as const;
const DYN_COUPLING_OPTIONS = [0.1, 0.4, 0.8, 1.4, 2.2] as const;

const DOMINANCE_REGIME_LABELS_JA: Readonly<Record<string, string>> = {
  "individual-dominated": "個人優位 (D ≥ 0.65)",
  "co-resonant": "共鳴域 (0.35 < D < 0.65)",
  "field-captured": "場捕捉 (D ≤ 0.35)",
  "unidentifiable-unlogged-revisit": "識別不能 (unlogged 遮断)",
};

const COMPARISON_LABELS_JA: Readonly<Record<string, string>> = {
  agreement: "一致",
  "false-safe": "false-safe（危険見逃し）",
  "conservative-safe": "conservative-safe（過保守安全）",
};

const GLOBAL_FIELD_LABELS_JA: Readonly<Record<GlobalFieldMode, string>> = {
  none: "none（正則化なし）",
  shell: "shell（球殻ガイド・本番既定）",
  "shell+radial": "shell+radial（球殻 + 動径バリア）",
  "shell+radial+torus": "shell+radial+torus（幾何トーラス正則化）",
};

const TOPOLOGY_LABELS_JA: Readonly<Record<WaveTopology, string>> = {
  "hub-mediated": "hub-mediated（文脈ハブ経由）",
  direct: "direct（言葉↔身体 直接結合）",
  triangle: "triangle（全3層三角結合）",
  disconnected: "disconnected（層間切断 / arc=0）",
};

function detectWebGlSupport(): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  if (/jsdom/i.test(ua)) {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2");
    if (gl2) return true;
    const gl = canvas.getContext("webgl");
    return Boolean(gl);
  } catch {
    return false;
  }
}

interface IsoSvgFallbackProps {
  spec: SpiritDeckSceneSpec;
  yawDeg: number;
  pitchDeg: number;
  zoom: number;
  ariaLabel: string;
}

function IsoSvgFallback({ spec, yawDeg, pitchDeg, zoom, ariaLabel }: IsoSvgFallbackProps) {
  const width = 680;
  const height = 400;

  return (
    <div className="spirit-deck-fallback-wrap">
      <div className="spirit-deck-fallback-banner" role="status">
        WebGL 非対応環境のため等角 SVG フォールバック表示中（外部タイル・通信ゼロ）
      </div>
      <svg
        role="img"
        aria-label={ariaLabel}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        className="spirit-deck-svg"
        style={{ background: INK_WASHI_PALETTE.paper }}
      >
        {/* Subtle coordinate crosshairs */}
        <line
          x1={width / 2}
          y1={16}
          x2={width / 2}
          y2={height - 16}
          stroke={INK_WASHI_PALETTE.border}
          strokeDasharray="3 4"
        />
        <line
          x1={16}
          y1={height / 2}
          x2={width - 16}
          y2={height / 2}
          stroke={INK_WASHI_PALETTE.border}
          strokeDasharray="3 4"
        />

        {spec.layers.map((layer) => {
          if (layer.type === "PolygonLayer") {
            return (
              <g key={layer.id} data-layer-id={layer.id}>
                {layer.data.map((poly) => {
                  const pts = poly.polygon
                    .map((v) => {
                      const p = projectOrbitIso(v, yawDeg, pitchDeg, width, height, zoom);
                      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
                    })
                    .join(" ");
                  return (
                    <polygon
                      key={poly.id}
                      points={pts}
                      fill={rgbaToCss(poly.fillColor)}
                      stroke={rgbaToCss(poly.lineColor)}
                      strokeWidth={1.3}
                    />
                  );
                })}
              </g>
            );
          }

          if (layer.type === "LineLayer") {
            return (
              <g key={layer.id} data-layer-id={layer.id}>
                {layer.data.map((line) => {
                  const a = projectOrbitIso(line.sourcePosition, yawDeg, pitchDeg, width, height, zoom);
                  const b = projectOrbitIso(line.targetPosition, yawDeg, pitchDeg, width, height, zoom);
                  return (
                    <line
                      key={line.id}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={rgbaToCss(line.color)}
                      strokeWidth={Math.max(0.8, line.width)}
                      strokeDasharray={line.mode === "compression" ? "4 3" : undefined}
                    />
                  );
                })}
              </g>
            );
          }

          if (layer.type === "PathLayer") {
            return (
              <g key={layer.id} data-layer-id={layer.id}>
                {layer.data.map((pathItem) => {
                  if (pathItem.path.length < 2) return null;
                  const dAttr = pathItem.path
                    .map((v, idx) => {
                      const p = projectOrbitIso(v, yawDeg, pitchDeg, width, height, zoom);
                      return `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
                    })
                    .join(" ");
                  return (
                    <path
                      key={pathItem.id}
                      d={dAttr}
                      fill="none"
                      stroke={rgbaToCss(pathItem.color)}
                      strokeWidth={Math.max(1.8, pathItem.width)}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <title>{pathItem.label}</title>
                    </path>
                  );
                })}
              </g>
            );
          }

          if (layer.type === "ArcLayer") {
            return (
              <g key={layer.id} data-layer-id={layer.id}>
                {layer.data.map((arc) => {
                  const a = projectOrbitIso(arc.sourcePosition, yawDeg, pitchDeg, width, height, zoom);
                  const b = projectOrbitIso(arc.targetPosition, yawDeg, pitchDeg, width, height, zoom);
                  const cx = (a.x + b.x) / 2 + 18;
                  const cy = (a.y + b.y) / 2;
                  return (
                    <path
                      key={arc.id}
                      d={`M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`}
                      fill="none"
                      stroke={rgbaToCss(arc.sourceColor)}
                      strokeWidth={Math.max(1, arc.width * 0.7)}
                      strokeOpacity={0.55}
                    />
                  );
                })}
              </g>
            );
          }

          if (layer.type === "ScatterplotLayer") {
            const sorted = [...layer.data]
              .map((d) => ({ d, p: projectOrbitIso(d.position, yawDeg, pitchDeg, width, height, zoom) }))
              .sort((u, v) => u.p.depth - v.p.depth);
            return (
              <g key={layer.id} data-layer-id={layer.id}>
                {sorted.map(({ d, p }) => (
                  <circle
                    key={d.id}
                    cx={p.x}
                    cy={p.y}
                    r={Math.max(3.5, Math.min(13, d.radius * 0.65))}
                    fill={rgbaToCss(d.fillColor)}
                    stroke={rgbaToCss(d.lineColor)}
                    strokeWidth={1.4}
                  >
                    <title>{d.label}</title>
                  </circle>
                ))}
              </g>
            );
          }

          if (layer.type === "TextLayer") {
            return (
              <g key={layer.id} data-layer-id={layer.id}>
                {layer.data.map((txt) => {
                  const p = projectOrbitIso(txt.position, yawDeg, pitchDeg, width, height, zoom);
                  return (
                    <text
                      key={txt.id}
                      x={p.x}
                      y={p.y}
                      fontSize={Math.max(9, Math.min(12, txt.size - 1))}
                      fill={rgbaToCss(txt.color)}
                      textAnchor="middle"
                      fontFamily="Hiragino Sans, Noto Sans JP, sans-serif"
                    >
                      {txt.text}
                    </text>
                  );
                })}
              </g>
            );
          }

          return null;
        })}
      </svg>
    </div>
  );
}

export function SpiritDeckFieldView({
  nodes,
  dimensions,
  assessments,
  places,
  imprints,
  resonances,
  revisitLogStatus,
  onRevisitLogStatusChange,
  initialMode = "personal",
  forceSvgFallback = false,
}: SpiritDeckFieldViewProps) {
  const [mode, setMode] = useState<SpiritDeckMode>(initialMode);

  // Personal interior parameters
  const [sigmaUi, setSigmaUi] = useState<SigmaUiOption>(1.0);
  const [spectralInit, setSpectralInit] = useState(true);
  const [globalField, setGlobalField] = useState<GlobalFieldMode>("shell");

  // Field / Force multiplex wave parameters
  const [topology, setTopology] = useState<WaveTopology>("hub-mediated");
  const [coupling, setCoupling] = useState(0.09);
  const [damping, setDamping] = useState(0.06);
  const [dt, setDt] = useState(0.4);

  // Power of Dynamics parameters (JUN-1905)
  const [dynAlpha, setDynAlpha] = useState<number>(1.0);
  const [dynCoupling, setDynCoupling] = useState<number>(0.8);
  const [dynDelayTau, setDynDelayTau] = useState<number>(2);
  const [dynGainK, setDynGainK] = useState<number>(0.35);

  // Shared Orbit / fallback camera state
  const [yawDeg, setYawDeg] = useState(28);
  const [pitchDeg, setPitchDeg] = useState(30);
  const [zoom, setZoom] = useState(0.95);

  const webglAvailable = useMemo(
    () => (forceSvgFallback ? false : detectWebGlSupport()),
    [forceSvgFallback],
  );

  const personalSpec = useMemo(
    () =>
      buildPersonalInteriorDeckSpec({
        nodes,
        dimensions,
        assessments,
        params: { sigmaUi, spectralInit, globalField },
      }),
    [nodes, dimensions, assessments, sigmaUi, spectralInit, globalField],
  );

  const fieldSpec = useMemo(
    () =>
      buildFieldForceDeckSpec({
        places,
        imprints,
        resonances,
        revisitLogStatus,
        params: { coupling, damping, dt, topology, steps: 48 },
        currentDay: Number(assessments[0]?.windowEndDay ?? 110),
      }),
    [places, imprints, resonances, revisitLogStatus, coupling, damping, dt, topology, assessments],
  );

  const dynamicsSpec = useMemo(
    () =>
      buildDynamicsDeckSpec({
        alpha: dynAlpha,
        coupling: dynCoupling,
        delayTau: dynDelayTau,
        gainK: dynGainK,
        revisitLogStatus,
        placeMemoryR: 0.45,
        dampingA: 0.25,
      }),
    [dynAlpha, dynCoupling, dynDelayTau, dynGainK, revisitLogStatus],
  );

  const activeSpec =
    mode === "personal" ? personalSpec : mode === "field" ? fieldSpec : dynamicsSpec;

  const deckLayers = useMemo(
    () => (webglAvailable ? instantiateDeckLayers(activeSpec) : []),
    [webglAvailable, activeSpec],
  );

  const orbitView = useMemo(() => new OrbitView({ id: "spirit-orbit", orbitAxis: "Z" }), []);
  const orbitViewState: OrbitViewState = useMemo(
    () => ({
      target: [0, 0, 0],
      rotationX: pitchDeg,
      rotationOrbit: yawDeg,
      zoom: Math.log2(Math.max(0.25, zoom)),
    }),
    [pitchDeg, yawDeg, zoom],
  );

  const stabilityBadge =
    fieldSpec.summary.stabilityStatus === "stable"
      ? { label: "安定", cls: "spirit-deck-badge-jade" }
      : fieldSpec.summary.stabilityStatus === "marginal"
        ? { label: "境界注意", cls: "spirit-deck-badge-warn" }
        : { label: "発散警告", cls: "spirit-deck-badge-vermilion" };

  const dynStabilityBadge = !dynamicsSpec.summary.exactStable
    ? { label: "不安定 (|z_max|≥1)", cls: "spirit-deck-badge-vermilion" }
    : dynamicsSpec.summary.heuristicComparison === "conservative-safe"
      ? { label: "安定 (過保守差異)", cls: "spirit-deck-badge-warn" }
      : { label: "安定 (一致)", cls: "spirit-deck-badge-jade" };

  const activeLeverageReport = dynamicsSpec.leverage.custom ?? dynamicsSpec.leverage.fieldCaptured;
  const maxLeverageAbs = Math.max(
    1e-4,
    ...activeLeverageReport.levers.map((l) => l.absSensitivity),
  );

  return (
    <div className="spirit-deck-root" data-testid="spirit-deck-field-view">
      {/* Header & Epistemic Banner */}
      <div className="spirit-deck-header">
        <div>
          <h2 className="spirit-deck-title">
            個人面 × 場の力 — @osdk/react × deck.gl 3D 可視化 (Ink &amp; Washi)
          </h2>
          <p className="spirit-deck-subtitle">
            {activeSpec.epistemicLabel} · 外部タイル・ネットワーク通信ゼロ (G2) · 非診断・自己参照 (G3/G8)
          </p>
        </div>

        <div className="spirit-action-bar" role="group" aria-label="可視化モード切替">
          <button
            type="button"
            className={`spirit-deck-mode-btn ${mode === "personal" ? "is-active" : ""}`}
            aria-pressed={mode === "personal"}
            onClick={() => setMode("personal")}
          >
            個人面（感情テンセグリティ × 自己参照）
          </button>
          <button
            type="button"
            className={`spirit-deck-mode-btn ${mode === "field" ? "is-active" : ""}`}
            aria-pressed={mode === "field"}
            onClick={() => setMode("field")}
          >
            場の力（3層多層波 × 空間記憶 R(t)）
          </button>
          <button
            type="button"
            className={`spirit-deck-mode-btn ${mode === "dynamics" ? "is-active" : ""}`}
            aria-pressed={mode === "dynamics"}
            onClick={() => setMode("dynamics")}
          >
            力学（Power of Dynamics）
          </button>
        </div>
      </div>

      {/* Mode-Specific Controls */}
      {mode === "personal" ? (
        <div className="spirit-deck-controls" aria-label="個人面パラメータ制御">
          <div className="spirit-field">
            <label htmlFor="deck-sigma-select">RBF カーネル幅 σ (参照: 1.0)</label>
            <select
              id="deck-sigma-select"
              className="spirit-select"
              value={String(sigmaUi)}
              onChange={(e) => setSigmaUi(Number(e.target.value) as SigmaUiOption)}
            >
              {SIGMA_UI_OPTIONS.map((opt) => (
                <option key={opt} value={String(opt)}>
                  σ = {opt.toFixed(1)}{opt === 1.0 ? "（参照基準）" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="spirit-field">
            <label htmlFor="deck-global-field-select">幾何正則化 (globalField)</label>
            <select
              id="deck-global-field-select"
              className="spirit-select"
              value={globalField}
              onChange={(e) => setGlobalField(e.target.value as GlobalFieldMode)}
            >
              {GLOBAL_FIELD_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {GLOBAL_FIELD_LABELS_JA[opt]}
                </option>
              ))}
            </select>
          </div>

          <label className="spirit-deck-checkbox">
            <input
              type="checkbox"
              checked={spectralInit}
              onChange={(e) => setSpectralInit(e.target.checked)}
            />
            <span>spectralInit（L_sym 固有ベクトル初期化）</span>
          </label>

          <div className="spirit-deck-envelope" role="status" aria-label="N-1 暗号封筒ステータス">
            <span className="spirit-deck-badge spirit-deck-badge-jade">
              {personalSpec.n1EnvelopeStatus.schemaVersion}
            </span>
            <span className="spirit-mono">
              {personalSpec.n1EnvelopeStatus.cipherSuite} · {personalSpec.n1EnvelopeStatus.plaintextBytes} B plaintext
            </span>
          </div>
        </div>
      ) : mode === "field" ? (
        <div className="spirit-deck-controls" aria-label="場の力パラメータ制御">
          <div className="spirit-field">
            <label htmlFor="deck-topology-select">層間トポロジ</label>
            <select
              id="deck-topology-select"
              className="spirit-select"
              value={topology}
              onChange={(e) => setTopology(e.target.value as WaveTopology)}
            >
              {WAVE_TOPOLOGY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {TOPOLOGY_LABELS_JA[opt]}
                </option>
              ))}
            </select>
          </div>

          <div className="spirit-field">
            <label htmlFor="deck-coupling-select">層間結合 c</label>
            <select
              id="deck-coupling-select"
              className="spirit-select"
              value={String(coupling)}
              onChange={(e) => setCoupling(Number(e.target.value))}
            >
              {COUPLING_OPTIONS.map((opt) => (
                <option key={opt} value={String(opt)}>
                  c = {opt.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <div className="spirit-field">
            <label htmlFor="deck-damping-select">減衰 γ</label>
            <select
              id="deck-damping-select"
              className="spirit-select"
              value={String(damping)}
              onChange={(e) => setDamping(Number(e.target.value))}
            >
              {DAMPING_OPTIONS.map((opt) => (
                <option key={opt} value={String(opt)}>
                  γ = {opt.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          <div className="spirit-field">
            <label htmlFor="deck-dt-input">
              時間刻み dt: <span className="spirit-mono">{dt.toFixed(2)}</span>
            </label>
            <input
              id="deck-dt-input"
              type="range"
              min="0.15"
              max="1.05"
              step="0.05"
              value={dt}
              onChange={(e) => setDt(Number(e.target.value))}
              className="spirit-deck-range"
            />
          </div>

          {onRevisitLogStatusChange && (
            <div className="spirit-field">
              <label htmlFor="deck-revisit-status-select">再訪問ログ区分 (JUN-1898 / JUN-1901)</label>
              <select
                id="deck-revisit-status-select"
                className="spirit-select"
                value={revisitLogStatus}
                onChange={(e) => onRevisitLogStatusChange(e.target.value as RevisitLogStatus)}
              >
                {(Object.keys(REVISIT_LOG_STATUS_LABELS_JA) as RevisitLogStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {REVISIT_LOG_STATUS_LABELS_JA[st]}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            role="status"
            aria-label="Jury 離散安定性判定"
            className="spirit-deck-status-chip"
          >
            <span className={`spirit-deck-badge ${stabilityBadge.cls}`}>
              Jury 安定性: {stabilityBadge.label}
            </span>
            <span className="spirit-mono">
              dt²·λmax = {fieldSpec.summary.spectralParam.toFixed(3)} / 4.000
              {" · "}
              E(T)/E(0) ={" "}
              {Number.isFinite(fieldSpec.summary.energyRatio)
                ? fieldSpec.summary.energyRatio.toFixed(3)
                : "∞ (発散)"}
            </span>
          </div>
        </div>
      ) : (
        <div className="spirit-deck-controls" aria-label="力学パラメータ制御">
          <div className="spirit-field">
            <label htmlFor="deck-dyn-alpha-select">個人復元力 α</label>
            <select
              id="deck-dyn-alpha-select"
              className="spirit-select"
              value={String(dynAlpha)}
              onChange={(e) => setDynAlpha(Number(e.target.value))}
            >
              {DYN_ALPHA_OPTIONS.map((opt) => (
                <option key={opt} value={String(opt)}>
                  α = {opt.toFixed(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="spirit-field">
            <label htmlFor="deck-dyn-coupling-select">場結合 c</label>
            <select
              id="deck-dyn-coupling-select"
              className="spirit-select"
              value={String(dynCoupling)}
              onChange={(e) => setDynCoupling(Number(e.target.value))}
            >
              {DYN_COUPLING_OPTIONS.map((opt) => (
                <option key={opt} value={String(opt)}>
                  c = {opt.toFixed(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="spirit-field">
            <label htmlFor="deck-dyn-delay-select">遅延 τ</label>
            <select
              id="deck-dyn-delay-select"
              className="spirit-select"
              value={String(dynDelayTau)}
              onChange={(e) => setDynDelayTau(Number(e.target.value))}
            >
              {FEEDBACK_DELAY_GRID.map((opt) => (
                <option key={opt} value={String(opt)}>
                  τ = {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="spirit-field">
            <label htmlFor="deck-dyn-gain-select">ゲイン K</label>
            <select
              id="deck-dyn-gain-select"
              className="spirit-select"
              value={String(dynGainK)}
              onChange={(e) => setDynGainK(Number(e.target.value))}
            >
              {FEEDBACK_GAIN_GRID.map((opt) => (
                <option key={opt} value={String(opt)}>
                  K = {opt.toFixed(2)}
                </option>
              ))}
            </select>
          </div>

          {onRevisitLogStatusChange && (
            <div className="spirit-field">
              <label htmlFor="deck-dyn-revisit-select">再訪問ログ区分 (JUN-1901)</label>
              <select
                id="deck-dyn-revisit-select"
                className="spirit-select"
                value={revisitLogStatus}
                onChange={(e) => onRevisitLogStatusChange(e.target.value as RevisitLogStatus)}
              >
                {(Object.keys(REVISIT_LOG_STATUS_LABELS_JA) as RevisitLogStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {REVISIT_LOG_STATUS_LABELS_JA[st]}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            role="status"
            aria-label="JUN-1250 遅延安定性判定"
            className="spirit-deck-status-chip"
          >
            <span className={`spirit-deck-badge ${dynStabilityBadge.cls}`}>
              {dynStabilityBadge.label}
            </span>
            <span className="spirit-mono">
              τ·K = {dynamicsSpec.summary.delayTimesGain.toFixed(2)}{" "}
              ({dynamicsSpec.summary.jun1250HeuristicSafe ? "< 1 safe" : "≥ 1 warn"})
              {" · "}
              |z_max| = {dynamicsSpec.summary.spectralRadius.toFixed(3)}
              {" · "}
              {COMPARISON_LABELS_JA[dynamicsSpec.summary.heuristicComparison]}
            </span>
          </div>
        </div>
      )}

      {/* Viewport Toolbar */}
      <div className="spirit-deck-viewport-bar">
        <div className="spirit-mono" style={{ fontSize: "0.82rem", color: INK_WASHI_PALETTE.sumiMuted }}>
          {mode === "personal"
            ? `nodes=${personalSpec.summary.nodeCount} · edges=${personalSpec.summary.edgeCount} · tension比=${personalSpec.summary.tensionRatio.toFixed(2)} · λ₂=${personalSpec.summary.spectralGap.toFixed(3)} · PR=${personalSpec.summary.participationRatio.toFixed(2)}`
            : mode === "field"
              ? `grid=${fieldSpec.summary.gridWidth}×${fieldSpec.summary.gridHeight}×3 (${fieldSpec.summary.totalNodes}) · arcs=${fieldSpec.summary.crossLayerArcCount} · λmax=${fieldSpec.summary.lambdaMax.toFixed(3)} · 2·dmax·dt²=${fieldSpec.summary.gershgorinParam.toFixed(3)}`
              : `D=${dynamicsSpec.summary.dominanceRatio !== null ? dynamicsSpec.summary.dominanceRatio.toFixed(3) : "null"} (${DOMINANCE_REGIME_LABELS_JA[dynamicsSpec.summary.dominanceRegime]}) · h_c=${dynamicsSpec.summary.theoreticalTippingH.toFixed(4)} · hysteresis=${dynamicsSpec.summary.hysteresisArea.toFixed(3)}`}
        </div>
        <div className="spirit-action-bar" role="group" aria-label="カメラ操作">
          <button type="button" className="spirit-btn" onClick={() => setYawDeg((v) => (v - 18 + 360) % 360)}>
            左回転
          </button>
          <button type="button" className="spirit-btn" onClick={() => setYawDeg((v) => (v + 18) % 360)}>
            右回転
          </button>
          <button type="button" className="spirit-btn" onClick={() => setPitchDeg((v) => Math.max(-65, Math.min(80, v + 12)))}>
            傾き
          </button>
          <button type="button" className="spirit-btn" onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}>
            拡大
          </button>
          <button type="button" className="spirit-btn" onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))}>
            縮小
          </button>
        </div>
      </div>

      {/* 3D deck.gl Canvas OR Isometric SVG Fallback */}
      <div className="spirit-deck-canvas-container">
        {webglAvailable ? (
          <DeckGL
            views={orbitView}
            initialViewState={orbitViewState}
            controller={true}
            layers={deckLayers}
            style={{ position: "relative", width: "100%", height: "420px", background: INK_WASHI_PALETTE.paper }}
            onViewStateChange={({ viewState }) => {
              const vs = viewState as OrbitViewState;
              if (typeof vs.rotationOrbit === "number") setYawDeg(vs.rotationOrbit);
              if (typeof vs.rotationX === "number") setPitchDeg(vs.rotationX);
              if (typeof vs.zoom === "number") setZoom(Math.pow(2, vs.zoom));
            }}
          />
        ) : (
          <IsoSvgFallback
            spec={activeSpec}
            yawDeg={yawDeg}
            pitchDeg={pitchDeg}
            zoom={zoom}
            ariaLabel={
              mode === "personal"
                ? `個人面 感情テンセグリティ等角投影 (${personalSpec.summary.nodeCount} ノード, ${personalSpec.summary.edgeCount} エッジ)`
                : mode === "field"
                  ? `場の力 3層多層波等角投影 (${fieldSpec.summary.totalNodes} ノード, ${fieldSpec.summary.crossLayerArcCount} 層間アーク)`
                  : `力学 3D 二重井戸ポテンシャルとヒステリシス軌道 (h_c=${dynamicsSpec.summary.theoreticalTippingH.toFixed(4)}, 面積=${dynamicsSpec.summary.hysteresisArea.toFixed(3)})`
            }
          />
        )}
      </div>

      {/* Mode-Specific Accessible Readouts */}
      {mode === "personal" ? (
        <div className="spirit-deck-details">
          <div className="spirit-deck-note">
            <strong>認識論的注記 (G3/G10):</strong> {personalSpec.summary.sigmaReferenceNote}
            <br />
            {personalSpec.summary.nonDiagnosticNotice}
          </div>

          <div className="spirit-deck-card">
            <h3>SAMHSA / Swarbrick 8 次元 自己差分 (delta-vs-self・非合算・順位付けなし)</h3>
            <ul className="spirit-deck-dim-list" aria-label="自己差分 8 次元サマリー">
              {personalSpec.dimensionsSummary.map((dim) => (
                <li key={dim.dimensionId} className="spirit-deck-dim-item">
                  <span>
                    <strong>{dim.displayName}</strong>{" "}
                    <span className="spirit-mono" style={{ fontSize: "0.78rem" }}>
                      ({dim.adrAxisMapping})
                    </span>
                  </span>
                  <span className="spirit-mono">
                    {dim.status === "ok" && dim.deltaMilli !== null
                      ? `${dim.deltaMilli >= 0 ? "+" : ""}${dim.deltaMilli} milli-z (C=${dim.currentCount}, B=${dim.baselineCount})`
                      : dim.status === "insufficient"
                        ? `履歴不足 (C=${dim.currentCount}, B=${dim.baselineCount})`
                        : "未観測 (unknown)"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : mode === "field" ? (
        <div className="spirit-deck-details">
          <div
            role="status"
            className={
              fieldSpec.summary.unloggedPlaceCount > 0
                ? "spirit-deck-note is-warn"
                : "spirit-deck-note"
            }
          >
            <strong>
              再訪問ガード ({fieldSpec.summary.evidenceRef} / JUN-1901):
            </strong>{" "}
            revisitLogStatus = <span className="spirit-mono">{revisitLogStatus}</span>
            {fieldSpec.summary.unloggedPlaceCount > 0
              ? ` — ${fieldSpec.summary.unloggedPlaceCount} 拠点で未記録 (unlogged) のため R(t) を fail-closed (retention: null) に遮断中。`
              : " — 再訪問記録に基づき R(t) を算出中（未較正仮定）。"}
            <br />
            {fieldSpec.summary.nonPhysicalNotice}
          </div>

          <div className="spirit-deck-card">
            <h3>空間記憶 R(t) アンカー一覧 (fail-closed)</h3>
            <div className="spirit-table-wrap">
              <table className="spirit-table">
                <thead>
                  <tr>
                    <th>場所</th>
                    <th>滞在年数</th>
                    <th>再訪問区分</th>
                    <th>R(t) 状態 / 平均保持</th>
                  </tr>
                </thead>
                <tbody>
                  {fieldSpec.placesPersistence.map((p) => (
                    <tr key={p.placeId}>
                      <td>
                        <strong>{p.name}</strong>
                      </td>
                      <td className="spirit-mono">{p.occupancyYears} 年</td>
                      <td className="spirit-mono">{p.revisitLogStatus}</td>
                      <td>
                        {p.persistenceStatus === "computed" && p.retention !== null ? (
                          <span className="spirit-deck-badge spirit-deck-badge-jade">
                            算出済 R={p.retention.toFixed(3)}
                          </span>
                        ) : (
                          <span className="spirit-deck-badge spirit-deck-badge-vermilion">
                            遮断 (retention: null)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="spirit-deck-details">
          <div
            role="status"
            className={
              dynamicsSpec.summary.unloggedFailClosed
                ? "spirit-deck-note is-warn"
                : "spirit-deck-note"
            }
          >
            <strong>
              Power of Dynamics ({dynamicsSpec.summary.evidenceRef}):
            </strong>{" "}
            {dynamicsSpec.summary.unloggedFailClosed
              ? "revisitLogStatus = unlogged のため、支配比 D および多尺度回復半減期を fail-closed（unidentifiable-unlogged-revisit）遮断中。"
              : `支配比 D = ${dynamicsSpec.summary.dominanceRatio?.toFixed(3)}（${DOMINANCE_REGIME_LABELS_JA[dynamicsSpec.summary.dominanceRegime]}）· 理論転移閾値 h_c = ${dynamicsSpec.summary.theoreticalTippingH.toFixed(6)} · ヒステリシス面積 = ${dynamicsSpec.summary.hysteresisArea.toFixed(4)}`}
            <br />
            {dynamicsSpec.summary.nonPhysicalNoticeJa}
          </div>

          <div className="spirit-deck-metrics-grid">
            <div className="spirit-deck-card">
              <h3>二重井戸ヒステリシス &amp; 臨界減速 (CSD)</h3>
              <ul className="spirit-deck-dim-list" aria-label="ヒステリシス・臨界減速指標">
                <li className="spirit-deck-dim-item">
                  <span>理論転移点 h_c</span>
                  <span className="spirit-mono">
                    {dynamicsSpec.summary.theoreticalTippingH.toFixed(6)} (u_c={dynamicsSpec.summary.theoreticalTippingU.toFixed(4)})
                  </span>
                </li>
                <li className="spirit-deck-dim-item">
                  <span>ヒステリシス面積</span>
                  <span className="spirit-mono">{dynamicsSpec.summary.hysteresisArea.toFixed(4)}</span>
                </li>
                <li className="spirit-deck-dim-item">
                  <span>前進 / 後退 跳躍点</span>
                  <span className="spirit-mono">
                    {dynamicsSpec.summary.hJumpForward?.toFixed(3) ?? "n/a"} / {dynamicsSpec.summary.hJumpBackward?.toFixed(3) ?? "n/a"}
                  </span>
                </li>
                <li className="spirit-deck-dim-item">
                  <span>臨界減速 (ρ₁・分散上昇)</span>
                  <span className="spirit-mono">
                    前進={dynamicsSpec.summary.csdForwardDetected ? "検出" : "未達"} / 後退={dynamicsSpec.summary.csdBackwardDetected ? "検出" : "未達"}
                  </span>
                </li>
              </ul>
            </div>

            <div className="spirit-deck-card">
              <h3>介入レバレッジ順位 (∂Outcome / ∂log p)</h3>
              <p className="spirit-deck-subtitle" style={{ marginBottom: "0.5rem" }}>
                最上位レバレッジ:{" "}
                <strong>{activeLeverageReport.topLever.labelJa}</strong>
                {activeLeverageReport.fieldBeatsIndividual
                  ? "（場・ループ側介入が個人復元力 α を上回る）"
                  : "（個人復元力 α が優位）"}
              </p>
              <ul className="spirit-deck-leverage-list" aria-label="介入レバレッジ一覧">
                {activeLeverageReport.levers.map((lever) => {
                  const pct = Math.min(100, Math.round((lever.absSensitivity / maxLeverageAbs) * 100));
                  const isTop = lever.rank === 1;
                  return (
                    <li
                      key={lever.leverId}
                      className={`spirit-deck-leverage-item ${isTop ? "is-top" : ""}`}
                    >
                      <div className="spirit-deck-leverage-head">
                        <span>
                          #{lever.rank} <strong>{lever.labelJa}</strong>
                          {isTop && (
                            <span className="spirit-deck-badge spirit-deck-badge-jade" style={{ marginLeft: "0.4rem" }}>
                              最優先
                            </span>
                          )}
                        </span>
                        <span className="spirit-mono">
                          {lever.sensitivity >= 0 ? "+" : ""}
                          {lever.sensitivity.toFixed(4)}
                        </span>
                      </div>
                      <div className="spirit-deck-leverage-track" aria-hidden="true">
                        <div
                          className={`spirit-deck-leverage-fill ${lever.locus === "individual" ? "is-individual" : "is-field"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="spirit-deck-card">
            <h3>多尺度回復時間 (lived-home vs transient vs unlogged)</h3>
            <div className="spirit-table-wrap">
              <table className="spirit-table">
                <thead>
                  <tr>
                    <th>プロファイル</th>
                    <th>状態</th>
                    <th>λ (/day)</th>
                    <th>回復半減期 (model d)</th>
                    <th>盆地深度 proxy</th>
                  </tr>
                </thead>
                <tbody>
                  {dynamicsSpec.recovery.profiles.map((prof) => (
                    <tr key={prof.profile}>
                      <td className="spirit-mono">{prof.profile}</td>
                      <td>
                        {prof.status === "computed" ? (
                          <span className="spirit-deck-badge spirit-deck-badge-jade">算出済</span>
                        ) : (
                          <span className="spirit-deck-badge spirit-deck-badge-vermilion">
                            unidentifiable-unlogged-revisit
                          </span>
                        )}
                      </td>
                      <td className="spirit-mono">{prof.lambdaPerDay ?? "null"}</td>
                      <td className="spirit-mono">{prof.recoveryHalfLifeDays ?? "null"}</td>
                      <td className="spirit-mono">{prof.basinDepthProxy ?? "null"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
