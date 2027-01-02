import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useObservableClient, useOsdkAction, useOsdkObjects } from "@osdk/react";
import { useOsdkTheme } from "@osdk/react-components/experimental/theme";
import {
  DomesticPlace,
  PersonalObservation,
  PlaceMemoryImprint,
  PlaceResonanceLinkRecord,
  SpiritAuditRecord,
  SpiritManifoldSnapshot,
  SpiritNode,
  SpiritResearchHypothesis,
  SpiritResearchStage,
  WellbecomingAttunementContext,
  WellbecomingDimension,
  WellbecomingWindowAssessment,
  clearDeviceOnlyPersonalData,
  computeSpiritManifoldSnapshot,
  computeWellbecomingAssessment,
  linkPlaceSpiritResonance,
  proposeAttunementContext,
  recordPersonalObservation,
  recordPlaceMemoryImprint,
  registerDomesticPlace,
  revisitPlaceMemoryImprint,
  updateAttunementContextStatus,
  upsertSpiritNode,
  validateWellbecomingExport,
} from "@awai/spirit-sdk";
import { HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM } from "../../ontology/axioms.mts";
import type { SpiritClientBundle, SpiritRouteState } from "../lib/spirit-osdk-client";
import { ALLOWED_ATTUNEMENT_USE_CATEGORIES } from "../lib/semantic-ui-bridge";
import {
  H2_REVISIT_BLOCKER_LABELS_JA,
  REVISIT_LOG_STATUS_LABELS_JA,
  type RevisitLogStatus,
  type RevisitTrackedObservation,
  validateH2RevisitLogging,
} from "../lib/revisit-tracking";
import { EMOTION_KEYS, type SpiritEdge } from "../lib/spirit-physics-engine";
import {
  SpiritActionConfirmDialog,
  type SpiritValidationPreview,
} from "./SpiritActionConfirmDialog";
import { SpiritManifoldCanvas, type ManifoldNodeView } from "./SpiritManifoldCanvas";
import { SpiritDeckFieldView } from "./SpiritDeckFieldView";

type TabKey = "spirit" | "wellbecoming" | "attunement" | "places" | "research" | "deck";

const TAB_ITEMS: ReadonlyArray<{ key: TabKey; label: string }> = [
  { key: "spirit", label: "Spirit 3D 可視化" },
  { key: "wellbecoming", label: "Well-becoming 分析基盤" },
  { key: "attunement", label: "OSDK 整えコンテキスト" },
  { key: "places", label: "家・空間の記憶 (Spirit 残留)" },
  { key: "research", label: "Research 整理 & OSDK 監査" },
  { key: "deck", label: "個人面×場の力 (deck.gl)" },
];

type Row = Record<string, unknown>;

interface SpiritViewState {
  stages: Row[];
  hypotheses: Row[];
  dimensions: Row[];
  observations: Row[];
  assessments: Row[];
  nodes: Row[];
  snapshots: Row[];
  contexts: Row[];
  places: Row[];
  imprints: Row[];
  resonances: Row[];
  audits: Row[];
}

function extractValidationPreview(
  res: unknown,
  previewLines: string[],
): SpiritValidationPreview {
  const payload = res as {
    result?: string;
    submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
    validation?: {
      result?: string;
      submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
    };
  };
  const v = payload?.validation ?? payload;
  if (v && v.result !== "VALID") {
    const reason =
      v.submissionCriteria?.find((c) => c.configuredFailureMessage)?.configuredFailureMessage ??
      "OSDK VALIDATE_ONLY で拒否されました。";
    return { valid: false, reason };
  }
  return { valid: true, previewLines };
}

function safeJsonParse<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface SpiritAppProps {
  bundle: SpiritClientBundle;
}

export function SpiritApp({ bundle }: SpiritAppProps) {
  const { resolvedTheme, setTheme } = useOsdkTheme();
  const observableClient = useObservableClient();
  const [tab, setTab] = useState<TabKey>("spirit");
  const [routeState, setRouteState] = useState<SpiritRouteState>(bundle.getRouteState());

  // Tab-local controlled form inputs
  const [sigmaInput, setSigmaInput] = useState("1.0");
  const [newNodeEmotion, setNewNodeEmotion] = useState("calm");
  const [obsDimId, setObsDimId] = useState("dim:emotional");
  const [obsPermille, setObsPermille] = useState("710");
  const [ctxCategory, setCtxCategory] = useState<string>("environmental-attunement");
  const [ctxSensoryBound, setCtxSensoryBound] = useState("0.28");
  const [newPlaceYears, setNewPlaceYears] = useState("3.5");
  const [newImprintPlaceId, setNewImprintPlaceId] = useState("place:home-living-study");
  const [newImprintEmotion, setNewImprintEmotion] = useState("calm");
  const [newImprintCue, setNewImprintCue] = useState("夕方のランプ・本の匂い");
  const [revisitLogStatus, setRevisitLogStatus] = useState<RevisitLogStatus>("logged");

  const tabRefs = useRef<Record<TabKey, HTMLButtonElement | null>>({
    spirit: null,
    wellbecoming: null,
    attunement: null,
    places: null,
    research: null,
    deck: null,
  });

  const stagesQuery = useOsdkObjects(SpiritResearchStage, { pageSize: 50 });
  const hypothesesQuery = useOsdkObjects(SpiritResearchHypothesis, { pageSize: 50 });
  const dimensionsQuery = useOsdkObjects(WellbecomingDimension, { pageSize: 50 });
  const observationsQuery = useOsdkObjects(PersonalObservation, { pageSize: 200 });
  const assessmentsQuery = useOsdkObjects(WellbecomingWindowAssessment, { pageSize: 50 });
  const nodesQuery = useOsdkObjects(SpiritNode, { pageSize: 100 });
  const snapshotsQuery = useOsdkObjects(SpiritManifoldSnapshot, { pageSize: 20 });
  const contextsQuery = useOsdkObjects(WellbecomingAttunementContext, { pageSize: 50 });
  const placesQuery = useOsdkObjects(DomesticPlace, { pageSize: 50 });
  const imprintsQuery = useOsdkObjects(PlaceMemoryImprint, { pageSize: 100 });
  const resonancesQuery = useOsdkObjects(PlaceResonanceLinkRecord, { pageSize: 50 });
  const auditsQuery = useOsdkObjects(SpiritAuditRecord, { pageSize: 50 });

  const computeSnapshotAct = useOsdkAction(computeSpiritManifoldSnapshot);
  const upsertNodeAct = useOsdkAction(upsertSpiritNode);
  const recordObsAct = useOsdkAction(recordPersonalObservation);
  const computeAssessmentAct = useOsdkAction(computeWellbecomingAssessment);
  const validateExportAct = useOsdkAction(validateWellbecomingExport);
  const clearDeviceDataAct = useOsdkAction(clearDeviceOnlyPersonalData);
  const updateContextStatusAct = useOsdkAction(updateAttunementContextStatus);
  const proposeContextAct = useOsdkAction(proposeAttunementContext);
  const registerPlaceAct = useOsdkAction(registerDomesticPlace);
  const recordImprintAct = useOsdkAction(recordPlaceMemoryImprint);
  const revisitImprintAct = useOsdkAction(revisitPlaceMemoryImprint);
  const linkResonanceAct = useOsdkAction(linkPlaceSpiritResonance);

  const data: SpiritViewState = useMemo(
    () => ({
      stages: (stagesQuery.data ?? []) as unknown as Row[],
      hypotheses: (hypothesesQuery.data ?? []) as unknown as Row[],
      dimensions: (dimensionsQuery.data ?? []) as unknown as Row[],
      observations: (observationsQuery.data ?? []) as unknown as Row[],
      assessments: (assessmentsQuery.data ?? []) as unknown as Row[],
      nodes: (nodesQuery.data ?? []) as unknown as Row[],
      snapshots: (snapshotsQuery.data ?? []) as unknown as Row[],
      contexts: (contextsQuery.data ?? []) as unknown as Row[],
      places: (placesQuery.data ?? []) as unknown as Row[],
      imprints: (imprintsQuery.data ?? []) as unknown as Row[],
      resonances: (resonancesQuery.data ?? []) as unknown as Row[],
      audits: (auditsQuery.data ?? []) as unknown as Row[],
    }),
    [
      stagesQuery.data,
      hypothesesQuery.data,
      dimensionsQuery.data,
      observationsQuery.data,
      assessmentsQuery.data,
      nodesQuery.data,
      snapshotsQuery.data,
      contextsQuery.data,
      placesQuery.data,
      imprintsQuery.data,
      resonancesQuery.data,
      auditsQuery.data,
    ],
  );

  const loading =
    stagesQuery.isLoading ||
    hypothesesQuery.isLoading ||
    dimensionsQuery.isLoading ||
    observationsQuery.isLoading ||
    assessmentsQuery.isLoading ||
    nodesQuery.isLoading ||
    snapshotsQuery.isLoading ||
    contextsQuery.isLoading ||
    placesQuery.isLoading ||
    imprintsQuery.isLoading ||
    resonancesQuery.isLoading ||
    auditsQuery.isLoading;

  const firstQueryError =
    stagesQuery.error ??
    hypothesesQuery.error ??
    dimensionsQuery.error ??
    observationsQuery.error ??
    assessmentsQuery.error ??
    nodesQuery.error ??
    snapshotsQuery.error ??
    contextsQuery.error ??
    placesQuery.error ??
    imprintsQuery.error ??
    resonancesQuery.error ??
    auditsQuery.error;
  const loadError = firstQueryError
    ? firstQueryError instanceof Error
      ? firstQueryError.message
      : String(firstQueryError)
    : null;

  const refreshAll = useCallback(async () => {
    await observableClient.invalidateAll();
  }, [observableClient]);

  useEffect(() => {
    const unsubEngine = bundle.engine.subscribe(() => {
      void observableClient.invalidateAll();
    });
    const unsubRoute = bundle.subscribeRoute(() => {
      setRouteState(bundle.getRouteState());
    });
    return () => {
      unsubEngine();
      unsubRoute();
    };
  }, [bundle, observableClient]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, currentIdx: number) {
    let targetIdx: number | null = null;
    if (event.key === "ArrowRight") targetIdx = (currentIdx + 1) % TAB_ITEMS.length;
    else if (event.key === "ArrowLeft")
      targetIdx = (currentIdx - 1 + TAB_ITEMS.length) % TAB_ITEMS.length;
    else if (event.key === "Home") targetIdx = 0;
    else if (event.key === "End") targetIdx = TAB_ITEMS.length - 1;

    if (targetIdx !== null) {
      event.preventDefault();
      const next = TAB_ITEMS[targetIdx];
      setTab(next.key);
      tabRefs.current[next.key]?.focus();
    }
  }

  const isDark = resolvedTheme === "dark";
  const latestSnapshot = data.snapshots[0];
  const latestAssessment = data.assessments[0];
  const latestAudit = data.audits[0];
  const dimResults = safeJsonParse<
    Record<string, { status: string; deltaMilli?: number; currentCount?: number; baselineCount?: number }>
  >(latestAssessment?.dimensionResultsJson, {});

  const canvasNodes: ManifoldNodeView[] = data.nodes.map((n) => ({
    nodeId: String(n.nodeId),
    label: String(n.label),
    nodeKind: String(n.nodeKind ?? "word-association"),
    posX: Number(n.posX ?? 0),
    posY: Number(n.posY ?? 0),
    posZ: Number(n.posZ ?? 0),
    surprisalEnergy: Number(n.surprisalEnergy ?? 0.5),
    fixedAnchor: Boolean(n.fixedAnchor),
  }));
  const canvasEdges = safeJsonParse<SpiritEdge[]>(latestSnapshot?.edgesJson, []);
  const canvasEigenvalues = safeJsonParse<number[]>(latestSnapshot?.eigenvaluesJson, []);

  const h2RevisitValidation = useMemo(() => {
    const referenceDay = Number(latestAssessment?.windowEndDay ?? 110);
    const observations: RevisitTrackedObservation[] = data.imprints.map((imp) => {
      const lastDay = Number(imp.lastRevisitedDay ?? referenceDay);
      const rawCount = Number(imp.revisitCount);
      const rawRetention = imp.retentionStrength === null || imp.retentionStrength === undefined
        ? null
        : Number(imp.retentionStrength);
      return {
        spaceId: String(imp.placeId ?? ""),
        elapsedDays: Math.max(0, referenceDay - lastDay),
        revisitLogStatus,
        revisitCount:
          revisitLogStatus === "unlogged"
            ? null
            : revisitLogStatus === "controlled-zero"
              ? 0
              : Number.isFinite(rawCount)
                ? rawCount
                : null,
        observedRetention: rawRetention,
      };
    });
    return validateH2RevisitLogging(observations);
  }, [data.imprints, latestAssessment?.windowEndDay, revisitLogStatus]);

  return (
    <div className="spirit-shell">
      <header className="spirit-header">
        <div>
          <h1>Awai Spirit — Spirit in Physics × Well-becoming OSDK</h1>
          <p className="spirit-subtitle">
            感情カーネル・テンセグリティ可視化 × 自己参照 Well-becoming 分析 × 家・思い出・Spirit 残留モデル ·{" "}
            <span className="spirit-mono">ri.ontology.yataverse.ontology.spirit</span>
          </p>
        </div>
        <div className="spirit-meta-badges">
          <span className="spirit-badge spirit-badge-success">端末内限定 (G2)</span>
          <span className="spirit-badge spirit-badge-info">非診断・自己参照 (G3/G8)</span>
          <span className="spirit-badge spirit-badge-warn">経路: {routeState.route}</span>
          <button
            type="button"
            className="spirit-btn"
            onClick={() => setTheme(isDark ? "light" : "dark")}
          >
            {isDark ? "ライトテーマへ切替" : "ダークテーマへ切替"}
          </button>
        </div>
      </header>

      <div className="spirit-tablist" role="tablist" aria-label="Awai Spirit セクション">
        {TAB_ITEMS.map((item, idx) => (
          <button
            key={item.key}
            ref={(el) => {
              tabRefs.current[item.key] = el;
            }}
            id={`spirit-tab-${item.key}`}
            role="tab"
            type="button"
            className="spirit-tab"
            aria-selected={tab === item.key}
            aria-controls={`spirit-panel-${item.key}`}
            tabIndex={tab === item.key ? 0 : -1}
            onClick={() => setTab(item.key)}
            onKeyDown={(e) => handleTabKeyDown(e, idx)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loadError && (
        <div role="alert" className="spirit-alert">
          OSDK 読み込みエラー: {loadError}
        </div>
      )}

      {loading && (
        <div role="status" className="spirit-banner">
          OSDK オントロジーを読み込み中...
        </div>
      )}

      {/* TAB 1: Spirit 3D 可視化 */}
      <section
        id="spirit-panel-spirit"
        role="tabpanel"
        aria-labelledby="spirit-tab-spirit"
        hidden={tab !== "spirit"}
      >
        {tab === "spirit" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="spirit-banner">
              <strong>認識論的注記 (G3/G10):</strong>{" "}
              この 3D テンセグリティ構造は 10 次元感情カーネルとグラフ・ラプラシアンによる探索的な構造可視化であり、臨床診断や独立生命体の実在証明ではありません。基準は常に本人の過去スナップショットのみです。
            </div>

            <SpiritManifoldCanvas
              nodes={canvasNodes}
              edges={canvasEdges}
              eigenvalues={canvasEigenvalues}
              spectralGap={Number(latestSnapshot?.spectralGap ?? 0)}
              participationRatio={Number(latestSnapshot?.participationRatio ?? 0)}
              tensegrityStress={Number(latestSnapshot?.tensegrityStress ?? 0)}
              selfDeltaDistance={Number(latestSnapshot?.selfDeltaDistance ?? 0)}
              coherenceIndex={Number(latestSnapshot?.coherenceIndex ?? 0)}
            />

            <div className="spirit-grid">
              <div className="spirit-card">
                <h2>多様体スナップショット再計算 (RBF × L_sym × Tensegrity)</h2>
                <div className="spirit-field">
                  <label htmlFor="sigma-ui-input">RBF カーネル幅倍率 (sigmaUi: 0.15 .. 4.0)</label>
                  <input
                    id="sigma-ui-input"
                    className="spirit-input"
                    type="text"
                    value={sigmaInput}
                    onChange={(e) => setSigmaInput(e.target.value)}
                  />
                </div>
                <SpiritActionConfirmDialog
                  title="Spirit 多様体再計算"
                  triggerLabel="多様体スナップショットを計算 (OSDK)"
                  showTextInput={false}
                  getCurrentRoute={() => bundle.getRouteState().route}
                  runWithBoundRoute={bundle.runWithBoundRoute}
                  buildParameters={() => ({
                    snapshotId: `snap:sigma-${Date.now()}`,
                    title: `Spirit Manifold (sigma=${Number(sigmaInput || 1).toFixed(2)})`,
                    windowEndDay: 110,
                    nodeCount: data.nodes.length,
                    edgeCount: canvasEdges.length,
                    sigmaUi: Number(sigmaInput || 1),
                    sigmaEff: 1.0,
                    spectralGap: 0,
                    participationRatio: 0,
                    tensegrityStress: 0,
                    selfDeltaDistance: 0,
                    coherenceIndex: 0,
                    edgesJson: "[]",
                    eigenvaluesJson: "[]",
                    modelStatus: "exploratory-local-computed",
                    deviceOnlyFlag: true,
                    computedAt: new Date().toISOString(),
                  })}
                  validateDryRun={async (params) => {
                    const res = await computeSnapshotAct.validateAction(params as never);
                    return extractValidationPreview(res, [
                      `ノード数: ${data.nodes.length}`,
                      `sigmaUi: ${params.sigmaUi}`,
                      "自己差分 (selfDeltaDistance) を直近スナップショットと比較計算します。",
                    ]);
                  }}
                  applyAction={async (params) => {
                    await computeSnapshotAct.applyAction(params as never);
                  }}
                  onCommitted={() => void refreshAll()}
                />
              </div>

              <div className="spirit-card">
                <h2>連想語 / 記憶ノードの追加</h2>
                <div className="spirit-field">
                  <label htmlFor="node-emotion-select">主感情キー (10D Emotion Kernel)</label>
                  <select
                    id="node-emotion-select"
                    className="spirit-select"
                    value={newNodeEmotion}
                    onChange={(e) => setNewNodeEmotion(e.target.value)}
                  >
                    {EMOTION_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
                <SpiritActionConfirmDialog
                  title="Spirit ノード追加"
                  triggerLabel="Spirit ノードを追加 (OSDK)"
                  textLabel="連想語 / 記憶ラベル"
                  textPlaceholder="例: 朝の深呼吸"
                  initialText="朝の深呼吸"
                  getCurrentRoute={() => bundle.getRouteState().route}
                  runWithBoundRoute={bundle.runWithBoundRoute}
                  buildParameters={(text) => ({
                    nodeId: `node:custom-${Date.now()}`,
                    label: text.trim(),
                    nodeKind: "word-association",
                    placeId: "place:home-living-study",
                    emotionVectorJson: JSON.stringify({ [newNodeEmotion]: 0.9, calm: 0.3 }),
                    reactionTimeMs: 900,
                    surprisalEnergy: 0.45,
                    posX: 0,
                    posY: 0,
                    posZ: 0,
                    eigenE2: 0,
                    eigenE3: 0,
                    eigenE4: 0,
                    fixedAnchor: false,
                    deviceOnlyFlag: true,
                    updatedAt: new Date().toISOString(),
                  })}
                  validateDryRun={async (params) => {
                    const res = await upsertNodeAct.validateAction(params as never);
                    return extractValidationPreview(res, [
                      `ノード: ${params.label}`,
                      `主感情軸: ${newNodeEmotion}`,
                      "deviceOnlyFlag=true (端末内限定)",
                    ]);
                  }}
                  applyAction={async (params) => {
                    await upsertNodeAct.applyAction(params as never);
                  }}
                  onCommitted={() => void refreshAll()}
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* TAB 2: Well-becoming 分析基盤 */}
      <section
        id="spirit-panel-wellbecoming"
        role="tabpanel"
        aria-labelledby="spirit-tab-wellbecoming"
        hidden={tab !== "wellbecoming"}
      >
        {tab === "wellbecoming" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="spirit-banner">
              <strong>端末内完結・群体比較なし (G8)・非診断 (G3):</strong>{" "}
              この分析は <code>awai-os/dapps/wellbecoming/src/wellbecoming/core.cljc</code> (ADR 2611071400) と同一の整数計算で、本人の過去 90 日窓に対する 14 日窓の自己変化（milli-z）と最小側方向を算出します。他者との順位・偏差値・合算スコアは存在しません。
            </div>

            <div className="spirit-grid">
              <div className="spirit-card">
                <h2>自己参照評価サマリー (Day {String(latestAssessment?.windowEndDay ?? 110)})</h2>
                <div>
                  確定方向 (Hysteresis):{" "}
                  <span className="spirit-badge spirit-badge-info">
                    {String(latestAssessment?.confirmedDirection ?? "insufficient-history")}
                  </span>
                </div>
                <div>
                  生方向 (Raw worst-side):{" "}
                  <span className="spirit-mono">{String(latestAssessment?.rawDirection ?? "-")}</span>
                </div>
                <div>
                  評価可能次元数 (非合算・次元別参照):{" "}
                  <span className="spirit-mono">
                    {String(latestAssessment?.usableDimensionsCount ?? 0)} / {data.dimensions.length}
                  </span>
                </div>
                <div>
                  最注意次元 (Worst dimension):{" "}
                  <span className="spirit-mono">{String(latestAssessment?.worstDimensionKey || "none")}</span>
                </div>
              </div>

              <div className="spirit-card">
                <h2>自己観測の記録と再評価 (0..1000 permille)</h2>
                <div className="spirit-action-bar">
                  <div className="spirit-field">
                    <label htmlFor="obs-dim-select">対象次元 (SAMHSA 8 次元)</label>
                    <select
                      id="obs-dim-select"
                      className="spirit-select"
                      value={obsDimId}
                      onChange={(e) => setObsDimId(e.target.value)}
                    >
                      {data.dimensions.map((d) => (
                        <option key={String(d.dimensionId)} value={String(d.dimensionId)}>
                          {String(d.displayName)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="spirit-field">
                    <label htmlFor="obs-permille-input">値 (0..1000)</label>
                    <input
                      id="obs-permille-input"
                      className="spirit-input"
                      type="text"
                      value={obsPermille}
                      onChange={(e) => setObsPermille(e.target.value)}
                    />
                  </div>
                </div>
                <SpiritActionConfirmDialog
                  title="自己観測チェックイン記録"
                  triggerLabel="観測を記録 (OSDK)"
                  textLabel="メモ（任意・非診断）"
                  textPlaceholder="例: 穏やかな休息を取れた"
                  initialText="落ち着いた休息"
                  getCurrentRoute={() => bundle.getRouteState().route}
                  runWithBoundRoute={bundle.runWithBoundRoute}
                  buildParameters={(text) => {
                    const val = Number(obsPermille || 650);
                    return {
                      observationId: `obs:local-${Date.now()}`,
                      dimensionId: obsDimId,
                      placeId: "place:home-living-study",
                      dayIndex: 110,
                      valuePermille: val,
                      calmPermille: val,
                      arousalPermille: 400,
                      valencePermille: val,
                      coherencePermille: val,
                      agencyPermille: val,
                      connectednessPermille: val,
                      sourceKind: "self-report-checkin",
                      note: text,
                      deviceOnlyFlag: true,
                      recordedAt: new Date().toISOString(),
                    };
                  }}
                  validateDryRun={async (params) => {
                    const res = await recordObsAct.validateAction(params as never);
                    return extractValidationPreview(res, [
                      `次元: ${params.dimensionId}`,
                      `値: ${params.valuePermille} permille (day ${params.dayIndex})`,
                      "端末外送信: 禁止 (deviceOnlyFlag=true)",
                    ]);
                  }}
                  applyAction={async (params) => {
                    await recordObsAct.applyAction(params as never);
                  }}
                  onCommitted={() => void refreshAll()}
                />

                <SpiritActionConfirmDialog
                  title="Well-becoming 自己参照再評価"
                  triggerLabel="14d/90d 自己差分を再計算 (OSDK)"
                  showTextInput={false}
                  triggerVariant="default"
                  getCurrentRoute={() => bundle.getRouteState().route}
                  runWithBoundRoute={bundle.runWithBoundRoute}
                  buildParameters={() => ({
                    assessmentId: `assess:day-110-${Date.now()}`,
                    windowEndDay: 110,
                    rawDirection: "stable",
                    confirmedDirection: "stable",
                    pendingDirection: "",
                    pendingCount: 0,
                    localIndexMilli: 0,
                    usableDimensionsCount: 0,
                    worstDimensionKey: "",
                    dimensionResultsJson: "{}",
                    exportPseudonymDid: "did:awai:pseudo:30d-device-local",
                    attestationCid: "pending",
                    encryptedPayloadCid: "pending",
                    deviceOnlyFlag: true,
                    assessedAt: new Date().toISOString(),
                  })}
                  validateDryRun={async (params) => {
                    const res = await computeAssessmentAct.validateAction(params as never);
                    return extractValidationPreview(res, [
                      `対象観測件数: ${data.observations.length}`,
                      "ADR 2611071400 整数計算（worst-side 最小側方向 + ヒステリシス）を実行します。",
                    ]);
                  }}
                  applyAction={async (params) => {
                    await computeAssessmentAct.applyAction(params as never);
                  }}
                  onCommitted={() => void refreshAll()}
                />
              </div>
            </div>

            <div className="spirit-card">
              <h2>SAMHSA / Swarbrick 8 次元（独立合算しない分類・自己差分）</h2>
              <div className="spirit-table-wrap">
                <table className="spirit-table">
                  <thead>
                    <tr>
                      <th>次元 (8 Dimensions)</th>
                      <th>ADR 5軸対応</th>
                      <th>プロキシ / 注記 (JUN-1346 非合算・PMID 39497530 1因子背景)</th>
                      <th>自己差分 (milli-z)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.dimensions.map((dim) => {
                      const key = String(dim.dimensionKey ?? "");
                      const res = dimResults[key];
                      const deltaLabel =
                        res?.status === "ok"
                          ? `${res.deltaMilli} milli-z (C=${res.currentCount}, B=${res.baselineCount})`
                          : res?.status === "insufficient"
                            ? `insufficient (C=${res.currentCount ?? 0}, B=${res.baselineCount ?? 0})`
                            : "unknown (未観測)";
                      return (
                        <tr key={String(dim.dimensionId)}>
                          <td>
                            <strong>{String(dim.displayName)}</strong>
                          </td>
                          <td className="spirit-mono">{String(dim.adrAxisMapping)}</td>
                          <td>{String(dim.description)}</td>
                          <td className="spirit-mono">{deltaLabel}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="spirit-action-bar">
                {latestAssessment && (
                  <SpiritActionConfirmDialog
                    title="G8 外部輸出 5 フィールド検証"
                    triggerLabel="G8 厳格輸出フォーマット検証 (OSDK)"
                    showTextInput={false}
                    triggerVariant="default"
                    getCurrentRoute={() => bundle.getRouteState().route}
                    runWithBoundRoute={bundle.runWithBoundRoute}
                    buildParameters={() => ({
                      objectToModifyParameter: String(latestAssessment.assessmentId),
                      attestationCid: String(latestAssessment.attestationCid),
                      encryptedPayloadCid: String(latestAssessment.encryptedPayloadCid),
                    })}
                    validateDryRun={async (params) => {
                      const res = await validateExportAct.validateAction(params as never);
                      return extractValidationPreview(res, [
                        "5フィールド閉集合のみ許可: pseudonymDid, windowEnd, trajectoryDirection, attestationCid, encryptedPayloadCid",
                        "score / rank / cohort / delta / index を含む出力を自動拒否します。",
                        "端末内 AES-256-GCM 暗号封筒バイナリから生成された CIDv1 (bafkrei...) の一致性を端末内のみで検証します（外部送信なし）。",
                      ]);
                    }}
                    applyAction={async (params) => {
                      await validateExportAct.applyAction(params as never);
                    }}
                    onCommitted={() => void refreshAll()}
                  />
                )}

                {latestAudit && (
                  <SpiritActionConfirmDialog
                    title="端末内個人データの一括消去"
                    triggerLabel="端末内個人データを一括消去 (OSDK)"
                    confirmLabel="端末内データを消去"
                    showTextInput={false}
                    triggerVariant="danger"
                    getCurrentRoute={() => bundle.getRouteState().route}
                    runWithBoundRoute={bundle.runWithBoundRoute}
                    buildParameters={() => ({
                      objectToModifyParameter: String(latestAudit.auditId),
                      summary: "device-only personal data wipe requested by owner",
                    })}
                    validateDryRun={async (params) => {
                      const res = await clearDeviceDataAct.validateAction(params as never);
                      return extractValidationPreview(res, [
                        "deviceOnlyFlag=true の全観測・Spiritノード・場所記憶・整えコンテキストを端末内から削除します。",
                        "研究ステージ・仮説・8次元定義メタデータは保持されます。",
                      ]);
                    }}
                    applyAction={async (params) => {
                      await clearDeviceDataAct.applyAction(params as never);
                    }}
                    onCommitted={() => void refreshAll()}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* TAB 3: OSDK 整えコンテキスト */}
      <section
        id="spirit-panel-attunement"
        role="tabpanel"
        aria-labelledby="spirit-tab-attunement"
        hidden={tab !== "attunement"}
      >
        {tab === "attunement" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="spirit-banner">
              <strong>OSDK 整えコンテキスト (ADR 2610271940 準拠):</strong>{" "}
              経済層接続は回復支援・休止と減速・提供注釈の 3 用途に限定され（<code>environmental-attunement</code> は端末内限定拡張）、信用評価や他者順位には使用しません。感覚負荷上限は <code>0.70</code> 以下で、即時停止が常に可能です。
            </div>

            <div className="spirit-grid">
              {data.contexts.map((ctx) => {
                const status = String(ctx.status ?? "proposed");
                return (
                  <div key={String(ctx.contextId)} className="spirit-card">
                    <div className="spirit-action-bar" style={{ justifyContent: "space-between" }}>
                      <h3>{String(ctx.title)}</h3>
                      <span className="spirit-badge spirit-badge-info">{status}</span>
                    </div>
                    <div className="spirit-subtitle">
                      用途: <span className="spirit-mono">{String(ctx.allowedUseCategory)}</span> · 感覚負荷上限:{" "}
                      <span className="spirit-mono">{String(ctx.sensoryLoadBound)}</span>
                    </div>
                    <p style={{ margin: 0 }}>{String(ctx.contextSummary)}</p>
                    <div>
                      <strong>提案プラクティス:</strong> {String(ctx.suggestedPractice)}
                    </div>
                    <div className="spirit-subtitle">{String(ctx.epistemicDisclaimer)}</div>

                    {status !== "stopped-by-user" && (
                      <SpiritActionConfirmDialog
                        title={`整えコンテキスト停止 (${String(ctx.title)})`}
                        triggerLabel="即時停止する (OSDK)"
                        confirmLabel="即時停止を確定"
                        showTextInput={false}
                        triggerVariant="danger"
                        getCurrentRoute={() => bundle.getRouteState().route}
                        runWithBoundRoute={bundle.runWithBoundRoute}
                        buildParameters={() => ({
                          objectToModifyParameter: String(ctx.contextId),
                          status: "stopped-by-user",
                        })}
                        validateDryRun={async (params) => {
                          const res = await updateContextStatusAct.validateAction(params as never);
                          return extractValidationPreview(res, [
                            `コンテキスト: ${String(ctx.title)}`,
                            "状態変更: -> stopped-by-user",
                          ]);
                        }}
                        applyAction={async (params) => {
                          await updateContextStatusAct.applyAction(params as never);
                        }}
                        onCommitted={() => void refreshAll()}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="spirit-card">
              <h2>新しい整えコンテキストを生成 (OSDK)</h2>
              <div className="spirit-action-bar">
                <div className="spirit-field">
                  <label htmlFor="ctx-cat-select">許可用途 (ADR 2610271940)</label>
                  <select
                    id="ctx-cat-select"
                    className="spirit-select"
                    value={ctxCategory}
                    onChange={(e) => setCtxCategory(e.target.value)}
                  >
                    {ALLOWED_ATTUNEMENT_USE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="spirit-field">
                  <label htmlFor="ctx-bound-input">感覚負荷上限 (0..0.70)</label>
                  <input
                    id="ctx-bound-input"
                    className="spirit-input"
                    type="text"
                    value={ctxSensoryBound}
                    onChange={(e) => setCtxSensoryBound(e.target.value)}
                  />
                </div>
              </div>
              <SpiritActionConfirmDialog
                title="整えコンテキスト提案"
                triggerLabel="整えコンテキストを作成 (OSDK)"
                textLabel="コンテキスト名"
                textPlaceholder="例: 夕方の照明と呼吸の整え"
                initialText="夕方の照明と呼吸の整え"
                getCurrentRoute={() => bundle.getRouteState().route}
                runWithBoundRoute={bundle.runWithBoundRoute}
                buildParameters={(text) => ({
                  contextId: `ctx:custom-${Date.now()}`,
                  title: text.trim(),
                  assessmentId: String(latestAssessment?.assessmentId ?? "assess:day-110-synth"),
                  snapshotId: String(latestSnapshot?.snapshotId ?? "snap:day-110-synth"),
                  placeId: "place:home-living-study",
                  targetDimensionId: "dim:environmental",
                  allowedUseCategory: ctxCategory,
                  guidanceMode: "gentle-spatial-anchor",
                  contextSummary: `${text.trim()} — 自己参照状態と空間アンカーを穏やかに接続する文脈`,
                  suggestedPractice: "暖色照明と 3 分の呼吸で空間の切り替えを行う",
                  sensoryLoadBound: Number(ctxSensoryBound || 0.28),
                  stopRulesCsv: "headache,palpitation,strong-anxiety,immediate-user-stop",
                  epistemicDisclaimer: "非診断・自己参照ガイド（G3/G8/G10）。",
                  regulationPreviewJson: "{}",
                  status: "proposed",
                  deviceOnlyFlag: true,
                  updatedAt: new Date().toISOString(),
                })}
                validateDryRun={async (params) => {
                  const res = await proposeContextAct.validateAction(params as never);
                  return extractValidationPreview(res, [
                    `タイトル: ${params.title}`,
                    `用途: ${params.allowedUseCategory}`,
                    `感覚負荷上限: ${params.sensoryLoadBound}`,
                  ]);
                }}
                applyAction={async (params) => {
                  await proposeContextAct.applyAction(params as never);
                }}
                onCommitted={() => void refreshAll()}
              />
            </div>
          </div>
        )}
      </section>

      {/* TAB 4: 家・空間の記憶 (Spirit 残留) */}
      <section
        id="spirit-panel-places"
        role="tabpanel"
        aria-labelledby="spirit-tab-places"
        hidden={tab !== "places"}
      >
        {tab === "places" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="spirit-card">
              <h2>
                .mts 記録公理: {HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa}
              </h2>
              <div className="spirit-mono">
                {HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.axiomId} ({HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.recordedAt})
              </div>
              <p style={{ margin: 0 }}>{HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.physicalInformationalModel}</p>
              <div className="spirit-banner spirit-banner-warn">
                <strong>認識論的ガード (G3/G10):</strong>{" "}
                {HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.epistemicGuard}
              </div>
            </div>

            <div className="spirit-grid">
              {data.places.map((pl) => (
                <div key={String(pl.placeId)} className="spirit-card">
                  <h3>{String(pl.name)}</h3>
                  <div className="spirit-mono">
                    {String(pl.placeKind)} · 居住 {String(pl.occupancyYears)} 年 · 指数項仮定半減期{" "}
                    {String(pl.persistenceHalfLifeDays)} 日
                  </div>
                  <div>
                    記憶密度指数: <strong className="spirit-mono">{String(pl.memoryDensityIndex)}</strong> ·
                    Spirit 残留度:{" "}
                    <strong className="spirit-mono">{String(pl.spiritPersistenceScore)}</strong>
                  </div>
                  <p style={{ margin: 0 }}>{String(pl.physicalSubstrateNotes)}</p>
                </div>
              ))}
            </div>

            <div className="spirit-grid">
              <div className="spirit-card">
                <h3>新しい家・居住空間を登録 (OSDK)</h3>
                <div className="spirit-field">
                  <label htmlFor="place-years-input">居住・滞在年数</label>
                  <input
                    id="place-years-input"
                    className="spirit-input"
                    type="text"
                    value={newPlaceYears}
                    onChange={(e) => setNewPlaceYears(e.target.value)}
                  />
                </div>
                <SpiritActionConfirmDialog
                  title="家・空間の登録"
                  triggerLabel="家・空間を登録 (OSDK)"
                  textLabel="場所の名称"
                  textPlaceholder="例: 新しいアトリエ"
                  initialText="アトリエの書棚前"
                  getCurrentRoute={() => bundle.getRouteState().route}
                  runWithBoundRoute={bundle.runWithBoundRoute}
                  buildParameters={(text) => ({
                    placeId: `place:custom-${Date.now()}`,
                    name: text.trim(),
                    placeKind: "primary-home",
                    occupancyYears: Number(newPlaceYears || 1),
                    memoryDensityIndex: 0,
                    spiritPersistenceScore: 0,
                    persistenceHalfLifeDays:
                      HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile
                        .livedHomeExponentialTermHalfLifeDays,
                    physicalSubstrateNotes: `${text.trim()} に残る空間特性と記憶アンカー`,
                    wellbecomingImpact: "grounding-anchor",
                    ontologicalAxiomRef: HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.axiomId,
                    deviceOnlyFlag: true,
                    updatedAt: new Date().toISOString(),
                  })}
                  validateDryRun={async (params) => {
                    const res = await registerPlaceAct.validateAction(params as never);
                    return extractValidationPreview(res, [
                      `場所名: ${params.name}`,
                      `滞在年数: ${params.occupancyYears} 年`,
                      `公理参照: ${params.ontologicalAxiomRef}`,
                    ]);
                  }}
                  applyAction={async (params) => {
                    await registerPlaceAct.applyAction(params as never);
                  }}
                  onCommitted={() => void refreshAll()}
                />
              </div>

              <div className="spirit-card">
                <h3>空間に結びつく思い出 (PlaceMemoryImprint) を記録</h3>
                <div className="spirit-action-bar">
                  <div className="spirit-field">
                    <label htmlFor="imprint-place-select">対象の家・空間</label>
                    <select
                      id="imprint-place-select"
                      className="spirit-select"
                      value={newImprintPlaceId}
                      onChange={(e) => setNewImprintPlaceId(e.target.value)}
                    >
                      {data.places.map((p) => (
                        <option key={String(p.placeId)} value={String(p.placeId)}>
                          {String(p.name)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="spirit-field">
                    <label htmlFor="imprint-emotion-select">主感情</label>
                    <select
                      id="imprint-emotion-select"
                      className="spirit-select"
                      value={newImprintEmotion}
                      onChange={(e) => setNewImprintEmotion(e.target.value)}
                    >
                      {EMOTION_KEYS.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="spirit-field">
                  <label htmlFor="imprint-cue-input">感覚アンカー（光・香り・素材など）</label>
                  <input
                    id="imprint-cue-input"
                    className="spirit-input"
                    type="text"
                    value={newImprintCue}
                    onChange={(e) => setNewImprintCue(e.target.value)}
                  />
                </div>
                <div className="spirit-field">
                  <label htmlFor="revisit-log-status-select">
                    再訪問ログ区分 (H2 減衰推定ガード / JUN-1898)
                  </label>
                  <select
                    id="revisit-log-status-select"
                    className="spirit-select"
                    value={revisitLogStatus}
                    onChange={(e) => setRevisitLogStatus(e.target.value as RevisitLogStatus)}
                  >
                    {(Object.keys(REVISIT_LOG_STATUS_LABELS_JA) as RevisitLogStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {REVISIT_LOG_STATUS_LABELS_JA[st]}
                      </option>
                    ))}
                  </select>
                </div>
                <div
                  role="status"
                  className={
                    h2RevisitValidation.status === "eligible-for-h2-estimation"
                      ? "spirit-status"
                      : "spirit-banner spirit-banner-warn"
                  }
                >
                  <div className="spirit-action-bar" style={{ justifyContent: "space-between", alignItems: "center" }}>
                    <strong>H2 減衰推定の可否 (proposal-only)</strong>
                    <span
                      className={
                        h2RevisitValidation.status === "eligible-for-h2-estimation"
                          ? "spirit-badge spirit-badge-success"
                          : "spirit-badge spirit-badge-danger"
                      }
                    >
                      {h2RevisitValidation.status === "eligible-for-h2-estimation"
                        ? "推定可能 (eligible)"
                        : "遮断 (refused)"}
                    </span>
                  </div>
                  <div className="spirit-mono">
                    件数={h2RevisitValidation.summary.totalCount} · ラグ種類=
                    {h2RevisitValidation.summary.distinctLags} · 最大幅=
                    {h2RevisitValidation.summary.spanDays}日 · unlogged=
                    {h2RevisitValidation.summary.unloggedCount} · {h2RevisitValidation.evidenceRef}
                  </div>
                  {h2RevisitValidation.blockers.length > 0 && (
                    <ul style={{ margin: "0.35rem 0 0 1.2rem", padding: 0 }}>
                      {h2RevisitValidation.blockers.map((code) => (
                        <li key={code}>
                          <span className="spirit-mono">{code}</span>:{" "}
                          {H2_REVISIT_BLOCKER_LABELS_JA[code]}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <SpiritActionConfirmDialog
                  title="空間記憶の記録"
                  triggerLabel="空間の思い出を記録 (OSDK)"
                  textLabel="思い出タイトル"
                  textPlaceholder="例: 窓辺で本を読んだ静かな午後"
                  initialText="窓辺の静かな読書時間"
                  getCurrentRoute={() => bundle.getRouteState().route}
                  runWithBoundRoute={bundle.runWithBoundRoute}
                  buildParameters={(text) => ({
                    imprintId: `imp:custom-${Date.now()}`,
                    placeId: newImprintPlaceId,
                    title: text.trim(),
                    memorySummary: `${text.trim()}（${newImprintCue}）`,
                    dominantEmotionKey: newImprintEmotion,
                    emotionalChargePermille: 720,
                    valencePolarity: "grounding",
                    sensoryAnchorCue: newImprintCue,
                    retentionStrength: 0.86,
                    revisitCount: revisitLogStatus === "controlled-zero" ? 0 : 1,
                    lastRevisitedDay: 110,
                    decayFactorLambda:
                      HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile.livedHomeLambdaPerDay,
                    epistemicNote: `端末内限定・非診断（家・思い出・spirit残留モデル記録 / revisitLogStatus=${revisitLogStatus}）`,
                    deviceOnlyFlag: true,
                    recordedAt: new Date().toISOString(),
                  })}
                  validateDryRun={async (params) => {
                    const res = await recordImprintAct.validateAction(params as never);
                    return extractValidationPreview(res, [
                      `場所: ${params.placeId}`,
                      `思い出: ${params.title}`,
                      `感覚アンカー: ${params.sensoryAnchorCue}`,
                      `再訪問記録区分: ${revisitLogStatus}${
                        revisitLogStatus === "unlogged"
                          ? " (※ H2 減衰推定は fail-closed で遮断)"
                          : ""
                      }`,
                    ]);
                  }}
                  applyAction={async (params) => {
                    await recordImprintAct.applyAction(params as never);
                  }}
                  onCommitted={() => void refreshAll()}
                />
              </div>
            </div>

            <div className="spirit-card">
              <h3>記録済みの思い出と共鳴リンク</h3>
              <div className="spirit-table-wrap">
                <table className="spirit-table">
                  <thead>
                    <tr>
                      <th>思い出 (Imprint)</th>
                      <th>感覚アンカー</th>
                      <th>主感情 / 強さ</th>
                      <th>保持 / 再訪問 / 減衰率 λ</th>
                      <th>操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.imprints.map((imp) => (
                      <tr key={String(imp.imprintId)}>
                        <td>
                          <strong>{String(imp.title)}</strong>
                          <div className="spirit-subtitle">{String(imp.memorySummary)}</div>
                        </td>
                        <td>{String(imp.sensoryAnchorCue)}</td>
                        <td className="spirit-mono">
                          {String(imp.dominantEmotionKey)} / {String(imp.emotionalChargePermille)}
                        </td>
                        <td className="spirit-mono">
                          R={String(imp.retentionStrength)} · n={String(imp.revisitCount)} · λ=
                          {String(imp.decayFactorLambda)}
                        </td>
                        <td>
                          <SpiritActionConfirmDialog
                            title={`思い出を再訪問 (${String(imp.title)})`}
                            triggerLabel="再訪問を記録"
                            showTextInput={false}
                            triggerVariant="default"
                            getCurrentRoute={() => bundle.getRouteState().route}
                            runWithBoundRoute={bundle.runWithBoundRoute}
                            buildParameters={() => ({
                              objectToModifyParameter: String(imp.imprintId),
                              lastRevisitedDay: 111,
                            })}
                            validateDryRun={async (params) => {
                              const res = await revisitImprintAct.validateAction(params as never);
                              return extractValidationPreview(res, [
                                `対象: ${String(imp.title)}`,
                                "revisitCount を +1 し、空間の記憶密度指数を再計算します。",
                              ]);
                            }}
                            applyAction={async (params) => {
                              await revisitImprintAct.applyAction(params as never);
                            }}
                            onCommitted={() => void refreshAll()}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {data.places[0] && data.imprints[0] && (
                <SpiritActionConfirmDialog
                  title="空間共鳴リンク接続"
                  triggerLabel="多様体と空間記憶を共鳴リンク (OSDK)"
                  showTextInput={false}
                  triggerVariant="default"
                  getCurrentRoute={() => bundle.getRouteState().route}
                  runWithBoundRoute={bundle.runWithBoundRoute}
                  buildParameters={() => ({
                    resonanceId: `res:custom-${Date.now()}`,
                    placeId: String(data.places[0].placeId),
                    imprintId: String(data.imprints[0].imprintId),
                    snapshotId: String(latestSnapshot?.snapshotId ?? "snap:day-110-synth"),
                    dimensionId: "dim:environmental",
                    couplingStrength: 0.78,
                    attunementDirection: "grounding",
                    summary: `${String(data.places[0].name)} × ${String(data.imprints[0].title)} の空間共鳴接続`,
                    deviceOnlyFlag: true,
                    updatedAt: new Date().toISOString(),
                  })}
                  validateDryRun={async (params) => {
                    const res = await linkResonanceAct.validateAction(params as never);
                    return extractValidationPreview(res, [
                      `場所: ${params.placeId}`,
                      `思い出: ${params.imprintId}`,
                      `多様体: ${params.snapshotId}`,
                    ]);
                  }}
                  applyAction={async (params) => {
                    await linkResonanceAct.applyAction(params as never);
                  }}
                  onCommitted={() => void refreshAll()}
                />
              )}
            </div>
          </div>
        )}
      </section>

      {/* TAB 5: Research 整理 & OSDK 監査 */}
      <section
        id="spirit-panel-research"
        role="tabpanel"
        aria-labelledby="spirit-tab-research"
        hidden={tab !== "research"}
      >
        {tab === "research" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div className="spirit-banner">
              <strong>定義・公理・仮説・合成検証・未検証の厳密分離 (G10):</strong>{" "}
              このパネルは Spirit in Physics (Stage 0-4 / KOTOBA-345)、RIPO、SAMHSA 8 次元、家・記憶公理を研究プログラムとして統合整理します。
            </div>

            <div className="spirit-card">
              <h2>研究ステージ構成 (Stages 0–4 / RIPO / Home Axiom)</h2>
              <div className="spirit-table-wrap">
                <table className="spirit-table">
                  <thead>
                    <tr>
                      <th>Stage</th>
                      <th>タイトル / Linear 参照</th>
                      <th>認識論区分</th>
                      <th>要約</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.stages.map((st) => (
                      <tr key={String(st.stageId)}>
                        <td className="spirit-mono">{String(st.stageCode)}</td>
                        <td>
                          <strong>{String(st.title)}</strong>
                          <div className="spirit-mono">{String(st.linearRef)}</div>
                        </td>
                        <td>
                          <span className="spirit-badge">{String(st.epistemicCategory)}</span>
                        </td>
                        <td>{String(st.summary)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="spirit-card">
              <h2>仮説・一次文献・反証条件台帳</h2>
              <div className="spirit-table-wrap">
                <table className="spirit-table">
                  <thead>
                    <tr>
                      <th>仮説</th>
                      <th>一次出典 / 状態</th>
                      <th>測定プロキシ &amp; 反証条件</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.hypotheses.map((h) => (
                      <tr key={String(h.hypothesisId)}>
                        <td>
                          <strong>{String(h.title)}</strong>
                          <div>{String(h.claimText)}</div>
                        </td>
                        <td>
                          <div className="spirit-mono">{String(h.primarySources)}</div>
                          <span className="spirit-badge spirit-badge-info">
                            {String(h.epistemicStatus)}
                          </span>
                        </td>
                        <td>
                          <div className="spirit-mono">{String(h.measurementProxy)}</div>
                          <div>反証: {String(h.falsificationCondition)}</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="spirit-card">
              <h2>OSDK 監査ログ (直近 {data.audits.length} 件)</h2>
              <div className="spirit-table-wrap">
                <table className="spirit-table">
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>境界 / 経路</th>
                      <th>要約 / Digest</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.audits.slice(0, 12).map((a) => (
                      <tr key={String(a.auditId)}>
                        <td className="spirit-mono">{String(a.actionApiName)}</td>
                        <td>
                          <span className="spirit-badge">
                            {a.deviceOnlyFlag ? "device-only" : "metadata-only"}
                          </span>{" "}
                          <span className="spirit-mono">{String(a.route)}</span>
                        </td>
                        <td>
                          <div>{String(a.summary)}</div>
                          <div className="spirit-mono">{String(a.receiptDigestSha256).slice(0, 24)}…</div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* TAB 6: 個人面×場の力 (deck.gl) */}
      <section
        id="spirit-panel-deck"
        role="tabpanel"
        aria-labelledby="spirit-tab-deck"
        hidden={tab !== "deck"}
      >
        {tab === "deck" && (
          <SpiritDeckFieldView
            nodes={data.nodes}
            dimensions={data.dimensions}
            assessments={data.assessments}
            places={data.places}
            imprints={data.imprints}
            resonances={data.resonances}
            revisitLogStatus={revisitLogStatus}
            onRevisitLogStatusChange={setRevisitLogStatus}
          />
        )}
      </section>
    </div>
  );
}
