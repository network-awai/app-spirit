import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM } from "../../ontology/axioms.mts";
import {
  ADR_2610271940_ECONOMIC_USES,
  LOCAL_DEVICE_ATTUNEMENT_EXTENSIONS,
  isDeviceOnlyOsdkRequest,
} from "../lib/semantic-ui-bridge";
import { createSpiritOsdkClient } from "../lib/spirit-osdk-client";
import {
  computeCidV1RawSha256,
  generateDeviceAeadKey,
  isCidV1RawSha256,
  openWellbecomingEnvelope,
} from "../lib/aead-cid";
import {
  computePlaceSpiritPersistence,
  computeRbfAffinity,
  computeSpiritManifold,
  normalizeEmotionVector,
} from "../lib/spirit-physics-engine";
import {
  DomesticPlace,
  PlaceMemoryImprint,
  SpiritManifoldSnapshot,
  WellbecomingAttunementContext,
  WellbecomingWindowAssessment,
  clearDeviceOnlyPersonalData,
  computeWellbecomingAssessment,
  proposeAttunementContext,
  recordPersonalObservation,
  recordPlaceMemoryImprint,
  registerDomesticPlace,
  revisitPlaceMemoryImprint,
  validateWellbecomingExport,
} from "@awai/spirit-sdk";

const REPO_ROOT = join(import.meta.dirname, "..", "..");

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === ".git" ||
      entry.name === "node_modules" ||
      entry.name === "dist" ||
      entry.name === "target" ||
      entry.name === "sdk"
    ) {
      continue;
    }
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

describe("Spirit in Physics engine, Home Memory .mts axiom, OSDK gates, and hygiene", () => {
  it("computes symmetric RBF kernel, non-negative Laplacian eigenvalues, tensegrity positions, and self-delta", () => {
    const vecs = [
      normalizeEmotionVector({ calm: 0.9, joy: 0.2 }),
      normalizeEmotionVector({ joy: 0.85, calm: 0.3 }),
      normalizeEmotionVector({ focus: 0.9, calm: 0.1 }),
      normalizeEmotionVector({ fear: 0.85, confusion: 0.3 }),
    ];
    const { weights } = computeRbfAffinity(vecs, 1.0);
    expect(weights[0][1]).toBeCloseTo(weights[1][0], 6);

    const nodes = [
      {
        nodeId: "n1",
        label: "Calm",
        nodeKind: "emotion-anchor",
        placeId: "place:1",
        emotionVector: vecs[0],
        fixedAnchor: true,
      },
      {
        nodeId: "n2",
        label: "Home",
        nodeKind: "place-anchor",
        placeId: "place:1",
        emotionVector: vecs[1],
        reactionTimeMs: 750,
      },
      {
        nodeId: "n3",
        label: "Work",
        nodeKind: "word-association",
        placeId: "place:1",
        emotionVector: vecs[2],
        reactionTimeMs: 1100,
      },
      {
        nodeId: "n4",
        label: "Alert",
        nodeKind: "word-association",
        placeId: "place:1",
        emotionVector: vecs[3],
        reactionTimeMs: 1400,
      },
    ];

    const m1 = computeSpiritManifold(nodes, { sigmaUi: 1.0, iterations: 24 });
    expect(m1.eigenvalues[0]).toBeGreaterThanOrEqual(0);
    expect(m1.eigenvalues[0]).toBeLessThan(0.05);
    expect(m1.spectralGap).toBeGreaterThanOrEqual(0);
    expect(m1.participationRatio).toBeGreaterThan(0);
    expect(m1.selfDeltaDistance).toBe(0);
    for (const node of m1.nodes) {
      expect(Number.isFinite(node.posX)).toBe(true);
      expect(Number.isFinite(node.posY)).toBe(true);
      expect(Number.isFinite(node.posZ)).toBe(true);
    }

    const mSame = computeSpiritManifold(nodes, {
      sigmaUi: 1.0,
      iterations: 24,
      previousNodes: m1.nodes,
    });
    expect(mSame.selfDeltaDistance).toBe(0);

    const perturbed = nodes.map((n, idx) =>
      idx === 3 ? { ...n, emotionVector: { calm: 0.9, joy: 0.4 } } : n,
    );
    const mPerturbed = computeSpiritManifold(perturbed, {
      sigmaUi: 1.0,
      iterations: 24,
      previousNodes: m1.nodes,
    });
    expect(mPerturbed.selfDeltaDistance).toBeGreaterThan(0.1);
  });

  it("embeds the Home Memory & Spirit Persistence axiom in .mts and compiled ontology.json", () => {
    const phrase = "家には思い出がつく、spirit が残りやすい";
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa).toBe(phrase);

    const axiomsSrc = readFileSync(join(REPO_ROOT, "ontology", "axioms.mts"), "utf8");
    const ontologySrc = readFileSync(join(REPO_ROOT, "ontology", "ontology.mts"), "utf8");
    const ontologyJson = readFileSync(join(REPO_ROOT, "ontology", "ontology.json"), "utf8");

    expect(axiomsSrc).toContain(phrase);
    expect(ontologySrc).toContain("HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM");
    expect(ontologyJson).toContain(phrase);

    // Verify synchronized ADR 2610271940 3 economic uses vs local device-only extension and finalized falsification protocols
    expect(ADR_2610271940_ECONOMIC_USES).toHaveLength(3);
    expect(LOCAL_DEVICE_ATTUNEMENT_EXTENSIONS).toEqual(["environmental-attunement"]);
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.designClassification).toBe(
      "exploratory-pilot",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.primaryControlCondition).toContain(
      "馴染みのある非居住空間",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.decayEstimationRestriction).toContain(
      "MUST NOT be estimated from the 6-session cue pilot",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.primaryOutcomeScale).toContain(
      "[0, 1]",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.primaryOutcomeScale).toContain(
      "[-1, 1]",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.primaryOutcomeScale).toContain(
      "[-2, 2]",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.primaryOutcomeItem).toContain(
      "coherencePermille",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.intervalMethodAndLevel).toContain(
      "1/8",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.intervalMethodAndLevel).toContain(
      "80%",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.missingnessRule).toContain(
      "B_min = 3",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.missingnessRule).toContain(
      "hold",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.pilotProtocolSpec.safetyStopEstimandNote).toContain(
      "completer-only",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.timeOriginAndClockAssumption).toContain(
      "t_revisit = t_0",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.timeOriginAndClockAssumption).toContain(
      "revisitCount = 0",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.h2DecayProtocolSpec.minDeltaLambdaPerDay).toBe(
      0.005,
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.h3InterventionProtocolSpec.madFloorNonReuseNote).toContain(
      "floorPermille = 50",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.falsificationCriteria[2]).not.toContain("floor");
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.falsificationCriteria[2]).not.toContain(
      "safety-stop",
    );
    expect(HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.safetyStopPolicy).toContain(
      "Independent safety governance",
    );

    // Lived-in domestic space (low decay lambda) retains persistence far longer than transient space
    const homeStats = computePlaceSpiritPersistence(
      5,
      [
        {
          retentionStrength: 0.9,
          decayFactorLambda: 0.0012,
          revisitCount: 20,
          lastRevisitedDay: 100,
          emotionalChargePermille: 750,
        },
      ],
      280,
    );
    const transientStats = computePlaceSpiritPersistence(
      0.1,
      [
        {
          retentionStrength: 0.9,
          decayFactorLambda: 0.045,
          revisitCount: 1,
          lastRevisitedDay: 100,
          emotionalChargePermille: 750,
        },
      ],
      280,
    );
    expect(homeStats.meanEffectiveRetention).toBeGreaterThan(transientStats.meanEffectiveRetention);
    expect(homeStats.spiritPersistenceScore).toBeGreaterThan(transientStats.spiritPersistenceScore);

  });

  it("executes OSDK actions cleanly and enforces G2/G3/G8/G10 fail-closed guards", async () => {
    const bundle = createSpiritOsdkClient({ preferTauriBridge: false });

    // Create DomesticPlace + PlaceMemoryImprint + Revisit
    const placeParams = {
      placeId: "place:test-house",
      name: "テスト自宅",
      placeKind: "primary-home",
      occupancyYears: 6,
      memoryDensityIndex: 0,
      spiritPersistenceScore: 0,
      persistenceHalfLifeDays: 577,
      physicalSubstrateNotes: "南向きの窓辺",
      wellbecomingImpact: "grounding",
      ontologicalAxiomRef: HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.axiomId,
      deviceOnlyFlag: true,
      updatedAt: new Date().toISOString(),
    };

    const dryPlace = (await bundle
      .client(registerDomesticPlace)
      .applyAction(placeParams, { $validateOnly: true })) as {
      result?: string;
      validation?: { result?: string };
    };
    expect(dryPlace.result ?? dryPlace.validation?.result).toBe("VALID");
    await bundle.client(registerDomesticPlace).applyAction(placeParams);

    const imprintParams = {
      imprintId: "imp:test-window",
      placeId: "place:test-house",
      title: "朝の窓辺",
      memorySummary: "静かな朝光",
      dominantEmotionKey: "calm",
      emotionalChargePermille: 780,
      valencePolarity: "grounding",
      sensoryAnchorCue: "朝の斜光",
      retentionStrength: 0.85,
      revisitCount: 2,
      lastRevisitedDay: 110,
      decayFactorLambda: 0.0012,
      epistemicNote: "テスト",
      deviceOnlyFlag: true,
      recordedAt: new Date().toISOString(),
    };
    await bundle.client(recordPlaceMemoryImprint).applyAction(imprintParams);
    await bundle.client(revisitPlaceMemoryImprint).applyAction({
      objectToModifyParameter: "imp:test-window",
      lastRevisitedDay: 111,
    });

    const places = await bundle.client(DomesticPlace).fetchPage({ $pageSize: 20 });
    const imprints = await bundle.client(PlaceMemoryImprint).fetchPage({ $pageSize: 50 });
    expect(places.data.some((p) => p.placeId === "place:test-house")).toBe(true);
    const updatedImp = imprints.data.find((i) => i.imprintId === "imp:test-window");
    expect(updatedImp?.revisitCount).toBe(3);

    // G3 diagnostic rejection
    const diagRes = (await bundle.client(proposeAttunementContext).applyAction(
      {
        contextId: "ctx:bad-diag",
        title: "うつ病ですと診断します",
        assessmentId: "assess:day-110-synth",
        snapshotId: "snap:day-110-synth",
        placeId: "place:test-house",
        targetDimensionId: "dim:emotional",
        allowedUseCategory: "recovery-support",
        guidanceMode: "gentle",
        contextSummary: "summary",
        suggestedPractice: "rest",
        sensoryLoadBound: 0.25,
        stopRulesCsv: "immediate-user-stop",
        epistemicDisclaimer: "test",
        regulationPreviewJson: "{}",
        status: "proposed",
        deviceOnlyFlag: true,
        updatedAt: new Date().toISOString(),
      },
      { $validateOnly: true },
    )) as {
      result?: string;
      submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
      validation?: { result?: string; submissionCriteria?: Array<{ configuredFailureMessage?: string }> };
    };
    expect(diagRes.result ?? diagRes.validation?.result).toBe("INVALID");
    expect(
      (diagRes.submissionCriteria ?? diagRes.validation?.submissionCriteria)?.[0]?.configuredFailureMessage,
    ).toContain("DIAGNOSIS_BOUNDARY_BLOCKED");

    // G10 overclaim rejection
    const overclaimRes = (await bundle.client(proposeAttunementContext).applyAction(
      {
        contextId: "ctx:bad-epistemic",
        title: "霊魂の実在を証明するコンテキスト",
        assessmentId: "assess:day-110-synth",
        snapshotId: "snap:day-110-synth",
        placeId: "place:test-house",
        targetDimensionId: "dim:spiritual",
        allowedUseCategory: "environmental-attunement",
        guidanceMode: "gentle",
        contextSummary: "summary",
        suggestedPractice: "rest",
        sensoryLoadBound: 0.25,
        stopRulesCsv: "immediate-user-stop",
        epistemicDisclaimer: "test",
        regulationPreviewJson: "{}",
        status: "proposed",
        deviceOnlyFlag: true,
        updatedAt: new Date().toISOString(),
      },
      { $validateOnly: true },
    )) as {
      result?: string;
      submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
      validation?: { result?: string; submissionCriteria?: Array<{ configuredFailureMessage?: string }> };
    };
    expect(overclaimRes.result ?? overclaimRes.validation?.result).toBe("INVALID");
    expect(
      (overclaimRes.submissionCriteria ?? overclaimRes.validation?.submissionCriteria)?.[0]
        ?.configuredFailureMessage,
    ).toContain("EPISTEMIC_OVERCLAIM_BLOCKED");

    // G2 loopback egress fail-closed guard
    await expect(
      bundle.runWithBoundRoute("yataverse-loopback", async () => {
        await bundle.client(DomesticPlace).fetchPage({ $pageSize: 5 });
      }),
    ).rejects.toThrow(/DEVICE_ONLY_SYNC_FORBIDDEN/);

    await expect(
      bundle.runWithBoundRoute("yataverse-loopback", async () => {
        await bundle.client(SpiritManifoldSnapshot).fetchPage({ $pageSize: 5 });
      }),
    ).rejects.toThrow(/DEVICE_ONLY_SYNC_FORBIDDEN/);

    // Wipe device-only data
    await bundle.client(clearDeviceOnlyPersonalData).applyAction({
      objectToModifyParameter: "audit:seed-init-001",
      summary: "wipe personal data test",
    });
    const afterPlaces = await bundle.client(DomesticPlace).fetchPage({ $pageSize: 20 });
    const afterCtx = await bundle.client(WellbecomingAttunementContext).fetchPage({ $pageSize: 20 });
    expect(afterPlaces.data.length).toBe(0);
    expect(afterCtx.data.length).toBe(0);
  });

  it("aligns descriptor/manifest loopback declarations with fail-closed TS guards", () => {
    const descriptor = JSON.parse(
      readFileSync(join(REPO_ROOT, "app-descriptor.json"), "utf8"),
    ) as { operations?: string[] };
    const manifest = JSON.parse(
      readFileSync(join(REPO_ROOT, "docs", "awai-os-integration-manifest.json"), "utf8"),
    ) as { twoLayerArchitecture?: { loopbackPolicy?: string } };

    const expectedPolicy = "yataverse.osdk.loopback.metadata-and-non-personal-audit-only";
    expect(descriptor.operations).toEqual([expectedPolicy]);
    expect(manifest.twoLayerArchitecture?.loopbackPolicy).toBe(expectedPolicy);

    const exportValidate = isDeviceOnlyOsdkRequest(
      "/api/v2/ontologies/ri.test/actions/validate-wellbecoming-export/apply",
      { parameters: { assessmentId: "assess:day-110-synth" } },
    );
    expect(exportValidate.blocked).toBe(true);
    expect(exportValidate.reason).toContain("DEVICE_ONLY_SYNC_FORBIDDEN");

    const wipePersonal = isDeviceOnlyOsdkRequest(
      "/api/v2/ontologies/ri.test/actions/clear-device-only-personal-data/apply",
      { parameters: { objectToModifyParameter: "audit:seed-init-001" } },
    );
    expect(wipePersonal.blocked).toBe(true);
    expect(wipePersonal.reason).toContain("DEVICE_ONLY_SYNC_FORBIDDEN");

    const missingFlagAudit = isDeviceOnlyOsdkRequest(
      "/api/v2/ontologies/ri.test/actions/record-spirit-audit/apply",
      { parameters: { actionApiName: "upsert-research-stage" } },
    );
    expect(missingFlagAudit.blocked).toBe(true);
    expect(missingFlagAudit.reason).toContain("DEVICE_ONLY_SYNC_FORBIDDEN");

    const trueFlagAudit = isDeviceOnlyOsdkRequest(
      "/api/v2/ontologies/ri.test/actions/record-spirit-audit/apply",
      { parameters: { deviceOnlyFlag: true, actionApiName: "upsert-research-stage" } },
    );
    expect(trueFlagAudit.blocked).toBe(true);
    expect(trueFlagAudit.reason).toContain("DEVICE_ONLY_SYNC_FORBIDDEN");

    const personalActionAudit = isDeviceOnlyOsdkRequest(
      "/api/v2/ontologies/ri.test/actions/record-spirit-audit/apply",
      { parameters: { deviceOnlyFlag: false, actionApiName: "record-personal-observation" } },
    );
    expect(personalActionAudit.blocked).toBe(true);
    expect(personalActionAudit.reason).toContain("DEVICE_ONLY_SYNC_FORBIDDEN");

    const unfilteredAuditRead = isDeviceOnlyOsdkRequest(
      "/api/v2/ontologies/ri.test/objects/SpiritAuditRecord",
    );
    expect(unfilteredAuditRead.blocked).toBe(true);
    expect(unfilteredAuditRead.reason).toContain("DEVICE_ONLY_SYNC_FORBIDDEN");

    expect(
      isDeviceOnlyOsdkRequest("/api/v2/ontologies/ri.test/objects/SpiritResearchStage").blocked,
    ).toBe(false);
    expect(
      isDeviceOnlyOsdkRequest(
        "/api/v2/ontologies/ri.test/actions/record-spirit-audit/apply",
        { parameters: { deviceOnlyFlag: false, actionApiName: "upsert-research-stage" } },
      ).blocked,
    ).toBe(false);
    expect(
      isDeviceOnlyOsdkRequest("/api/v2/ontologies/ri.test/objectSets/loadObjects", {
        objectSet: {
          type: "base",
          objectType: "SpiritAuditRecord",
          where: { type: "eq", field: "deviceOnlyFlag", value: false },
        },
      }).blocked,
    ).toBe(false);
  });

  it("seals Well-becoming assessments with real AES-256-GCM AEAD envelopes, verifies CIDv1 raw+sha2-256, rejects synthetic/tampered CIDs, and blocks loopback egress", async () => {
    expect(computeCidV1RawSha256(new Uint8Array(0))).toBe(
      "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
    );

    const bundle = createSpiritOsdkClient({ preferTauriBridge: false });

    const unsealedRes = (await bundle.client(validateWellbecomingExport).applyAction(
      {
        objectToModifyParameter: "assess:day-110-synth",
        attestationCid: "unsealed-seed-run-recompute-for-aead-cid",
        encryptedPayloadCid: "unsealed-seed-run-recompute-for-aead-cid",
      },
      { $validateOnly: true },
    )) as {
      result?: string;
      submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
      validation?: { result?: string; submissionCriteria?: Array<{ configuredFailureMessage?: string }> };
    };
    expect(unsealedRes.result ?? unsealedRes.validation?.result).toBe("INVALID");
    expect(
      (unsealedRes.submissionCriteria ?? unsealedRes.validation?.submissionCriteria)?.[0]
        ?.configuredFailureMessage,
    ).toContain("G2_SEALED_ENVELOPE_REQUIRED");

    await bundle.client(recordPersonalObservation).applyAction({
      observationId: "obs:cycle-checkin-001",
      dimensionId: "dim:environmental",
      placeId: "place:home-living-study",
      dayIndex: 111,
      valuePermille: 720,
      calmPermille: 720,
      arousalPermille: 360,
      valencePermille: 720,
      coherencePermille: 740,
      agencyPermille: 700,
      connectednessPermille: 710,
      sourceKind: "self-report-checkin",
      note: "窓辺の光と静けさで整えやすい感覚",
      deviceOnlyFlag: true,
      recordedAt: new Date().toISOString(),
    });

    const assessmentId = "assess:day-111-aead";
    await bundle.client(computeWellbecomingAssessment).applyAction({
      assessmentId,
      windowEndDay: 111,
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
    });

    const assessments = await bundle.client(WellbecomingWindowAssessment).fetchPage({ $pageSize: 10 });
    const sealedRow = assessments.data.find((a) => a.assessmentId === assessmentId);
    expect(sealedRow).toBeDefined();
    expect(isCidV1RawSha256(sealedRow?.encryptedPayloadCid)).toBe(true);
    expect(isCidV1RawSha256(sealedRow?.attestationCid)).toBe(true);

    const artifact = bundle.engine.getSealedEnvelope(assessmentId);
    expect(artifact).toBeDefined();
    expect(computeCidV1RawSha256(artifact!.envelopeBytes)).toBe(sealedRow!.encryptedPayloadCid);
    expect(computeCidV1RawSha256(artifact!.attestationBytes)).toBe(sealedRow!.attestationCid);

    const envelopeJson = JSON.stringify(artifact!.envelope);
    expect(envelopeJson).not.toContain("worstDimensionKey");
    expect(envelopeJson).not.toContain("deltaMilli");

    const decrypted = await bundle.engine.decryptSealedEnvelope(assessmentId);
    expect(decrypted.assessmentId).toBe(assessmentId);
    expect(decrypted.windowEndDay).toBe(111);
    expect(decrypted.usableDimensionsCount).toBe(5);

    const flippedChar = artifact!.envelope.ciphertextB64[0] === "A" ? "B" : "A";
    const tamperedEnvelope = {
      ...artifact!.envelope,
      ciphertextB64: `${flippedChar}${artifact!.envelope.ciphertextB64.slice(1)}`,
    };
    const wrongKey = await generateDeviceAeadKey();
    await expect(
      openWellbecomingEnvelope(wrongKey, tamperedEnvelope, artifact!.aad),
    ).rejects.toThrow();

    const validRes = (await bundle.client(validateWellbecomingExport).applyAction(
      {
        objectToModifyParameter: assessmentId,
        attestationCid: sealedRow!.attestationCid!,
        encryptedPayloadCid: sealedRow!.encryptedPayloadCid!,
      },
      { $validateOnly: true },
    )) as { result?: string; validation?: { result?: string } };
    expect(validRes.result ?? validRes.validation?.result).toBe("VALID");

    const mismatchRes = (await bundle.client(validateWellbecomingExport).applyAction(
      {
        objectToModifyParameter: assessmentId,
        attestationCid: sealedRow!.attestationCid!,
        encryptedPayloadCid: "bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku",
      },
      { $validateOnly: true },
    )) as {
      result?: string;
      submissionCriteria?: Array<{ configuredFailureMessage?: string }>;
      validation?: { result?: string; submissionCriteria?: Array<{ configuredFailureMessage?: string }> };
    };
    expect(mismatchRes.result ?? mismatchRes.validation?.result).toBe("INVALID");
    expect(
      (mismatchRes.submissionCriteria ?? mismatchRes.validation?.submissionCriteria)?.[0]
        ?.configuredFailureMessage,
    ).toContain("G2_ENVELOPE_CID_MISMATCH");

    await expect(
      bundle.runWithBoundRoute("yataverse-loopback", async () => {
        await bundle.client(validateWellbecomingExport).applyAction({
          objectToModifyParameter: assessmentId,
          attestationCid: sealedRow!.attestationCid!,
          encryptedPayloadCid: sealedRow!.encryptedPayloadCid!,
        });
      }),
    ).rejects.toThrow(/DEVICE_ONLY_SYNC_FORBIDDEN/);

    await expect(
      bundle.runWithBoundRoute("yataverse-loopback", async () => {
        await bundle.client(computeWellbecomingAssessment).applyAction({
          assessmentId: "assess:loopback-block",
          windowEndDay: 111,
        });
      }),
    ).rejects.toThrow(/DEVICE_ONLY_SYNC_FORBIDDEN/);

    await bundle.client(clearDeviceOnlyPersonalData).applyAction({
      objectToModifyParameter: "audit:seed-init-001",
      summary: "cryptographic erasure of device-only envelopes",
    });
    expect(bundle.engine.getSealedEnvelope(assessmentId)).toBeUndefined();
  });

  it("passes static hygiene checks (zero .mjs, package-lock, jp-go-dds, localStorage, spirit-in-physics.com, gftd/mithril)", () => {
    const files = walkFiles(REPO_ROOT);
    for (const f of files) {
      expect(f.endsWith(".mjs")).toBe(false);
      expect(f.endsWith("package-lock.json")).toBe(false);

      const rel = f.slice(REPO_ROOT.length + 1);
      if (
        rel.startsWith("src/") ||
        rel.startsWith("ontology/") ||
        rel.startsWith("src-tauri/src/")
      ) {
        if (rel.startsWith("src/test/")) continue;
        const content = readFileSync(f, "utf8").toLowerCase();
        expect(content).not.toContain("jp-go-dds");
        expect(content).not.toContain("dds.css");
        expect(content).not.toContain("dads-");
        expect(content).not.toContain("localstorage");
        expect(content).not.toContain("spirit-in-physics.com");
        expect(content).not.toContain("gftd");
        expect(content).not.toContain("mithril");
      }
    }
  });
});
