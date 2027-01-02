import { useMemo, useState } from "react";
import { DeckGL } from "@deck.gl/react";
import { OrbitView, type OrbitViewState } from "@deck.gl/core";
import {
  GLOBAL_FIELD_OPTIONS,
  INK_WASHI_PALETTE,
  SIGMA_UI_OPTIONS,
  WAVE_TOPOLOGY_OPTIONS,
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
  REVISIT_LOG_STATUS_LABELS_JA,
  type RevisitLogStatus,
} from "../lib/revisit-tracking";

export type SpiritDeckMode = "personal" | "field";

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

  const activeSpec = mode === "personal" ? personalSpec : fieldSpec;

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
      ) : (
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
      )}

      {/* Viewport Toolbar */}
      <div className="spirit-deck-viewport-bar">
        <div className="spirit-mono" style={{ fontSize: "0.82rem", color: INK_WASHI_PALETTE.sumiMuted }}>
          {mode === "personal"
            ? `nodes=${personalSpec.summary.nodeCount} · edges=${personalSpec.summary.edgeCount} · tension比=${personalSpec.summary.tensionRatio.toFixed(2)} · λ₂=${personalSpec.summary.spectralGap.toFixed(3)} · PR=${personalSpec.summary.participationRatio.toFixed(2)}`
            : `grid=${fieldSpec.summary.gridWidth}×${fieldSpec.summary.gridHeight}×3 (${fieldSpec.summary.totalNodes}) · arcs=${fieldSpec.summary.crossLayerArcCount} · λmax=${fieldSpec.summary.lambdaMax.toFixed(3)} · 2·dmax·dt²=${fieldSpec.summary.gershgorinParam.toFixed(3)}`}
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
                : `場の力 3層多層波等角投影 (${fieldSpec.summary.totalNodes} ノード, ${fieldSpec.summary.crossLayerArcCount} 層間アーク)`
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
      ) : (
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
      )}
    </div>
  );
}
