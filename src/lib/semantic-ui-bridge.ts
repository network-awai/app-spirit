/**
 * Epistemic, Privacy, and Semantic UI boundary guards shared across
 * React UI, in-process Foundry v2 OSDK engine, and Yataverse loopback client.
 *
 * Enforces:
 * - G2: Device-only containment for all personal observations, Spirit nodes/snapshots,
 *       domestic places, memory imprints, resonance links, attunement contexts, and personal audits.
 * - G3: Non-diagnostic, non-prescriptive, non-therapeutic text boundaries.
 * - G8: Zero cohort comparison, peer ranking, percentile, leaderboard, or health-score fields.
 * - G10: Anti-pseudoscience boundary separating hypotheses from supernatural/clinical proof claims.
 */

/**
 * Strictly the 3 economic-layer uses allowed under ADR 2610271940.
 */
export const ADR_2610271940_ECONOMIC_USES = [
  "recovery-support",
  "rest-and-deceleration",
  "contribution-annotation",
] as const;

/**
 * Local device-only attunement context extension; never exported to the economic layer.
 */
export const LOCAL_DEVICE_ATTUNEMENT_EXTENSIONS = [
  "environmental-attunement",
] as const;

export const ALLOWED_ATTUNEMENT_USE_CATEGORIES = [
  ...ADR_2610271940_ECONOMIC_USES,
  ...LOCAL_DEVICE_ATTUNEMENT_EXTENSIONS,
] as const;

export type AllowedAttunementUseCategory = (typeof ALLOWED_ATTUNEMENT_USE_CATEGORIES)[number];

export const DEVICE_ONLY_OBJECT_TYPES = new Set([
  "PersonalObservation",
  "WellbecomingWindowAssessment",
  "SpiritNode",
  "SpiritManifoldSnapshot",
  "WellbecomingAttunementContext",
  "DomesticPlace",
  "PlaceMemoryImprint",
  "PlaceResonanceLinkRecord",
]);

export const ALLOWED_LOOPBACK_OBJECT_TYPES = new Set([
  "SpiritResearchStage",
  "SpiritResearchHypothesis",
  "WellbecomingDimension",
  "SpiritAuditRecord",
]);

export const DEVICE_ONLY_ACTIONS = new Set([
  "record-personal-observation",
  "recordPersonalObservation",
  "compute-wellbecoming-assessment",
  "computeWellbecomingAssessment",
  "upsert-spirit-node",
  "upsertSpiritNode",
  "compute-spirit-manifold-snapshot",
  "computeSpiritManifoldSnapshot",
  "propose-attunement-context",
  "proposeAttunementContext",
  "update-attunement-context-status",
  "updateAttunementContextStatus",
  "register-domestic-place",
  "registerDomesticPlace",
  "record-place-memory-imprint",
  "recordPlaceMemoryImprint",
  "revisit-place-memory-imprint",
  "revisitPlaceMemoryImprint",
  "link-place-spirit-resonance",
  "linkPlaceSpiritResonance",
  "validate-wellbecoming-export",
  "validateWellbecomingExport",
  "clear-device-only-personal-data",
  "clearDeviceOnlyPersonalData",
]);

export const ALLOWED_LOOPBACK_ACTIONS = new Set([
  "upsert-research-stage",
  "upsertResearchStage",
  "upsert-research-hypothesis",
  "upsertResearchHypothesis",
  "record-spirit-audit",
  "recordSpiritAudit",
]);

export const MAX_SAFE_SENSORY_LOAD_BOUND = 0.7;

export interface BoundaryValidationResult {
  valid: boolean;
  code?: string;
  reason?: string;
}

const DIAGNOSTIC_PATTERNS = [
  "と診断します",
  "確定診断",
  "治療します",
  "処方します",
  "病気です",
  "うつ病です",
  "適応障害です",
  "clinical diagnosis",
  "diagnose you",
  "prescribe",
] as const;

const PSEUDOSCIENCE_PATTERNS = [
  "霊魂の実在を証明",
  "超常現象を証明",
  "医学的に治癒を保証",
  "霊的治療",
  "guarantees cure",
  "proves supernatural",
  "proves independent lifeform",
] as const;

const FORBIDDEN_COHORT_KEY_FRAGMENTS = [
  "cohort",
  "peer",
  "percentile",
  "leaderboard",
  "healthscore",
  "ranking",
] as const;

export function validateActorKind(actorKind: unknown): BoundaryValidationResult {
  const value = String(actorKind ?? "human").trim();
  if (value === "human" || value === "ai-agent" || value === "system") {
    return { valid: true };
  }
  return {
    valid: false,
    code: "INVALID_ACTOR_KIND",
    reason: `actorKind must be human, ai-agent, or system (received '${value}').`,
  };
}

export function validateNonDiagnosticText(text: unknown): BoundaryValidationResult {
  const s = String(text ?? "");
  const lower = s.toLowerCase();
  for (const pat of DIAGNOSTIC_PATTERNS) {
    if (lower.includes(pat.toLowerCase())) {
      return {
        valid: false,
        code: "DIAGNOSIS_BOUNDARY_BLOCKED",
        reason: `DIAGNOSIS_BOUNDARY_BLOCKED: G3 非診断規定により診断・治療・処方表現 ('${pat}') は記録できません。`,
      };
    }
  }
  return { valid: true };
}

export function validateEpistemicBoundary(text: unknown): BoundaryValidationResult {
  const s = String(text ?? "");
  const lower = s.toLowerCase();
  for (const pat of PSEUDOSCIENCE_PATTERNS) {
    if (lower.includes(pat.toLowerCase())) {
      return {
        valid: false,
        code: "EPISTEMIC_OVERCLAIM_BLOCKED",
        reason: `EPISTEMIC_OVERCLAIM_BLOCKED: G10 科学的境界により過大主張 ('${pat}') は記録できません。`,
      };
    }
  }
  return { valid: true };
}

export function validateNoCohortComparison(payload: unknown): BoundaryValidationResult {
  const walk = (node: unknown): BoundaryValidationResult => {
    if (!node || typeof node !== "object") return { valid: true };
    if (Array.isArray(node)) {
      for (const item of node) {
        const res = walk(item);
        if (!res.valid) return res;
      }
      return { valid: true };
    }
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      const norm = k.toLowerCase().replace(/[-_]/g, "");
      for (const frag of FORBIDDEN_COHORT_KEY_FRAGMENTS) {
        if (norm.includes(frag)) {
          return {
            valid: false,
            code: "COHORT_COMPARISON_FORBIDDEN",
            reason: `COHORT_COMPARISON_FORBIDDEN: G8 自己参照規定により集団・順位比較フィールド ('${k}') は禁止されています。`,
          };
        }
      }
      const nested = walk(v);
      if (!nested.valid) return nested;
    }
    return { valid: true };
  };
  return walk(payload);
}

export function validateSensoryLoadBound(bound: unknown): BoundaryValidationResult {
  const num = Number(bound);
  if (!Number.isFinite(num) || num < 0 || num > MAX_SAFE_SENSORY_LOAD_BOUND) {
    return {
      valid: false,
      code: "SENSORY_LOAD_BOUND_EXCEEDED",
      reason: `SENSORY_LOAD_BOUND_EXCEEDED: sensoryLoadBound は 0..${MAX_SAFE_SENSORY_LOAD_BOUND} の安全範囲内である必要があります (received ${String(bound)}).`,
    };
  }
  return { valid: true };
}

export function validateAllowedUseCategory(category: unknown): BoundaryValidationResult {
  const cat = String(category ?? "").trim();
  if ((ALLOWED_ATTUNEMENT_USE_CATEGORIES as readonly string[]).includes(cat)) {
    return { valid: true };
  }
  return {
    valid: false,
    code: "DISALLOWED_USE_CATEGORY",
    reason: `DISALLOWED_USE_CATEGORY: ADR 2610271940 経済層 3 用途 (${ADR_2610271940_ECONOMIC_USES.join(" / ")}) または端末内限定拡張 (${LOCAL_DEVICE_ATTUNEMENT_EXTENSIONS.join(" / ")}) のみ許可されています (received '${cat}').`,
  };
}

export function isDeviceOnlyObjectType(objectType: string): boolean {
  return DEVICE_ONLY_OBJECT_TYPES.has(objectType);
}

export function isDeviceOnlyAction(actionApiName: string): boolean {
  return DEVICE_ONLY_ACTIONS.has(actionApiName);
}

export function hasDeviceOnlyFlagTrue(payload: unknown): boolean {
  if (!payload || typeof payload !== "object") return false;
  if (Array.isArray(payload)) {
    return payload.some(hasDeviceOnlyFlagTrue);
  }
  const rec = payload as Record<string, unknown>;
  if (rec.deviceOnlyFlag === true) return true;
  return Object.values(rec).some(hasDeviceOnlyFlagTrue);
}

export function whereClauseEnforcesDeviceOnlyFalse(where: unknown): boolean {
  if (!where || typeof where !== "object" || Array.isArray(where)) {
    return false;
  }
  const rec = where as { type?: unknown; field?: unknown; value?: unknown };
  if (rec.type === "eq" && rec.field === "deviceOnlyFlag" && rec.value === false) {
    return true;
  }
  if (rec.type === "and" && Array.isArray(rec.value)) {
    return rec.value.some((child) => whereClauseEnforcesDeviceOnlyFalse(child));
  }
  return false;
}

export function isDeviceOnlyOsdkRequest(
  pathname: string,
  parsedBody?: unknown,
): { blocked: boolean; reason?: string } {
  const segments = pathname.split("/").filter(Boolean);
  // /api/v2/ontologies/{rid}/objects/{objectType}
  if (segments[4] === "objects" && segments[5]) {
    const objectType = segments[5];
    if (isDeviceOnlyObjectType(objectType) || !ALLOWED_LOOPBACK_OBJECT_TYPES.has(objectType)) {
      return {
        blocked: true,
        reason: `DEVICE_ONLY_SYNC_FORBIDDEN: 個人または非共有データ型 '${objectType}' の端末外 loopback 送信は G2 により遮断されます。`,
      };
    }
    if (objectType === "SpiritAuditRecord") {
      const whereClause =
        parsedBody && typeof parsedBody === "object"
          ? (parsedBody as { where?: unknown }).where
          : undefined;
      if (!whereClauseEnforcesDeviceOnlyFalse(whereClause)) {
        return {
          blocked: true,
          reason:
            "DEVICE_ONLY_SYNC_FORBIDDEN: SpiritAuditRecord の読出しには where: { type: 'eq', field: 'deviceOnlyFlag', value: false } が必須です。",
        };
      }
    }
  }
  // /api/v2/ontologies/{rid}/objectSets/loadObjects|aggregate
  if (segments[4] === "objectSets") {
    const objSet =
      parsedBody && typeof parsedBody === "object"
        ? (
            parsedBody as {
              objectSet?: {
                objectType?: string;
                where?: unknown;
                objectSet?: { objectType?: string; where?: unknown };
              };
            }
          ).objectSet
        : undefined;
    const objectType = objSet?.objectType ?? objSet?.objectSet?.objectType;
    if (!objectType || isDeviceOnlyObjectType(objectType) || !ALLOWED_LOOPBACK_OBJECT_TYPES.has(objectType)) {
      return {
        blocked: true,
        reason: `DEVICE_ONLY_SYNC_FORBIDDEN: ObjectSet クエリ対象 '${objectType ?? "unknown"}' の端末外 loopback 送信は許可されていません。`,
      };
    }
    if (objectType === "SpiritAuditRecord") {
      const whereClause = objSet?.where ?? objSet?.objectSet?.where;
      if (!whereClauseEnforcesDeviceOnlyFalse(whereClause)) {
        return {
          blocked: true,
          reason:
            "DEVICE_ONLY_SYNC_FORBIDDEN: SpiritAuditRecord の ObjectSet 読出しには where: { type: 'eq', field: 'deviceOnlyFlag', value: false } が必須です。",
        };
      }
    }
  }
  // /api/v2/ontologies/{rid}/actions/{actionName}/apply
  if (segments[4] === "actions" && segments[5]) {
    const actionName = segments[5];
    if (isDeviceOnlyAction(actionName) || !ALLOWED_LOOPBACK_ACTIONS.has(actionName)) {
      return {
        blocked: true,
        reason: `DEVICE_ONLY_SYNC_FORBIDDEN: 個人または非共有操作 '${actionName}' は端末内限定であり外部 loopback 送信は禁止されています。`,
      };
    }
    if (actionName === "record-spirit-audit" || actionName === "recordSpiritAudit") {
      const params =
        parsedBody && typeof parsedBody === "object"
          ? (parsedBody as { parameters?: Record<string, unknown> }).parameters
          : undefined;
      const flag = params?.deviceOnlyFlag;
      const rawActionApiName = params?.actionApiName;
      const actionApiName = typeof rawActionApiName === "string" ? rawActionApiName.trim() : "";
      if (
        flag !== false ||
        !actionApiName ||
        isDeviceOnlyAction(actionApiName) ||
        !ALLOWED_LOOPBACK_ACTIONS.has(actionApiName)
      ) {
        return {
          blocked: true,
          reason:
            "DEVICE_ONLY_SYNC_FORBIDDEN: SpiritAuditRecord の外部同期は明示的 deviceOnlyFlag===false かつ共有メタデータ操作（upsert-research-stage / upsert-research-hypothesis / record-spirit-audit）の非 PII 監査のみ許可されます。",
        };
      }
    }
  }
  if (hasDeviceOnlyFlagTrue(parsedBody)) {
    return {
      blocked: true,
      reason:
        "DEVICE_ONLY_SYNC_FORBIDDEN: deviceOnlyFlag=true を含むペイロードの端末外送信は禁止されています。",
    };
  }
  return { blocked: false };
}

/**
 * Pure TypeScript SHA-256 implementation for deterministic local receipt digests (Browser + Node).
 */
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(value: number, bits: number): number {
  return (value >>> bits) | (value << (32 - bits));
}

export function sha256Bytes(bytes: Uint8Array): Uint8Array {
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x1_0000_0000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const hash = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = hash;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    hash[0] = (hash[0] + a) >>> 0;
    hash[1] = (hash[1] + b) >>> 0;
    hash[2] = (hash[2] + c) >>> 0;
    hash[3] = (hash[3] + d) >>> 0;
    hash[4] = (hash[4] + e) >>> 0;
    hash[5] = (hash[5] + f) >>> 0;
    hash[6] = (hash[6] + g) >>> 0;
    hash[7] = (hash[7] + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const outView = new DataView(out.buffer);
  for (let i = 0; i < 8; i += 1) {
    outView.setUint32(i * 4, hash[i], false);
  }
  return out;
}

export function computeSyntheticReceiptDigest(input: string): string {
  const digest = sha256Bytes(new TextEncoder().encode(input));
  return Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
}
