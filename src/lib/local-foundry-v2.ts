import ontologyBundle from "../../ontology/ontology.json";
import { HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM } from "../../ontology/axioms.mts";
import { createInitialSpiritSeed, type SpiritSeedData } from "../../ontology/seed";
import {
  computeCidV1RawSha256,
  generateDeviceAeadKey,
  isCidV1RawSha256,
  openWellbecomingEnvelope,
  sealWellbecomingEnvelope,
  type SealedWellbecomingArtifact,
} from "./aead-cid";
import {
  computeSyntheticReceiptDigest,
  validateActorKind,
  validateAllowedUseCategory,
  validateEpistemicBoundary,
  validateNoCohortComparison,
  validateNonDiagnosticText,
  validateSensoryLoadBound,
} from "./semantic-ui-bridge";
import {
  computePlaceSpiritPersistence,
  computeSpiritManifold,
  normalizeEmotionVector,
  type SpiritNodeInput,
} from "./spirit-physics-engine";
import {
  assessWellbecoming,
  confirmDirectionHysteresis,
  validateWellbecomingExport,
  type WellbecomingDirection,
  type WellbecomingObservation,
} from "./wellbecoming-core";

export type SpiritObjectTypeName = keyof SpiritSeedData;

type WhereClause =
  | { type: "and"; value: WhereClause[] }
  | { type: "or"; value: WhereClause[] }
  | { type: "not"; value: WhereClause }
  | { type: "eq"; field: string; value: unknown }
  | { type: "gt" | "gte" | "lt" | "lte"; field: string; value: number | string }
  | { type: "contains" | "containsAllTermsInOrder" | "startsWith"; field: string; value: string };

const PK_FIELDS: Record<SpiritObjectTypeName, string> = {
  SpiritResearchStage: "stageId",
  SpiritResearchHypothesis: "hypothesisId",
  WellbecomingDimension: "dimensionId",
  PersonalObservation: "observationId",
  WellbecomingWindowAssessment: "assessmentId",
  SpiritNode: "nodeId",
  SpiritManifoldSnapshot: "snapshotId",
  WellbecomingAttunementContext: "contextId",
  DomesticPlace: "placeId",
  PlaceMemoryImprint: "imprintId",
  PlaceResonanceLinkRecord: "resonanceId",
  SpiritAuditRecord: "auditId",
};

const TITLE_FIELDS: Record<SpiritObjectTypeName, string> = {
  SpiritResearchStage: "title",
  SpiritResearchHypothesis: "title",
  WellbecomingDimension: "displayName",
  PersonalObservation: "dimensionId",
  WellbecomingWindowAssessment: "confirmedDirection",
  SpiritNode: "label",
  SpiritManifoldSnapshot: "title",
  WellbecomingAttunementContext: "title",
  DomesticPlace: "name",
  PlaceMemoryImprint: "title",
  PlaceResonanceLinkRecord: "summary",
  SpiritAuditRecord: "summary",
};

const ACTION_ALIASES: Record<string, string> = {
  "upsert-research-stage": "upsert-research-stage",
  upsertResearchStage: "upsert-research-stage",
  "upsert-research-hypothesis": "upsert-research-hypothesis",
  upsertResearchHypothesis: "upsert-research-hypothesis",
  "record-personal-observation": "record-personal-observation",
  recordPersonalObservation: "record-personal-observation",
  "compute-wellbecoming-assessment": "compute-wellbecoming-assessment",
  computeWellbecomingAssessment: "compute-wellbecoming-assessment",
  "upsert-spirit-node": "upsert-spirit-node",
  upsertSpiritNode: "upsert-spirit-node",
  "compute-spirit-manifold-snapshot": "compute-spirit-manifold-snapshot",
  computeSpiritManifoldSnapshot: "compute-spirit-manifold-snapshot",
  "propose-attunement-context": "propose-attunement-context",
  proposeAttunementContext: "propose-attunement-context",
  "update-attunement-context-status": "update-attunement-context-status",
  updateAttunementContextStatus: "update-attunement-context-status",
  "register-domestic-place": "register-domestic-place",
  registerDomesticPlace: "register-domestic-place",
  "record-place-memory-imprint": "record-place-memory-imprint",
  recordPlaceMemoryImprint: "record-place-memory-imprint",
  "revisit-place-memory-imprint": "revisit-place-memory-imprint",
  revisitPlaceMemoryImprint: "revisit-place-memory-imprint",
  "link-place-spirit-resonance": "link-place-spirit-resonance",
  linkPlaceSpiritResonance: "link-place-spirit-resonance",
  "validate-wellbecoming-export": "validate-wellbecoming-export",
  validateWellbecomingExport: "validate-wellbecoming-export",
  "clear-device-only-personal-data": "clear-device-only-personal-data",
  clearDeviceOnlyPersonalData: "clear-device-only-personal-data",
  "record-spirit-audit": "record-spirit-audit",
  recordSpiritAudit: "record-spirit-audit",
};

const ACTION_TARGET_OBJECT: Record<string, SpiritObjectTypeName> = {
  "upsert-research-stage": "SpiritResearchStage",
  "upsert-research-hypothesis": "SpiritResearchHypothesis",
  "record-personal-observation": "PersonalObservation",
  "compute-wellbecoming-assessment": "WellbecomingWindowAssessment",
  "upsert-spirit-node": "SpiritNode",
  "compute-spirit-manifold-snapshot": "SpiritManifoldSnapshot",
  "propose-attunement-context": "WellbecomingAttunementContext",
  "update-attunement-context-status": "WellbecomingAttunementContext",
  "register-domestic-place": "DomesticPlace",
  "record-place-memory-imprint": "PlaceMemoryImprint",
  "revisit-place-memory-imprint": "PlaceMemoryImprint",
  "link-place-spirit-resonance": "PlaceResonanceLinkRecord",
  "validate-wellbecoming-export": "WellbecomingWindowAssessment",
  "clear-device-only-personal-data": "SpiritAuditRecord",
  "record-spirit-audit": "SpiritAuditRecord",
};

const CREATE_ACTIONS = new Set([
  "upsert-research-stage",
  "upsert-research-hypothesis",
  "record-personal-observation",
  "compute-wellbecoming-assessment",
  "upsert-spirit-node",
  "compute-spirit-manifold-snapshot",
  "propose-attunement-context",
  "register-domestic-place",
  "record-place-memory-imprint",
  "link-place-spirit-resonance",
  "record-spirit-audit",
]);

function matchesWhere(row: Record<string, unknown>, where?: WhereClause): boolean {
  if (!where) return true;
  switch (where.type) {
    case "and":
      return where.value.every((child) => matchesWhere(row, child));
    case "or":
      return where.value.some((child) => matchesWhere(row, child));
    case "not":
      return !matchesWhere(row, where.value);
    case "eq":
      return row[where.field] === where.value;
    case "gt":
      return (row[where.field] as number | string) > where.value;
    case "gte":
      return (row[where.field] as number | string) >= where.value;
    case "lt":
      return (row[where.field] as number | string) < where.value;
    case "lte":
      return (row[where.field] as number | string) <= where.value;
    case "startsWith":
      return String(row[where.field] ?? "").startsWith(where.value);
    case "contains":
    case "containsAllTermsInOrder":
      return String(row[where.field] ?? "")
        .toLowerCase()
        .includes(where.value.toLowerCase());
    default:
      return true;
  }
}

function hydrateRow(
  objectType: SpiritObjectTypeName,
  row: Record<string, unknown>,
): Record<string, unknown> {
  const pkField = PK_FIELDS[objectType];
  const titleField = TITLE_FIELDS[objectType];
  return {
    ...row,
    __apiName: objectType,
    __primaryKey: row[pkField],
    __title: String(row[titleField] ?? row[pkField] ?? ""),
  };
}

export class LocalFoundryV2Engine {
  private tables: SpiritSeedData;
  private listeners = new Set<() => void>();
  private seq = 1;
  private aeadKeyPromise: Promise<CryptoKey> | null = null;
  private sealedEnvelopes = new Map<string, SealedWellbecomingArtifact>();

  constructor(initial?: SpiritSeedData) {
    this.tables = initial
      ? (JSON.parse(JSON.stringify(initial)) as SpiritSeedData)
      : createInitialSpiritSeed();
  }

  private async getOrCreateAeadKey(): Promise<CryptoKey> {
    if (!this.aeadKeyPromise) {
      this.aeadKeyPromise = generateDeviceAeadKey();
    }
    return this.aeadKeyPromise;
  }

  getSealedEnvelope(assessmentId: string): SealedWellbecomingArtifact | undefined {
    return this.sealedEnvelopes.get(assessmentId);
  }

  async decryptSealedEnvelope(assessmentId: string): Promise<Record<string, unknown>> {
    const artifact = this.sealedEnvelopes.get(assessmentId);
    if (!artifact) {
      throw new Error(`G2_SEALED_ENVELOPE_MISSING: ${assessmentId}`);
    }
    if (!this.aeadKeyPromise) {
      throw new Error(`G2_AEAD_KEY_MISSING: ${assessmentId}`);
    }
    const key = await this.getOrCreateAeadKey();
    return openWellbecomingEnvelope(key, artifact.envelope, artifact.aad);
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitChange(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private nextId(prefix: string): string {
    const id = `${prefix}:${String(this.seq).padStart(4, "0")}`;
    this.seq += 1;
    return id;
  }

  getSnapshot(): SpiritSeedData {
    return JSON.parse(JSON.stringify(this.tables)) as SpiritSeedData;
  }

  private findByPk(
    objectType: SpiritObjectTypeName,
    pkValue: string,
  ): Record<string, unknown> | undefined {
    const pkField = PK_FIELDS[objectType];
    return this.tables[objectType].find((row) => String(row[pkField]) === pkValue);
  }

  private resolveTargetPk(params: Record<string, unknown>, primaryKeyField: string): string {
    const direct = params[primaryKeyField];
    if (typeof direct === "string" && direct.trim()) return direct.trim();
    const objParam = params.objectToModifyParameter;
    if (typeof objParam === "string" && objParam.trim()) return objParam.trim();
    if (objParam && typeof objParam === "object" && "$primaryKey" in (objParam as Record<string, unknown>)) {
      return String((objParam as Record<string, unknown>).$primaryKey);
    }
    for (const candidateKey of Object.keys(params)) {
      const value = params[candidateKey];
      if (typeof value === "string" && value.trim()) {
        if (
          candidateKey.toLowerCase().includes("context") ||
          candidateKey.toLowerCase().includes("imprint") ||
          candidateKey.toLowerCase().includes("assessment") ||
          candidateKey === primaryKeyField
        ) {
          return value.trim();
        }
      }
      if (value && typeof value === "object" && "$primaryKey" in (value as Record<string, unknown>)) {
        return String((value as Record<string, unknown>).$primaryKey);
      }
    }
    return "";
  }

  private recomputePlaceMetrics(placeId: string, currentDay = 110): void {
    const place = this.findByPk("DomesticPlace", placeId);
    if (!place) return;
    const imprints = this.tables.PlaceMemoryImprint.filter((i) => String(i.placeId) === placeId).map(
      (i) => ({
        retentionStrength: Number(i.retentionStrength ?? 0.5),
        decayFactorLambda: Number(i.decayFactorLambda ?? 0.0012),
        revisitCount: Number(i.revisitCount ?? 1),
        lastRevisitedDay: Number(i.lastRevisitedDay ?? currentDay),
        emotionalChargePermille: Number(i.emotionalChargePermille ?? 500),
      }),
    );
    const summary = computePlaceSpiritPersistence(
      Number(place.occupancyYears ?? 1),
      imprints,
      currentDay,
      HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile.revisitBoostWeight,
    );
    place.memoryDensityIndex = summary.memoryDensityIndex;
    place.spiritPersistenceScore = summary.spiritPersistenceScore;
    place.updatedAt = new Date().toISOString();
  }

  private validateAction(
    canonicalAction: string,
    params: Record<string, unknown>,
  ): { valid: boolean; reason?: string } {
    const actorCheck = validateActorKind(params.actorKind ?? "human");
    if (!actorCheck.valid) return actorCheck;

    const cohortCheck = validateNoCohortComparison(params);
    if (!cohortCheck.valid) return cohortCheck;

    for (const textField of [
      "title",
      "summary",
      "claimText",
      "note",
      "contextSummary",
      "suggestedPractice",
      "memorySummary",
      "physicalSubstrateNotes",
      "epistemicNote",
    ]) {
      if (params[textField] !== undefined) {
        const diagCheck = validateNonDiagnosticText(params[textField]);
        if (!diagCheck.valid) return diagCheck;
        const epistemicCheck = validateEpistemicBoundary(params[textField]);
        if (!epistemicCheck.valid) return epistemicCheck;
      }
    }

    switch (canonicalAction) {
      case "upsert-research-stage": {
        if (!String(params.title ?? "").trim()) {
          return { valid: false, reason: "title が必須です。" };
        }
        return { valid: true };
      }

      case "upsert-research-hypothesis": {
        if (!String(params.title ?? "").trim() || !String(params.claimText ?? "").trim()) {
          return { valid: false, reason: "title と claimText が必須です。" };
        }
        return { valid: true };
      }

      case "record-personal-observation": {
        const dimId = String(params.dimensionId ?? "dim:emotional").trim();
        if (!this.findByPk("WellbecomingDimension", dimId)) {
          return { valid: false, reason: `未知の Well-becoming 次元です: '${dimId}'` };
        }
        const valuePermille = Number(params.valuePermille ?? -1);
        if (!Number.isInteger(valuePermille) || valuePermille < 0 || valuePermille > 1000) {
          return {
            valid: false,
            reason: `valuePermille は 0..1000 の整数である必要があります (received ${String(params.valuePermille)}).`,
          };
        }
        const dayIndex = Number(params.dayIndex ?? 110);
        if (!Number.isInteger(dayIndex) || dayIndex < 0) {
          return { valid: false, reason: "dayIndex は 0 以上の整数が必要です。" };
        }
        return { valid: true };
      }

      case "compute-wellbecoming-assessment": {
        const endDay = Number(params.windowEndDay ?? 110);
        if (!Number.isInteger(endDay) || endDay < 1) {
          return { valid: false, reason: "windowEndDay は 1 以上の整数が必要です。" };
        }
        return { valid: true };
      }

      case "upsert-spirit-node": {
        const label = String(params.label ?? "").trim();
        if (!label) return { valid: false, reason: "label が必須です。" };
        if (typeof params.emotionVectorJson === "string") {
          try {
            const parsed = JSON.parse(params.emotionVectorJson) as Record<string, unknown>;
            const cohortNested = validateNoCohortComparison(parsed);
            if (!cohortNested.valid) return cohortNested;
          } catch {
            return { valid: false, reason: "emotionVectorJson は有効な JSON である必要があります。" };
          }
        }
        return { valid: true };
      }

      case "compute-spirit-manifold-snapshot": {
        const sigmaUi = Number(params.sigmaUi ?? 1.0);
        if (!Number.isFinite(sigmaUi) || sigmaUi < 0.15 || sigmaUi > 4.0) {
          return { valid: false, reason: "sigmaUi は 0.15..4.0 の数値が必要です。" };
        }
        if (this.tables.SpiritNode.length < 3) {
          return { valid: false, reason: "多様体計算には最低 3 個の SpiritNode が必要です。" };
        }
        return { valid: true };
      }

      case "propose-attunement-context": {
        if (!String(params.title ?? "").trim()) {
          return { valid: false, reason: "title が必須です。" };
        }
        const catCheck = validateAllowedUseCategory(
          params.allowedUseCategory ?? "environmental-attunement",
        );
        if (!catCheck.valid) return catCheck;
        const loadCheck = validateSensoryLoadBound(params.sensoryLoadBound ?? 0.28);
        if (!loadCheck.valid) return loadCheck;
        return { valid: true };
      }

      case "update-attunement-context-status": {
        const contextId = this.resolveTargetPk(params, "contextId");
        if (!this.findByPk("WellbecomingAttunementContext", contextId)) {
          return { valid: false, reason: `WellbecomingAttunementContext '${contextId}' が見つかりません。` };
        }
        const nextStatus = String(params.status ?? "").trim();
        if (
          !["proposed", "active", "paused", "completed", "stopped-by-user"].includes(nextStatus)
        ) {
          return { valid: false, reason: `不正な status です: '${nextStatus}'` };
        }
        return { valid: true };
      }

      case "register-domestic-place": {
        const name = String(params.name ?? "").trim();
        if (!name) return { valid: false, reason: "場所名 name が必須です。" };
        const years = Number(params.occupancyYears ?? 0);
        if (!Number.isFinite(years) || years < 0) {
          return { valid: false, reason: "occupancyYears は 0 以上が必要です。" };
        }
        return { valid: true };
      }

      case "record-place-memory-imprint": {
        const placeId = String(params.placeId ?? "").trim();
        if (!this.findByPk("DomesticPlace", placeId)) {
          return { valid: false, reason: `対象 DomesticPlace '${placeId}' が見つかりません。` };
        }
        if (!String(params.title ?? "").trim()) {
          return { valid: false, reason: "思い出タイトル title が必須です。" };
        }
        const charge = Number(params.emotionalChargePermille ?? 650);
        if (!Number.isInteger(charge) || charge < 0 || charge > 1000) {
          return { valid: false, reason: "emotionalChargePermille は 0..1000 の整数が必要です。" };
        }
        return { valid: true };
      }

      case "revisit-place-memory-imprint": {
        const imprintId = this.resolveTargetPk(params, "imprintId");
        if (!this.findByPk("PlaceMemoryImprint", imprintId)) {
          return { valid: false, reason: `PlaceMemoryImprint '${imprintId}' が見つかりません。` };
        }
        return { valid: true };
      }

      case "link-place-spirit-resonance": {
        const placeId = String(params.placeId ?? "").trim();
        if (!this.findByPk("DomesticPlace", placeId)) {
          return { valid: false, reason: `DomesticPlace '${placeId}' が見つかりません。` };
        }
        return { valid: true };
      }

      case "validate-wellbecoming-export": {
        const assessmentId =
          this.resolveTargetPk(params, "assessmentId") ||
          String(this.tables.WellbecomingWindowAssessment[0]?.assessmentId ?? "");
        const stored = assessmentId
          ? this.findByPk("WellbecomingWindowAssessment", assessmentId)
          : undefined;
        const candidate = params.exportRecord ?? {
          pseudonymDid: params.pseudonymDid ?? stored?.exportPseudonymDid ?? "",
          windowEnd: Number(params.windowEnd ?? stored?.windowEndDay ?? 110),
          trajectoryDirection:
            params.trajectoryDirection ?? stored?.confirmedDirection ?? "insufficient-history",
          attestationCid: params.attestationCid ?? stored?.attestationCid ?? "",
          encryptedPayloadCid: params.encryptedPayloadCid ?? stored?.encryptedPayloadCid ?? "",
        };
        const checked = validateWellbecomingExport(candidate);
        if (!checked.ok) {
          return {
            valid: false,
            reason: `G8_EXPORT_INVALID (${checked.reason}${checked.field ? `: ${checked.field}` : ""})`,
          };
        }
        const record = candidate as {
          attestationCid?: unknown;
          encryptedPayloadCid?: unknown;
        };
        if (
          !isCidV1RawSha256(record.attestationCid) ||
          !isCidV1RawSha256(record.encryptedPayloadCid)
        ) {
          return {
            valid: false,
            reason:
              "G2_SEALED_ENVELOPE_REQUIRED: 合成プレースホルダではなく AES-256-GCM 暗号封筒から生成された CIDv1 (bafkrei...) が必要です。先に 14d/90d 自己差分を再計算してください。",
          };
        }
        const artifact = assessmentId ? this.sealedEnvelopes.get(assessmentId) : undefined;
        if (!artifact) {
          return {
            valid: false,
            reason:
              "G2_SEALED_ENVELOPE_REQUIRED: 対象評価の端末内 AES-256-GCM 暗号封筒が見つかりません。",
          };
        }
        if (
          computeCidV1RawSha256(artifact.envelopeBytes) !== record.encryptedPayloadCid ||
          computeCidV1RawSha256(artifact.attestationBytes) !== record.attestationCid
        ) {
          return {
            valid: false,
            reason:
              "G2_ENVELOPE_CID_MISMATCH: 暗号封筒バイナリまたはアテステーションの CIDv1 再計算が一致しません。",
          };
        }
        return { valid: true };
      }

      case "clear-device-only-personal-data":
      case "record-spirit-audit":
        return { valid: true };

      default:
        return { valid: false, reason: `未知の OSDK Action です: '${canonicalAction}'` };
    }
  }

  private async applyMutation(
    canonicalAction: string,
    params: Record<string, unknown>,
  ): Promise<{
    targetType: SpiritObjectTypeName;
    targetId: string;
    deviceOnlyFlag: boolean;
    summary: string;
  }> {
    const now = new Date().toISOString();

    switch (canonicalAction) {
      case "upsert-research-stage": {
        const stageId = String(params.stageId ?? this.nextId("stage"));
        const existing = this.findByPk("SpiritResearchStage", stageId);
        const row = {
          stageId,
          stageCode: String(params.stageCode ?? existing?.stageCode ?? "Stage"),
          title: String(params.title ?? existing?.title ?? ""),
          linearRef: String(params.linearRef ?? existing?.linearRef ?? "AWAI-383"),
          epistemicCategory: String(
            params.epistemicCategory ?? existing?.epistemicCategory ?? "hypothesis",
          ),
          summary: String(params.summary ?? existing?.summary ?? ""),
          status: String(params.status ?? existing?.status ?? "in-progress"),
          updatedAt: now,
        };
        if (existing) Object.assign(existing, row);
        else this.tables.SpiritResearchStage.push(row);
        return {
          targetType: "SpiritResearchStage",
          targetId: stageId,
          deviceOnlyFlag: false,
          summary: `研究ステージ ${stageId} を記録`,
        };
      }

      case "upsert-research-hypothesis": {
        const hypothesisId = String(params.hypothesisId ?? this.nextId("hyp"));
        const existing = this.findByPk("SpiritResearchHypothesis", hypothesisId);
        const row = {
          hypothesisId,
          stageId: String(params.stageId ?? existing?.stageId ?? "stage:home-memory"),
          title: String(params.title ?? existing?.title ?? ""),
          claimText: String(params.claimText ?? existing?.claimText ?? ""),
          primarySources: String(params.primarySources ?? existing?.primarySources ?? "app-spirit"),
          epistemicStatus: String(params.epistemicStatus ?? existing?.epistemicStatus ?? "hypothesis"),
          measurementProxy: String(params.measurementProxy ?? existing?.measurementProxy ?? "n/a"),
          falsificationCondition: String(
            params.falsificationCondition ?? existing?.falsificationCondition ?? "N-of-1 control",
          ),
          updatedAt: now,
        };
        if (existing) Object.assign(existing, row);
        else this.tables.SpiritResearchHypothesis.push(row);
        return {
          targetType: "SpiritResearchHypothesis",
          targetId: hypothesisId,
          deviceOnlyFlag: false,
          summary: `仮説 ${hypothesisId} を記録`,
        };
      }

      case "record-personal-observation": {
        const observationId = String(params.observationId ?? this.nextId("obs"));
        const dimensionId = String(params.dimensionId ?? "dim:emotional");
        const dayIndex = Number(params.dayIndex ?? 110);
        const valuePermille = Number(params.valuePermille ?? 650);
        const row = {
          observationId,
          dimensionId,
          placeId: String(params.placeId ?? "place:home-living-study"),
          dayIndex,
          valuePermille,
          calmPermille: Number(params.calmPermille ?? valuePermille),
          arousalPermille: Number(params.arousalPermille ?? 420),
          valencePermille: Number(params.valencePermille ?? valuePermille),
          coherencePermille: Number(params.coherencePermille ?? valuePermille),
          agencyPermille: Number(params.agencyPermille ?? valuePermille),
          connectednessPermille: Number(params.connectednessPermille ?? valuePermille),
          sourceKind: String(params.sourceKind ?? "self-report-checkin"),
          note: String(params.note ?? ""),
          deviceOnlyFlag: true,
          recordedAt: now,
        };
        this.tables.PersonalObservation.unshift(row);
        return {
          targetType: "PersonalObservation",
          targetId: observationId,
          deviceOnlyFlag: true,
          summary: `端末内観測 ${observationId} (${dimensionId}) を記録`,
        };
      }

      case "compute-wellbecoming-assessment": {
        const windowEndDay = Number(params.windowEndDay ?? 110);
        const series: Record<string, WellbecomingObservation[]> = {};
        for (const row of this.tables.PersonalObservation) {
          const key = String(row.dimensionId ?? "").replace(/^dim:/, "");
          if (!series[key]) series[key] = [];
          series[key].push({
            day: Number(row.dayIndex ?? 0),
            x: Number(row.valuePermille ?? 0),
          });
        }
        const assessed = assessWellbecoming(series, windowEndDay);
        const prev = this.tables.WellbecomingWindowAssessment[0];
        const prevState = prev
          ? {
              confirmed: String(prev.confirmedDirection ?? "stable") as WellbecomingDirection,
              pending: prev.pendingDirection
                ? (String(prev.pendingDirection) as WellbecomingDirection)
                : null,
              count: Number(prev.pendingCount ?? 0),
            }
          : null;
        const nextState = confirmDirectionHysteresis(prevState, assessed.direction);
        const assessmentId = String(params.assessmentId ?? this.nextId("assess"));
        const confirmedDirection = nextState.confirmed ?? assessed.direction;
        const aeadKey = await this.getOrCreateAeadKey();
        const artifact = await sealWellbecomingEnvelope(aeadKey, {
          assessmentId,
          windowEndDay,
          confirmedDirection,
          rawDirection: assessed.direction,
          usableDimensionsCount: assessed.usableDimensionsCount,
          worstDimensionKey: assessed.worstDimensionKey ?? "",
          dimensions: assessed.dimensions,
        });
        this.sealedEnvelopes.set(assessmentId, artifact);
        const row = {
          assessmentId,
          windowEndDay,
          rawDirection: assessed.direction,
          confirmedDirection,
          pendingDirection: nextState.pending ?? "",
          pendingCount: nextState.count,
          localIndexMilli: assessed.localIndexMilli ?? 0,
          usableDimensionsCount: assessed.usableDimensionsCount,
          worstDimensionKey: assessed.worstDimensionKey ?? "",
          dimensionResultsJson: JSON.stringify(assessed.dimensions),
          exportPseudonymDid: "did:awai:pseudo:30d-device-local",
          attestationCid: artifact.attestationCid,
          encryptedPayloadCid: artifact.encryptedPayloadCid,
          deviceOnlyFlag: true,
          assessedAt: now,
        };
        this.tables.WellbecomingWindowAssessment.unshift(row);
        return {
          targetType: "WellbecomingWindowAssessment",
          targetId: assessmentId,
          deviceOnlyFlag: true,
          summary: `Well-becoming 自己参照再評価 ${assessmentId} (direction=${row.confirmedDirection})`,
        };
      }

      case "upsert-spirit-node": {
        const nodeId = String(params.nodeId ?? this.nextId("node"));
        const existing = this.findByPk("SpiritNode", nodeId);
        let parsedVec: Record<string, number> = { calm: 0.7, focus: 0.4 };
        if (typeof params.emotionVectorJson === "string") {
          parsedVec = JSON.parse(params.emotionVectorJson) as Record<string, number>;
        } else if (params.emotionVector && typeof params.emotionVector === "object") {
          parsedVec = params.emotionVector as Record<string, number>;
        }
        const normalized = normalizeEmotionVector(parsedVec);
        const row = {
          nodeId,
          label: String(params.label ?? existing?.label ?? nodeId),
          nodeKind: String(params.nodeKind ?? existing?.nodeKind ?? "word-association"),
          placeId: String(params.placeId ?? existing?.placeId ?? "place:home-living-study"),
          emotionVectorJson: JSON.stringify(normalized),
          reactionTimeMs: Number(params.reactionTimeMs ?? existing?.reactionTimeMs ?? 900),
          surprisalEnergy: Number(existing?.surprisalEnergy ?? 0.5),
          posX: Number(existing?.posX ?? 0),
          posY: Number(existing?.posY ?? 0),
          posZ: Number(existing?.posZ ?? 0),
          eigenE2: Number(existing?.eigenE2 ?? 0),
          eigenE3: Number(existing?.eigenE3 ?? 0),
          eigenE4: Number(existing?.eigenE4 ?? 0),
          fixedAnchor: Boolean(params.fixedAnchor ?? existing?.fixedAnchor ?? false),
          deviceOnlyFlag: true,
          updatedAt: now,
        };
        if (existing) Object.assign(existing, row);
        else this.tables.SpiritNode.push(row);
        return {
          targetType: "SpiritNode",
          targetId: nodeId,
          deviceOnlyFlag: true,
          summary: `Spirit ノード ${nodeId} を登録・更新`,
        };
      }

      case "compute-spirit-manifold-snapshot": {
        const sigmaUi = Number(params.sigmaUi ?? 1.0);
        const windowEndDay = Number(params.windowEndDay ?? 110);
        const prevSnapshot = this.tables.SpiritManifoldSnapshot[0];
        const prevNodes = this.tables.SpiritNode.map((n) => ({
          nodeId: String(n.nodeId),
          posX: Number(n.posX ?? 0),
          posY: Number(n.posY ?? 0),
          posZ: Number(n.posZ ?? 0),
          emotionVector: normalizeEmotionVector(
            JSON.parse(String(n.emotionVectorJson ?? "{}")) as Record<string, number>,
          ),
        }));
        const nodeInputs: SpiritNodeInput[] = this.tables.SpiritNode.map((n) => ({
          nodeId: String(n.nodeId),
          label: String(n.label ?? n.nodeId),
          nodeKind: String(n.nodeKind ?? "word-association"),
          placeId: String(n.placeId ?? ""),
          emotionVector: JSON.parse(String(n.emotionVectorJson ?? "{}")) as Record<string, number>,
          reactionTimeMs: Number(n.reactionTimeMs ?? 0),
          fixedAnchor: Boolean(n.fixedAnchor),
        }));
        const manifold = computeSpiritManifold(nodeInputs, {
          sigmaUi,
          shellRadius: 2.4,
          iterations: 24,
          previousNodes: prevSnapshot ? prevNodes : undefined,
        });
        for (const computed of manifold.nodes) {
          const target = this.findByPk("SpiritNode", computed.nodeId);
          if (target) {
            target.posX = computed.posX;
            target.posY = computed.posY;
            target.posZ = computed.posZ;
            target.eigenE2 = computed.eigenE2;
            target.eigenE3 = computed.eigenE3;
            target.eigenE4 = computed.eigenE4;
            target.surprisalEnergy = computed.surprisalEnergy;
            target.updatedAt = now;
          }
        }
        const snapshotId = String(params.snapshotId ?? this.nextId("snap"));
        const snapRow = {
          snapshotId,
          title: String(params.title ?? `Spirit Manifold (sigma=${sigmaUi.toFixed(2)})`),
          windowEndDay,
          nodeCount: manifold.nodes.length,
          edgeCount: manifold.edges.length,
          sigmaUi: manifold.sigmaUi,
          sigmaEff: manifold.sigmaEff,
          spectralGap: manifold.spectralGap,
          participationRatio: manifold.participationRatio,
          tensegrityStress: manifold.tensegrityStress,
          selfDeltaDistance: manifold.selfDeltaDistance,
          coherenceIndex: manifold.coherenceIndex,
          edgesJson: JSON.stringify(manifold.edges),
          eigenvaluesJson: JSON.stringify(manifold.eigenvalues),
          modelStatus: "exploratory-local-computed",
          deviceOnlyFlag: true,
          computedAt: now,
        };
        this.tables.SpiritManifoldSnapshot.unshift(snapRow);
        return {
          targetType: "SpiritManifoldSnapshot",
          targetId: snapshotId,
          deviceOnlyFlag: true,
          summary: `Spirit 多様体スナップショット ${snapshotId} (gap=${manifold.spectralGap})`,
        };
      }

      case "propose-attunement-context": {
        const contextId = String(params.contextId ?? this.nextId("ctx"));
        const sensoryLoadBound = Number(params.sensoryLoadBound ?? 0.28);
        const latestAssessmentId = String(
          params.assessmentId ?? this.tables.WellbecomingWindowAssessment[0]?.assessmentId ?? "",
        );
        const latestSnapshotId = String(
          params.snapshotId ?? this.tables.SpiritManifoldSnapshot[0]?.snapshotId ?? "",
        );
        const row = {
          contextId,
          title: String(params.title),
          assessmentId: latestAssessmentId,
          snapshotId: latestSnapshotId,
          placeId: String(params.placeId ?? "place:home-living-study"),
          targetDimensionId: String(params.targetDimensionId ?? "dim:environmental"),
          allowedUseCategory: String(params.allowedUseCategory ?? "environmental-attunement"),
          guidanceMode: String(params.guidanceMode ?? "gentle-spatial-anchor"),
          contextSummary: String(
            params.contextSummary ??
              "自己参照デルタと空間記憶を統合した非診断の整えコンテキスト",
          ),
          suggestedPractice: String(
            params.suggestedPractice ?? "感覚負荷を抑え、落ち着いた光の場所で 3 分休息する",
          ),
          sensoryLoadBound,
          stopRulesCsv: "headache,palpitation,strong-anxiety,derealization,nausea,immediate-user-stop",
          epistemicDisclaimer:
            "非診断・自己参照ガイド（G3/G8/G10）。いつでも即座に停止できます。",
          status: String(params.status ?? "proposed"),
          deviceOnlyFlag: true,
          updatedAt: now,
        };
        this.tables.WellbecomingAttunementContext.unshift(row);
        return {
          targetType: "WellbecomingAttunementContext",
          targetId: contextId,
          deviceOnlyFlag: true,
          summary: `OSDK 整えコンテキスト ${contextId} を生成`,
        };
      }

      case "update-attunement-context-status": {
        const contextId = this.resolveTargetPk(params, "contextId");
        const ctx = this.findByPk("WellbecomingAttunementContext", contextId)!;
        const nextStatus = String(params.status);
        ctx.status = nextStatus;
        ctx.updatedAt = now;
        return {
          targetType: "WellbecomingAttunementContext",
          targetId: contextId,
          deviceOnlyFlag: true,
          summary: `整えコンテキスト ${contextId} を '${nextStatus}' へ更新`,
        };
      }

      case "register-domestic-place": {
        const placeId = String(params.placeId ?? this.nextId("place"));
        const occupancyYears = Number(params.occupancyYears ?? 1);
        const row = {
          placeId,
          name: String(params.name),
          placeKind: String(params.placeKind ?? "primary-home"),
          occupancyYears,
          memoryDensityIndex: 0,
          spiritPersistenceScore: 0,
          persistenceHalfLifeDays: Number(
            params.persistenceHalfLifeDays ??
              HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile
                .livedHomeExponentialTermHalfLifeDays,
          ),
          physicalSubstrateNotes: String(params.physicalSubstrateNotes ?? ""),
          wellbecomingImpact: String(params.wellbecomingImpact ?? "grounding-anchor"),
          ontologicalAxiomRef: HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.axiomId,
          deviceOnlyFlag: true,
          updatedAt: now,
        };
        this.tables.DomesticPlace.unshift(row);
        this.recomputePlaceMetrics(placeId);
        return {
          targetType: "DomesticPlace",
          targetId: placeId,
          deviceOnlyFlag: true,
          summary: `家・空間 ${placeId} を登録（${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa}）`,
        };
      }

      case "record-place-memory-imprint": {
        const imprintId = String(params.imprintId ?? this.nextId("imp"));
        const placeId = String(params.placeId);
        const row = {
          imprintId,
          placeId,
          title: String(params.title),
          memorySummary: String(params.memorySummary ?? ""),
          dominantEmotionKey: String(params.dominantEmotionKey ?? "calm"),
          emotionalChargePermille: Number(params.emotionalChargePermille ?? 680),
          valencePolarity: String(params.valencePolarity ?? "grounding"),
          sensoryAnchorCue: String(params.sensoryAnchorCue ?? "光・温度・手触り"),
          retentionStrength: Number(params.retentionStrength ?? 0.85),
          revisitCount: Number(params.revisitCount ?? 1),
          lastRevisitedDay: Number(params.lastRevisitedDay ?? 110),
          decayFactorLambda: Number(
            params.decayFactorLambda ??
              HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile.livedHomeLambdaPerDay,
          ),
          epistemicNote: "端末内限定・非診断（家・思い出・spirit残留モデル記録）",
          deviceOnlyFlag: true,
          recordedAt: now,
        };
        this.tables.PlaceMemoryImprint.unshift(row);
        this.recomputePlaceMetrics(placeId, Number(row.lastRevisitedDay));
        return {
          targetType: "PlaceMemoryImprint",
          targetId: imprintId,
          deviceOnlyFlag: true,
          summary: `空間記憶 ${imprintId} を ${placeId} に定着記録`,
        };
      }

      case "revisit-place-memory-imprint": {
        const imprintId = this.resolveTargetPk(params, "imprintId");
        const imp = this.findByPk("PlaceMemoryImprint", imprintId)!;
        const currentDay = Number(params.lastRevisitedDay ?? 111);
        imp.revisitCount = Number(imp.revisitCount ?? 0) + 1;
        imp.lastRevisitedDay = currentDay;
        if (params.retentionStrength !== undefined) {
          imp.retentionStrength = Number(params.retentionStrength);
        }
        this.recomputePlaceMetrics(String(imp.placeId), currentDay);
        return {
          targetType: "PlaceMemoryImprint",
          targetId: imprintId,
          deviceOnlyFlag: true,
          summary: `空間記憶 ${imprintId} を再訪問更新 (revisit=${imp.revisitCount})`,
        };
      }

      case "link-place-spirit-resonance": {
        const resonanceId = String(params.resonanceId ?? this.nextId("res"));
        const row = {
          resonanceId,
          placeId: String(params.placeId),
          imprintId: String(params.imprintId ?? ""),
          snapshotId: String(
            params.snapshotId ?? this.tables.SpiritManifoldSnapshot[0]?.snapshotId ?? "",
          ),
          dimensionId: String(params.dimensionId ?? "dim:environmental"),
          couplingStrength: Number(params.couplingStrength ?? 0.72),
          attunementDirection: String(params.attunementDirection ?? "grounding"),
          summary: String(params.summary ?? "家・記憶アンカーと Spirit 多様体の共鳴リンク"),
          deviceOnlyFlag: true,
          updatedAt: now,
        };
        this.tables.PlaceResonanceLinkRecord.unshift(row);
        return {
          targetType: "PlaceResonanceLinkRecord",
          targetId: resonanceId,
          deviceOnlyFlag: true,
          summary: `空間共鳴リンク ${resonanceId} を接続`,
        };
      }

      case "validate-wellbecoming-export": {
        const assessmentId =
          this.resolveTargetPk(params, "assessmentId") ||
          String(this.tables.WellbecomingWindowAssessment[0]?.assessmentId ?? "assess:day-110-synth");
        return {
          targetType: "WellbecomingWindowAssessment",
          targetId: assessmentId,
          deviceOnlyFlag: false,
          summary: `G8 厳格 5 フィールド輸出検証合格 (${assessmentId})`,
        };
      }

      case "clear-device-only-personal-data": {
        this.tables.PersonalObservation = [];
        this.tables.WellbecomingWindowAssessment = [];
        this.tables.SpiritNode = [];
        this.tables.SpiritManifoldSnapshot = [];
        this.tables.WellbecomingAttunementContext = [];
        this.tables.DomesticPlace = [];
        this.tables.PlaceMemoryImprint = [];
        this.tables.PlaceResonanceLinkRecord = [];
        this.sealedEnvelopes.clear();
        this.aeadKeyPromise = null;
        this.tables.SpiritAuditRecord = this.tables.SpiritAuditRecord.filter(
          (row) => row.deviceOnlyFlag !== true,
        );
        return {
          targetType: "SpiritAuditRecord",
          targetId: "device-wipe",
          deviceOnlyFlag: false,
          summary: "端末内限定データ (deviceOnlyFlag=true) をすべて消去しました",
        };
      }

      case "record-spirit-audit":
      default: {
        const auditId = String(params.auditId ?? this.nextId("audit"));
        const deviceOnlyFlag = Boolean(params.deviceOnlyFlag ?? true);
        const row = {
          auditId,
          actionApiName: String(params.actionApiName ?? "manual-audit"),
          targetObjectId: String(params.targetObjectId ?? ""),
          actorKind: String(params.actorKind ?? "human"),
          actorId: String(params.actorId ?? "owner"),
          operationId: String(params.operationId ?? this.nextId("op")),
          route: "local-inprocess",
          verdict: String(params.verdict ?? "allow"),
          deviceOnlyFlag,
          receiptDigestSha256: computeSyntheticReceiptDigest(`${auditId}:${now}`),
          summary: String(params.summary ?? "manual spirit audit"),
          recordedAt: now,
        };
        this.tables.SpiritAuditRecord.unshift(row);
        return {
          targetType: "SpiritAuditRecord",
          targetId: auditId,
          deviceOnlyFlag,
          summary: row.summary,
        };
      }
    }
  }

  async handleRequest(
    method: string,
    pathname: string,
    body?: Record<string, unknown>,
  ): Promise<{ status: number; body: unknown }> {
    const segments = pathname.split("/").filter(Boolean);

    if (segments[4] === "fullMetadata" || segments[4] === "ontology") {
      return { status: 200, body: ontologyBundle };
    }

    if (segments[3] && segments[4] === "actionTypes" && segments[5]) {
      const rawAction = segments[5];
      const canonical = ACTION_ALIASES[rawAction] ?? rawAction;
      const targetType = ACTION_TARGET_OBJECT[canonical] ?? "SpiritResearchStage";
      const isCreate = CREATE_ACTIONS.has(canonical);
      const rawOntology = (
        ontologyBundle as unknown as {
          ontology?: {
            actionTypes?: Record<
              string,
              {
                actionType?: {
                  metadata?: {
                    displayMetadata?: { displayName?: string; description?: string };
                    parameters?: Record<
                      string,
                      {
                        displayMetadata?: { displayName?: string };
                        type?: {
                          type?: string;
                          objectReference?: { objectTypeId?: string };
                          object?: { objectTypeApiName?: string };
                        };
                        required?: boolean;
                      }
                    >;
                  };
                };
              }
            >;
          };
        }
      ).ontology;
      const meta = rawOntology?.actionTypes?.[canonical]?.actionType?.metadata;
      const parameters: Record<string, unknown> = {};
      for (const [paramKey, param] of Object.entries(meta?.parameters ?? {})) {
        const objectTypeRef =
          param.type?.objectReference?.objectTypeId ?? param.type?.object?.objectTypeApiName;
        const isObjectParam =
          param.type?.type === "objectReference" || param.type?.type === "object";
        parameters[paramKey] = {
          displayName: param.displayMetadata?.displayName ?? paramKey,
          description: "",
          required: paramKey === "objectToModifyParameter" ? true : Boolean(param.required),
          dataType: isObjectParam
            ? {
                type: "object",
                objectTypeApiName: objectTypeRef ?? targetType,
                objectApiName: objectTypeRef ?? targetType,
              }
            : { type: param.type?.type ?? "string" },
          typeClasses: [],
        };
      }
      return {
        status: 200,
        body: {
          apiName: canonical,
          displayName: meta?.displayMetadata?.displayName ?? canonical,
          description: meta?.displayMetadata?.description ?? canonical,
          rid: `ri.actions.main.action-type.${canonical}`,
          status: "ACTIVE",
          parameters,
          operations: [
            isCreate
              ? { type: "createObject", objectTypeApiName: targetType }
              : { type: "modifyObject", objectTypeApiName: targetType },
          ],
        },
      };
    }

    if (segments[3] && segments[4] === "objectTypes" && segments[6] === "fullMetadata") {
      const objectType = segments[5] as SpiritObjectTypeName;
      const pk = PK_FIELDS[objectType] ?? "id";
      const titleProp = TITLE_FIELDS[objectType] ?? pk;
      const rawOntology = (
        ontologyBundle as unknown as {
          ontology?: {
            objectTypes?: Record<
              string,
              {
                objectType?: {
                  displayMetadata?: { displayName?: string; pluralDisplayName?: string };
                  propertyTypes?: Record<
                    string,
                    {
                      apiName?: string;
                      type?: { type?: string };
                      displayMetadata?: { displayName?: string };
                    }
                  >;
                };
              }
            >;
          };
        }
      ).ontology;
      const ot = rawOntology?.objectTypes?.[objectType]?.objectType;
      const properties: Record<string, unknown> = {};
      for (const [propKey, prop] of Object.entries(ot?.propertyTypes ?? {})) {
        const apiName = prop.apiName ?? propKey;
        properties[apiName] = {
          displayName: prop.displayMetadata?.displayName ?? apiName,
          rid: `ri.ontology.main.property.${objectType}.${apiName}`,
          status: { type: "active" },
          visibility: "NORMAL",
          dataType: { type: prop.type?.type ?? "string" },
          typeClasses: [],
        };
      }
      if (!properties[pk]) {
        properties[pk] = {
          displayName: pk,
          rid: `ri.ontology.main.property.${objectType}.${pk}`,
          status: { type: "active" },
          visibility: "NORMAL",
          dataType: { type: "string" },
          typeClasses: [],
        };
      }
      return {
        status: 200,
        body: {
          objectType: {
            apiName: objectType,
            displayName: ot?.displayMetadata?.displayName ?? objectType,
            pluralDisplayName: ot?.displayMetadata?.pluralDisplayName ?? `${objectType}s`,
            primaryKey: pk,
            titleProperty: titleProp,
            rid: `ri.ontology.main.object-type.${objectType}`,
            status: "ACTIVE",
            visibility: "NORMAL",
            icon: { type: "blueprint", color: "#0f766e", name: "globe-network" },
            properties,
          },
          linkTypes: [],
          implementsInterfaces: [],
          implementsInterfaces2: {},
          sharedPropertyTypeMapping: {},
        },
      };
    }

    if (segments[4] === "objects" && segments[5]) {
      const objectType = segments[5] as SpiritObjectTypeName;
      if (segments[6] && method === "GET") {
        const row = this.findByPk(objectType, decodeURIComponent(segments[6]));
        if (!row) {
          return { status: 404, body: { errorCode: "OBJECT_NOT_FOUND", message: segments[6] } };
        }
        return { status: 200, body: hydrateRow(objectType, row) };
      }
      const where = body?.where as WhereClause | undefined;
      const rows = (this.tables[objectType] ?? [])
        .filter((row) => matchesWhere(row, where))
        .map((row) => hydrateRow(objectType, row));
      return { status: 200, body: { data: rows } };
    }

    if (segments[4] === "objectSets" && segments[5] === "loadObjects") {
      const objectSet = (body?.objectSet ?? {}) as {
        objectType?: SpiritObjectTypeName;
        objectSet?: { objectType?: SpiritObjectTypeName };
        where?: WhereClause;
      };
      const objectType = (objectSet.objectType ??
        objectSet.objectSet?.objectType) as SpiritObjectTypeName;
      const rows = (this.tables[objectType] ?? [])
        .filter((row) => matchesWhere(row, objectSet.where))
        .map((row) => hydrateRow(objectType, row));
      return { status: 200, body: { data: rows } };
    }

    if (segments[4] === "objectSets" && segments[5] === "aggregate") {
      const objectSet = (body?.objectSet ?? {}) as {
        objectType?: SpiritObjectTypeName;
        where?: WhereClause;
      };
      const rows = (this.tables[objectSet.objectType as SpiritObjectTypeName] ?? []).filter(
        (row) => matchesWhere(row, objectSet.where),
      );
      return {
        status: 200,
        body: {
          excludedItems: 0,
          accuracy: "ACCURATE",
          data: [{ group: {}, metrics: [{ name: "count", value: rows.length }] }],
        },
      };
    }

    if (method === "POST" && segments[4] === "actions" && segments[6] === "apply") {
      const rawAction = segments[5];
      const canonical = ACTION_ALIASES[rawAction] ?? rawAction;
      const mode = String(
        (body?.options as { mode?: string } | undefined)?.mode ?? "VALIDATE_AND_EXECUTE",
      );
      const params = (body?.parameters ?? {}) as Record<string, unknown>;

      const validation = this.validateAction(canonical, params);
      if (!validation.valid) {
        return {
          status: 200,
          body: {
            validation: {
              result: "INVALID",
              submissionCriteria: [
                { configuredFailureMessage: validation.reason, result: "INVALID" },
              ],
              parameters: {},
            },
          },
        };
      }

      if (mode === "VALIDATE_ONLY") {
        return {
          status: 200,
          body: {
            validation: {
              result: "VALID",
              submissionCriteria: [],
              parameters: {},
            },
          },
        };
      }

      const isCreate = CREATE_ACTIONS.has(canonical);
      const applied = await this.applyMutation(canonical, params);
      let recordedAuditId: string | undefined;
      if (canonical !== "record-spirit-audit") {
        const opId = String(params.operationId ?? this.nextId("op"));
        const recordedAt = new Date().toISOString();
        recordedAuditId = this.nextId("audit");
        this.tables.SpiritAuditRecord.unshift({
          auditId: recordedAuditId,
          actionApiName: canonical,
          targetObjectId: applied.targetId,
          actorKind: String(params.actorKind ?? "human"),
          actorId: String(params.actorId ?? "owner-device"),
          operationId: opId,
          route: "local-inprocess",
          verdict: applied.deviceOnlyFlag ? "allow-device-only" : "allow-metadata",
          deviceOnlyFlag: applied.deviceOnlyFlag,
          receiptDigestSha256: computeSyntheticReceiptDigest(
            `${canonical}:${applied.targetId}:${opId}:${recordedAt}`,
          ),
          summary: applied.summary,
          recordedAt,
        });
      }
      this.emitChange();

      const editEntries: Array<{
        type: "addObject" | "modifyObject";
        primaryKey: string;
        objectType: string;
      }> = [
        {
          type: isCreate ? "addObject" : "modifyObject",
          primaryKey: applied.targetId,
          objectType: applied.targetType,
        },
      ];
      if (recordedAuditId) {
        editEntries.push({
          type: "addObject",
          primaryKey: recordedAuditId,
          objectType: "SpiritAuditRecord",
        });
      }

      return {
        status: 200,
        body: {
          validation: {
            result: "VALID",
            submissionCriteria: [],
            parameters: {},
          },
          edits: {
            type: "edits",
            edits: editEntries,
            addedObjectCount: (isCreate ? 1 : 0) + (recordedAuditId ? 1 : 0),
            modifiedObjectsCount: isCreate ? 0 : 1,
            deletedObjectsCount: 0,
            addedLinksCount: 0,
            deletedLinksCount: 0,
          },
        },
      };
    }

    return { status: 200, body: { data: [] } };
  }

  createFetch(): typeof fetch {
    return async (input, init) => {
      const urlStr =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.toString()
            : input.url;
      const url = new URL(urlStr, "http://127.0.0.1:8788");
      const method = (init?.method ?? "GET").toUpperCase();
      const parsedBody =
        typeof init?.body === "string" && init.body.trim().length > 0
          ? (JSON.parse(init.body) as Record<string, unknown>)
          : undefined;

      const result = await this.handleRequest(method, url.pathname, parsedBody);
      return new Response(JSON.stringify(result.body), {
        status: result.status,
        headers: { "Content-Type": "application/json" },
      });
    };
  }
}
