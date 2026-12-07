import {
  HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM,
  SPIRIT_RESEARCH_PROGRAM_METADATA,
} from "./axioms.mts";
import {
  computeSpiritManifold,
  computePlaceSpiritPersistence,
  type SpiritNodeInput,
} from "../src/lib/spirit-physics-engine";
import {
  assessWellbecoming,
  confirmDirectionHysteresis,
  type WellbecomingObservation,
} from "../src/lib/wellbecoming-core";

export interface SpiritSeedData {
  SpiritResearchStage: Array<Record<string, unknown>>;
  SpiritResearchHypothesis: Array<Record<string, unknown>>;
  WellbecomingDimension: Array<Record<string, unknown>>;
  PersonalObservation: Array<Record<string, unknown>>;
  WellbecomingWindowAssessment: Array<Record<string, unknown>>;
  SpiritNode: Array<Record<string, unknown>>;
  SpiritManifoldSnapshot: Array<Record<string, unknown>>;
  WellbecomingAttunementContext: Array<Record<string, unknown>>;
  DomesticPlace: Array<Record<string, unknown>>;
  PlaceMemoryImprint: Array<Record<string, unknown>>;
  PlaceResonanceLinkRecord: Array<Record<string, unknown>>;
  SpiritAuditRecord: Array<Record<string, unknown>>;
}

function buildSyntheticObservations(now: string): {
  records: Array<Record<string, unknown>>;
  series: Record<string, WellbecomingObservation[]>;
} {
  const records: Array<Record<string, unknown>> = [];
  const series: Record<string, WellbecomingObservation[]> = {
    emotional: [],
    environmental: [],
    physical: [],
    social: [],
    spiritual: [],
  };

  // Baseline window: days 6..96 (22 observations spaced every 4 days -> >= 20 baseline)
  // Current window: days 97..110 (7 observations spaced every 2 days -> >= 5 current)
  const sampleDays: number[] = [];
  for (let d = 8; d <= 96; d += 4) sampleDays.push(d);
  for (let d = 98; d <= 110; d += 2) sampleDays.push(d);

  const dims: Array<{
    key: keyof typeof series;
    placeId: string;
    base: number;
    currentShift: number;
    calm: number;
    arousal: number;
    valence: number;
    coherence: number;
    agency: number;
    connectedness: number;
  }> = [
    {
      key: "emotional",
      placeId: "place:home-living-study",
      base: 640,
      currentShift: 45,
      calm: 690,
      arousal: 380,
      valence: 680,
      coherence: 700,
      agency: 660,
      connectedness: 670,
    },
    {
      key: "environmental",
      placeId: "place:home-living-study",
      base: 680,
      currentShift: 60,
      calm: 720,
      arousal: 340,
      valence: 710,
      coherence: 730,
      agency: 690,
      connectedness: 650,
    },
    {
      key: "physical",
      placeId: "place:home-living-study",
      base: 650,
      currentShift: -75,
      calm: 580,
      arousal: 560,
      valence: 590,
      coherence: 610,
      agency: 600,
      connectedness: 620,
    },
    {
      key: "social",
      placeId: "place:parents-engawa",
      base: 620,
      currentShift: 20,
      calm: 640,
      arousal: 410,
      valence: 650,
      coherence: 660,
      agency: 630,
      connectedness: 740,
    },
    {
      key: "spiritual",
      placeId: "place:home-living-study",
      base: 660,
      currentShift: 55,
      calm: 710,
      arousal: 330,
      valence: 700,
      coherence: 780,
      agency: 680,
      connectedness: 720,
    },
  ];

  for (const dim of dims) {
    sampleDays.forEach((day, idx) => {
      const wave = ((idx % 3) - 1) * 18;
      const isCurrent = day > 96;
      const val = Math.max(
        100,
        Math.min(950, dim.base + wave + (isCurrent ? dim.currentShift : 0)),
      );
      series[dim.key].push({ day, x: val });
      records.push({
        observationId: `obs:synth-${dim.key}-${day}`,
        dimensionId: `dim:${dim.key}`,
        placeId: dim.placeId,
        dayIndex: day,
        valuePermille: val,
        calmPermille: dim.calm,
        arousalPermille: dim.arousal,
        valencePermille: dim.valence,
        coherencePermille: dim.coherence,
        agencyPermille: dim.agency,
        connectednessPermille: dim.connectedness,
        sourceKind: "synthetic-demo-checkin",
        note: isCurrent
          ? `Synthetic demo current window observation (day ${day})`
          : `Synthetic demo baseline observation (day ${day})`,
        deviceOnlyFlag: true,
        recordedAt: now,
      });
    });
  }

  return { records, series };
}

export function createInitialSpiritSeed(): SpiritSeedData {
  const now = "2026-12-03T05:30:00.000Z";
  const currentDay = 110;

  const researchStages: Array<Record<string, unknown>> = [
    {
      stageId: "stage:0",
      stageCode: "Stage 0",
      title: "Spirit 定義・理論/技術動機と統合構想 (JUN-673)",
      linearRef: "JUN-673",
      epistemicCategory: "definition",
      summary:
        "広義の Spirit 構想を保持しつつ、研究プロファイルごとの操作的定義・数学的仮定・経験的仮説を分離して検証する基準。",
      status: "active",
      updatedAt: now,
    },
    {
      stageId: "stage:1",
      stageCode: "Stage 1",
      title: "Information is Physics: 情報熱力学・情報幾何の足場 (KOTOBA-345)",
      linearRef: "KOTOBA-345 / JUN-668",
      epistemicCategory: "theoretical-scaffold",
      summary:
        "Landauer 限界・Sagawa-Ueda/Toyabe フィードバック仕事上限と、非物理的 Fisher 計量との境界条件を厳密分離。",
      status: "in-progress",
      updatedAt: now,
    },
    {
      stageId: "stage:2",
      stageCode: "Stage 2",
      title: "Spirit is Illusion: RHI 身体所有感と境界写像 (JUN-676)",
      linearRef: "JUN-676",
      epistemicCategory: "empirical-planned",
      summary:
        "Rubber Hand Illusion と生理信号・反応時刻の同期校正に基づく身体境界写像プロトコル（実験未実施）。",
      status: "planned",
      updatedAt: now,
    },
    {
      stageId: "stage:3",
      stageCode: "Stage 3",
      title: "Spirit is Complex / Information: 言語連想 × 感情カーネル (JUN-677)",
      linearRef: "JUN-677 / JUN-675",
      epistemicCategory: "exploratory-model",
      summary:
        "10次元感情ベクトル → RBF カーネル → Graph Laplacian スペクトル埋め込み → テンセグリティ物理の 3D 個人構造。",
      status: "active-prototype",
      updatedAt: now,
    },
    {
      stageId: "stage:4",
      stageCode: "Stage 4",
      title: "Physics of Spirit & Well-becoming 整え介入 (JUN-681 / AWAI-417)",
      linearRef: "JUN-681 / AWAI-417",
      epistemicCategory: "hypothesis",
      summary:
        "感覚負荷上限とユーザー停止を含む非診断 OSDK 整えコンテキスト。",
      status: "active-prototype",
      updatedAt: now,
    },
    {
      stageId: "stage:home-memory",
      stageCode: "Home Axiom",
      title: "家・空間の記憶と Spirit 残留公理 (2026-12-03)",
      linearRef: "AWAI-383 / app-spirit",
      epistemicCategory: "axiom-and-hypothesis",
      summary: `${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa} — 設計公理（物理基盤の外部記憶アンカー）と 3 つの反証可能仮説 H1–H3。`,
      status: "recorded-in-mts",
      updatedAt: now,
    },
  ];

  const hypotheses: Array<Record<string, unknown>> = [
    {
      hypothesisId: "hyp:thermo-info-bounds",
      stageId: "stage:1",
      title: "情報操作の熱力学的コストとフィードバック上限の適用範囲",
      claimText:
        "物理系に書き込まれた情報表現は消去に k_B T ln 2 以上の熱散逸を伴い、フィードバック仕事は相互情報量に上限づけられる。ただし統計多様体の Fisher 計量のみから直ちに散逸熱を導出しない（理論足場に限定）。",
      primarySources: "Landauer 1961/1991; Berut 2012; Sagawa & Ueda 2008; Toyabe 2010",
      epistemicStatus: "primary-physics-literature-scaffold",
      measurementProxy: "local energy/entropy accounting bounds (conceptual)",
      falsificationCondition: "熱浴・状態空間・消去操作を特定せず散逸値を主張する場合は無効とする。",
      updatedAt: now,
    },
    {
      hypothesisId: "hyp:emotion-tensegrity-coherence",
      stageId: "stage:3",
      title: "10D 感情カーネルとテンセグリティ構造の個人内自己差分",
      claimText:
        "個人の連想語・記憶ノードの 10 次元感情ベクトルから構成した正規化ラプラシアン L_sym と片側バネ・テンセグリティは、集団比較なしに本人の過去との構造距離 (selfDeltaDistance) を可視化する探索モデルである。",
      primarySources: "Delvenne et al. 2010",
      epistemicStatus: "exploratory-model-synthetic-verified",
      measurementProxy: "spectralGap, participationRatio, tensegrityStress, selfDeltaDistance",
      falsificationCondition:
        "語彙シャッフル解析対照（Stage 3）より個人内反復の一貫性が低い場合は構造表現の有効性を棄却。",
      updatedAt: now,
    },
    {
      hypothesisId: "hyp:wellbecoming-8d-non-summation",
      stageId: "stage:4",
      title: "SAMHSA 8 次元分類と最小側方向・非線形ヒステリシス",
      claimText:
        "構造分類に SAMHSA 8 次元を採用し、オーナー判断（JUN-1346 / G8）に基づき次元間の単純合算を行わず自己参照 milli-z の最小側（worst-side）判定を適用する。PMID 39497530 の 1 因子知見は独立の計量背景として参照する。",
      primarySources: "JUN-1346; ADR 2611071400; Swarbrick 2006 (PMID 16689042) & 2025 (PMID 39497530)",
      epistemicStatus: "owner-policy-and-partial-ts-core-verified",
      measurementProxy: "dimensionDelta (milli-z) & worst-side direction (device-only, non-summative UI)",
      falsificationCondition: "平均化で悪化次元が相殺される場合、または集団比較フィールドが混入した場合は不合格。",
      updatedAt: now,
    },
    {
      hypothesisId: "hyp:home-memory-persistence",
      stageId: "stage:home-memory",
      title: "家・居住空間における思い出蓄積と Spirit 残留の仮説モデル (H1–H3)",
      claimText: `${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa}（設計公理）。仮説モデルでは、固定物理環境（間取り・光・音・愛用品・習慣）が外部記憶アンカーとして働き、初期仮定として小さな指数減衰パラメータ lambdaPerDay を割り当てる（実測未検証）。`,
      primarySources: "Owner directive 2026-12-03; ontology/axioms.mts; RIPO InformationRecord",
      epistemicStatus: "design-axiom-and-unverified-hypotheses",
      measurementProxy: "deltaS (H1 pilot), multi-lag retention slope (H2), persistenceHalfLifeDays (exp-term assumption)",
      falsificationCondition: HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.falsificationCriteria[0],
      updatedAt: now,
    },
  ];

  const dimensions: Array<Record<string, unknown>> =
    SPIRIT_RESEARCH_PROGRAM_METADATA.samhasSwarbrickEightDimensions.map((dim) => ({
      dimensionId: `dim:${dim.key}`,
      dimensionKey: dim.key,
      displayName: `${dim.nameJa} (${dim.nameEn})`,
      displayNameJa: dim.nameJa,
      taxonomySource: "SAMHSA / Swarbrick 8 Dimensions (JUN-1346)",
      adrAxisMapping: dim.adrFiveAxisMapping,
      proxyAvailability:
        dim.key === "spiritual"
          ? "proxy-limited-unknown-when-absent"
          : "self-report-and-device-proxy",
      nonSummationCaution:
        "JUN-1346 オーナー決定により独立合算せず分類・最小側方向判定にのみ使用（PMID 39497530 N=3,446 の 1 因子知見は独立の計量背景として参照）",
      description: dim.proxyNote,
      updatedAt: now,
    }));

  const imprintsRaw: Array<{
    imprintId: string;
    placeId: string;
    title: string;
    memorySummary: string;
    dominantEmotionKey: string;
    emotionalChargePermille: number;
    valencePolarity: string;
    sensoryAnchorCue: string;
    retentionStrength: number;
    revisitCount: number;
    lastRevisitedDay: number;
    decayFactorLambda: number;
    epistemicNote: string;
  }> = [
    {
      imprintId: "imp:morning-desk-light",
      placeId: "place:home-living-study",
      title: "朝の窓辺と木の机の静かな集中",
      memorySummary:
        "毎朝の白湯と木目の机に触れる手順が、思考の散乱を落ち着きへ引き戻す定常アンカーになっている。",
      dominantEmotionKey: "calm",
      emotionalChargePermille: 740,
      valencePolarity: "grounding",
      sensoryAnchorCue: "朝の斜光・木製天板の手触り・湯気の香り",
      retentionStrength: 0.88,
      revisitCount: 28,
      lastRevisitedDay: 109,
      decayFactorLambda: 0.0012,
      epistemicNote: "合成デモ記録（本人端末内のみ・非診断）",
    },
    {
      imprintId: "imp:evening-tension-corner",
      placeId: "place:home-living-study",
      title: "深夜作業後に残る机周りの疲労記憶",
      memorySummary:
        "締め切り前の過密作業が続いた場所では、同じ照明色を見ると覚醒負荷が少し残りやすい。",
      dominantEmotionKey: "focus",
      emotionalChargePermille: 610,
      valencePolarity: "heavy-mixed",
      sensoryAnchorCue: "寒色デスクライト・長時間の座位姿勢",
      retentionStrength: 0.72,
      revisitCount: 9,
      lastRevisitedDay: 106,
      decayFactorLambda: 0.0018,
      epistemicNote: "合成デモ記録（環境リフレーミング対象・非診断）",
    },
    {
      imprintId: "imp:engawa-tea-memory",
      placeId: "place:parents-engawa",
      title: "実家の縁側で家族と過ごした夕方の安心感",
      memorySummary:
        "年月を重ねた障子や縁側の匂いが、帰省のたびに深い安心感とつながりの感覚を呼び戻す。",
      dominantEmotionKey: "joy",
      emotionalChargePermille: 820,
      valencePolarity: "restorative",
      sensoryAnchorCue: "夕方の畳の匂い・障子越しの柔らかな光・木戸の音",
      retentionStrength: 0.93,
      revisitCount: 16,
      lastRevisitedDay: 92,
      decayFactorLambda: 0.0008,
      epistemicNote: "合成デモ記録（家・思い出・spirit残留モデル例）",
    },
  ];

  const homePlacePersistence = computePlaceSpiritPersistence(
    4.5,
    imprintsRaw.filter((i) => i.placeId === "place:home-living-study"),
    currentDay,
  );
  const parentsPlacePersistence = computePlaceSpiritPersistence(
    18.0,
    imprintsRaw.filter((i) => i.placeId === "place:parents-engawa"),
    currentDay,
  );

  const places: Array<Record<string, unknown>> = [
    {
      placeId: "place:home-living-study",
      name: "今の住まい（居間・書斎）",
      placeKind: "primary-home",
      occupancyYears: 4.5,
      memoryDensityIndex: homePlacePersistence.memoryDensityIndex,
      spiritPersistenceScore: homePlacePersistence.spiritPersistenceScore,
      persistenceHalfLifeDays:
        HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile
          .livedHomeExponentialTermHalfLifeDays,
      physicalSubstrateNotes:
        "南向きの窓・無垢材の机・定位置の本棚。日常の休息と制作が同居し、思い出の残存が強い。",
      wellbecomingImpact: "grounding-with-evening-light-tuning",
      ontologicalAxiomRef: HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.axiomId,
      deviceOnlyFlag: true,
      updatedAt: now,
    },
    {
      placeId: "place:parents-engawa",
      name: "実家（縁側と台所）",
      placeKind: "childhood-family-home",
      occupancyYears: 18.0,
      memoryDensityIndex: parentsPlacePersistence.memoryDensityIndex,
      spiritPersistenceScore: parentsPlacePersistence.spiritPersistenceScore,
      persistenceHalfLifeDays: 866,
      physicalSubstrateNotes:
        "長い居住年数により、香り・光・生活音が極めて低散逸な長期記憶アンカーを形成。",
      wellbecomingImpact: "restorative-social-and-spiritual-anchor",
      ontologicalAxiomRef: HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.axiomId,
      deviceOnlyFlag: true,
      updatedAt: now,
    },
  ];

  const imprints: Array<Record<string, unknown>> = imprintsRaw.map((item) => ({
    ...item,
    deviceOnlyFlag: true,
    recordedAt: now,
  }));

  const { records: obsRecords, series } = buildSyntheticObservations(now);
  const assessed = assessWellbecoming(series, currentDay);
  const confirmedState = confirmDirectionHysteresis(
    { confirmed: "stable", pending: null, count: 0 },
    assessed.direction,
  );

  const assessmentId = "assess:day-110-synth";
  const assessments: Array<Record<string, unknown>> = [
    {
      assessmentId,
      windowEndDay: currentDay,
      rawDirection: assessed.direction,
      confirmedDirection: confirmedState.confirmed ?? assessed.direction,
      pendingDirection: confirmedState.pending ?? "",
      pendingCount: confirmedState.count,
      localIndexMilli: assessed.localIndexMilli ?? 0,
      usableDimensionsCount: assessed.usableDimensionsCount,
      worstDimensionKey: assessed.worstDimensionKey ?? "",
      dimensionResultsJson: JSON.stringify(assessed.dimensions),
      exportPseudonymDid: "did:awai:pseudo:30d-synth-001",
      attestationCid: "unsealed-seed-run-recompute-for-aead-cid",
      encryptedPayloadCid: "unsealed-seed-run-recompute-for-aead-cid",
      deviceOnlyFlag: true,
      assessedAt: now,
    },
  ];

  const seedNodeInputs: SpiritNodeInput[] = [
    {
      nodeId: "node:anchor-calm",
      label: "Calm Anchor (静けさ)",
      nodeKind: "emotion-anchor",
      placeId: "place:home-living-study",
      emotionVector: { calm: 0.92, joy: 0.28, focus: 0.24 },
      fixedAnchor: true,
    },
    {
      nodeId: "node:anchor-joy",
      label: "Joy Anchor (喜び・温もり)",
      nodeKind: "emotion-anchor",
      placeId: "place:parents-engawa",
      emotionVector: { joy: 0.9, calm: 0.35, excitement: 0.25 },
      fixedAnchor: true,
    },
    {
      nodeId: "node:anchor-focus",
      label: "Focus Anchor (集中)",
      nodeKind: "emotion-anchor",
      placeId: "place:home-living-study",
      emotionVector: { focus: 0.92, calm: 0.25, excitement: 0.2 },
      fixedAnchor: true,
    },
    {
      nodeId: "node:anchor-sadness",
      label: "Sadness Anchor (悲しみ・余韻)",
      nodeKind: "emotion-anchor",
      placeId: "place:home-living-study",
      emotionVector: { sadness: 0.9, calm: 0.2, confusion: 0.22 },
      fixedAnchor: true,
    },
    {
      nodeId: "node:anchor-fear",
      label: "Fear Anchor (緊張・警戒)",
      nodeKind: "emotion-anchor",
      placeId: "place:home-living-study",
      emotionVector: { fear: 0.88, surprise: 0.25, confusion: 0.3 },
      fixedAnchor: true,
    },
    {
      nodeId: "node:place-home-desk",
      label: "家の机（朝光・木の記憶）",
      nodeKind: "place-anchor",
      placeId: "place:home-living-study",
      emotionVector: { calm: 0.78, focus: 0.52, joy: 0.32 },
      reactionTimeMs: 780,
      fixedAnchor: false,
    },
    {
      nodeId: "node:place-engawa",
      label: "実家の縁側（団らんの記憶）",
      nodeKind: "memory-anchor",
      placeId: "place:parents-engawa",
      emotionVector: { joy: 0.72, calm: 0.66, sadness: 0.14 },
      reactionTimeMs: 840,
      fixedAnchor: false,
    },
    {
      nodeId: "node:word-home",
      label: "連想語: 家 (Home)",
      nodeKind: "word-association",
      placeId: "place:home-living-study",
      emotionVector: { calm: 0.65, joy: 0.56, focus: 0.32, sadness: 0.12 },
      reactionTimeMs: 920,
      fixedAnchor: false,
    },
    {
      nodeId: "node:word-rest",
      label: "連想語: 休息 (Rest)",
      nodeKind: "word-association",
      placeId: "place:home-living-study",
      emotionVector: { calm: 0.84, joy: 0.36, excitement: 0.08 },
      reactionTimeMs: 860,
      fixedAnchor: false,
    },
    {
      nodeId: "node:word-deadline",
      label: "連想語: 夜更けの締切",
      nodeKind: "word-association",
      placeId: "place:home-living-study",
      emotionVector: { focus: 0.54, fear: 0.38, confusion: 0.36, sadness: 0.22 },
      reactionTimeMs: 1480,
      fixedAnchor: false,
    },
  ];

  const manifold = computeSpiritManifold(seedNodeInputs, {
    sigmaUi: 1.0,
    shellRadius: 2.4,
    iterations: 24,
  });

  const spiritNodes: Array<Record<string, unknown>> = manifold.nodes.map((node, idx) => ({
    nodeId: node.nodeId,
    label: node.label,
    nodeKind: node.nodeKind,
    placeId: node.placeId,
    emotionVectorJson: JSON.stringify(node.emotionVector),
    reactionTimeMs: seedNodeInputs[idx]?.reactionTimeMs ?? 0,
    surprisalEnergy: node.surprisalEnergy,
    posX: node.posX,
    posY: node.posY,
    posZ: node.posZ,
    eigenE2: node.eigenE2,
    eigenE3: node.eigenE3,
    eigenE4: node.eigenE4,
    fixedAnchor: node.fixedAnchor,
    deviceOnlyFlag: true,
    updatedAt: now,
  }));

  const snapshotId = "snap:day-110-synth";
  const snapshots: Array<Record<string, unknown>> = [
    {
      snapshotId,
      title: "Day 110 Spirit Manifold (Synthetic Self-Baseline)",
      windowEndDay: currentDay,
      nodeCount: manifold.nodes.length,
      edgeCount: manifold.edges.length,
      sigmaUi: manifold.sigmaUi,
      sigmaEff: manifold.sigmaEff,
      spectralGap: manifold.spectralGap,
      participationRatio: manifold.participationRatio,
      tensegrityStress: manifold.tensegrityStress,
      selfDeltaDistance: 0,
      coherenceIndex: manifold.coherenceIndex,
      edgesJson: JSON.stringify(manifold.edges),
      eigenvaluesJson: JSON.stringify(manifold.eigenvalues),
      modelStatus: "exploratory-synthetic-baseline",
      deviceOnlyFlag: true,
      computedAt: now,
    },
  ];

  const resonances: Array<Record<string, unknown>> = [
    {
      resonanceId: "res:home-morning-grounding",
      placeId: "place:home-living-study",
      imprintId: "imp:morning-desk-light",
      snapshotId,
      dimensionId: "dim:environmental",
      couplingStrength: homePlacePersistence.suggestedResonanceCoupling,
      attunementDirection: "grounding",
      summary:
        "朝の書斎の静けさ記憶が、情緒・環境の安定モードと高い張力結合を形成している（仮説モデル）。",
      deviceOnlyFlag: true,
      updatedAt: now,
    },
    {
      resonanceId: "res:engawa-restorative",
      placeId: "place:parents-engawa",
      imprintId: "imp:engawa-tea-memory",
      snapshotId,
      dimensionId: "dim:social",
      couplingStrength: parentsPlacePersistence.suggestedResonanceCoupling,
      attunementDirection: "restorative",
      summary:
        "実家の縁側に残る長期記憶アンカーが、つながりと休息方向の回復余白を支える（仮説モデル）。",
      deviceOnlyFlag: true,
      updatedAt: now,
    },
  ];


  const attunementContexts: Array<Record<string, unknown>> = [
    {
      contextId: "ctx:evening-deceleration",
      title: "夜間の減速と環境リフレーミング（身体・情緒を整える）",
      assessmentId,
      snapshotId,
      placeId: "place:home-living-study",
      targetDimensionId: "dim:physical",
      allowedUseCategory: "rest-and-deceleration",
      guidanceMode: "sensory-downshift",
      contextSummary:
        "身体次元の自己差分が低下側（-75 permille 相当の合成低下）かつ「夜更けの締切」ノードの覚醒寄与を検出。書斎の寒色照明を切り替えて休息へ切り替える整え文脈。",
      suggestedPractice:
        "照明を暖色・低照度へ落とし、机を閉じて 10 分間の白湯・深呼吸で場所の役割を休息へ切り替える。",
      sensoryLoadBound: 0.28,
      stopRulesCsv: "headache,palpitation,strong-anxiety,derealization,nausea,immediate-user-stop",
      epistemicDisclaimer:
        "非診断・自己参照ガイド（G3/G8/G10）。医療助言や集団評価ではなく、いつでも即座に停止できます。",
      status: "active",
      deviceOnlyFlag: true,
      updatedAt: now,
    },
    {
      contextId: "ctx:morning-home-grounding",
      title: "朝の窓辺アンカーによる穏やかな意味調和（Environmental × Spiritual）",
      assessmentId,
      snapshotId,
      placeId: "place:home-living-study",
      targetDimensionId: "dim:environmental",
      allowedUseCategory: "environmental-attunement",
      guidanceMode: "gentle-spatial-anchor",
      contextSummary:
        "家に定着した朝の穏やかな思い出（retention 0.88）と spectralGap を結び、1日の開始を過負荷なく整えるコンテキスト。",
      suggestedPractice:
        "朝の自然光が入る場所で 3 分間の静かな意図確認を行い、空間の心地よさを 1 行で記録する。",
      sensoryLoadBound: 0.22,
      stopRulesCsv: "headache,palpitation,strong-anxiety,derealization,nausea,immediate-user-stop",
      epistemicDisclaimer:
        "非診断・自己参照ガイド（G3/G8/G10）。物理モデルは仮説表現であり、本人の自由意志と中断権を最優先します。",
      status: "proposed",
      deviceOnlyFlag: true,
      updatedAt: now,
    },
  ];

  const audits: Array<Record<string, unknown>> = [
    {
      auditId: "audit:seed-init-001",
      actionApiName: "seed-initial-ontology",
      targetObjectId: assessmentId,
      actorKind: "system",
      actorId: "app-spirit-local-init",
      operationId: "op:seed-init-001",
      route: "local-inprocess",
      verdict: "allow-device-only",
      deviceOnlyFlag: true,
      receiptDigestSha256:
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      summary:
        "初期合成モデル（Spirit 10ノード・Well-becoming 5軸合成観測・家/思い出2拠点）を端末内限定で構築",
      recordedAt: now,
    },
  ];

  return {
    SpiritResearchStage: researchStages,
    SpiritResearchHypothesis: hypotheses,
    WellbecomingDimension: dimensions,
    PersonalObservation: obsRecords,
    WellbecomingWindowAssessment: assessments,
    SpiritNode: spiritNodes,
    SpiritManifoldSnapshot: snapshots,
    WellbecomingAttunementContext: attunementContexts,
    DomesticPlace: places,
    PlaceMemoryImprint: imprints,
    PlaceResonanceLinkRecord: resonances,
    SpiritAuditRecord: audits,
  };
}
