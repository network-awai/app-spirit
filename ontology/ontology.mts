import {
  defineCreateObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
} from "@osdk/maker";
import { HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM } from "./axioms.mts";

const string = { type: "string" } as const;
const integer = { type: "integer" } as const;
const double = { type: "double" } as const;
const boolean = { type: "boolean" } as const;
const timestamp = { type: "timestamp" } as const;

export const spiritResearchStage = defineObject({
  apiName: "SpiritResearchStage",
  displayName: "Spirit Research Stage",
  pluralDisplayName: "Spirit Research Stages",
  primaryKeyPropertyApiName: "stageId",
  titlePropertyApiName: "title",
  description:
    "Research program stage (Stage 0-4, RIPO bridge, Home Memory & Spirit Persistence) separating definitions, hypotheses, and verified evidence.",
  properties: {
    stageId: string,
    stageCode: string,
    title: string,
    linearRef: string,
    epistemicCategory: string,
    summary: string,
    status: string,
    updatedAt: timestamp,
  },
});

export const spiritResearchHypothesis = defineObject({
  apiName: "SpiritResearchHypothesis",
  displayName: "Spirit Research Hypothesis",
  pluralDisplayName: "Spirit Research Hypotheses",
  primaryKeyPropertyApiName: "hypothesisId",
  titlePropertyApiName: "title",
  description:
    "Structured research hypothesis with primary citations, explicit measurement proxy, epistemic status, and falsification condition.",
  properties: {
    hypothesisId: string,
    stageId: string,
    title: string,
    claimText: string,
    primarySources: string,
    epistemicStatus: string,
    measurementProxy: string,
    falsificationCondition: string,
    updatedAt: timestamp,
  },
});

export const wellbecomingDimension = defineObject({
  apiName: "WellbecomingDimension",
  displayName: "Well-becoming Dimension",
  pluralDisplayName: "Well-becoming Dimensions",
  primaryKeyPropertyApiName: "dimensionId",
  titlePropertyApiName: "displayName",
  description:
    "Owner-confirmed SAMHSA/Swarbrick 8 wellness dimensions (JUN-1346) mapped cleanly to ADR 2611071400 personal axes with PMID 39497530 non-summation caution.",
  properties: {
    dimensionId: string,
    dimensionKey: string,
    displayName: string,
    displayNameJa: string,
    taxonomySource: string,
    adrAxisMapping: string,
    proxyAvailability: string,
    nonSummationCaution: string,
    description: string,
    updatedAt: timestamp,
  },
});

export const personalObservation = defineObject({
  apiName: "PersonalObservation",
  displayName: "Personal Observation",
  pluralDisplayName: "Personal Observations",
  primaryKeyPropertyApiName: "observationId",
  titlePropertyApiName: "dimensionId",
  description:
    "Device-only self-referenced well-becoming observation in permille (0..1000) and optional 6-axis regulation state. Never leaves the person's device (G2/G8).",
  properties: {
    observationId: string,
    dimensionId: string,
    placeId: string,
    dayIndex: integer,
    valuePermille: integer,
    calmPermille: integer,
    arousalPermille: integer,
    valencePermille: integer,
    coherencePermille: integer,
    agencyPermille: integer,
    connectednessPermille: integer,
    sourceKind: string,
    note: string,
    deviceOnlyFlag: boolean,
    recordedAt: timestamp,
  },
});

export const wellbecomingWindowAssessment = defineObject({
  apiName: "WellbecomingWindowAssessment",
  displayName: "Well-becoming Window Assessment",
  pluralDisplayName: "Well-becoming Window Assessments",
  primaryKeyPropertyApiName: "assessmentId",
  titlePropertyApiName: "confirmedDirection",
  description:
    "Exact ADR 2611071400 self-referenced window assessment (14d vs 90d median/MAD milli-z, worst-side direction, asymmetric hysteresis, strict 5-field export contract).",
  properties: {
    assessmentId: string,
    windowEndDay: integer,
    rawDirection: string,
    confirmedDirection: string,
    pendingDirection: string,
    pendingCount: integer,
    localIndexMilli: integer,
    usableDimensionsCount: integer,
    worstDimensionKey: string,
    dimensionResultsJson: string,
    exportPseudonymDid: string,
    attestationCid: string,
    encryptedPayloadCid: string,
    deviceOnlyFlag: boolean,
    assessedAt: timestamp,
  },
});

export const spiritNode = defineObject({
  apiName: "SpiritNode",
  displayName: "Spirit Node",
  pluralDisplayName: "Spirit Nodes",
  primaryKeyPropertyApiName: "nodeId",
  titlePropertyApiName: "label",
  description:
    "Node in the Emotion-Kernel Tensegrity 3D manifold (emotion anchor, word-association stimulus, or domestic memory anchor) with 10D emotion weights and surprisal energy.",
  properties: {
    nodeId: string,
    label: string,
    nodeKind: string,
    placeId: string,
    emotionVectorJson: string,
    reactionTimeMs: integer,
    surprisalEnergy: double,
    posX: double,
    posY: double,
    posZ: double,
    eigenE2: double,
    eigenE3: double,
    eigenE4: double,
    fixedAnchor: boolean,
    deviceOnlyFlag: boolean,
    updatedAt: timestamp,
  },
});

export const spiritManifoldSnapshot = defineObject({
  apiName: "SpiritManifoldSnapshot",
  displayName: "Spirit Manifold Snapshot",
  pluralDisplayName: "Spirit Manifold Snapshots",
  primaryKeyPropertyApiName: "snapshotId",
  titlePropertyApiName: "title",
  description:
    "Computed Spirit-in-Physics snapshot: RBF kernel sigmaEff, normalized Graph Laplacian eigenvalues, spectral gap, participation ratio, unilateral tensegrity stress, and delta-vs-self.",
  properties: {
    snapshotId: string,
    title: string,
    windowEndDay: integer,
    nodeCount: integer,
    edgeCount: integer,
    sigmaUi: double,
    sigmaEff: double,
    spectralGap: double,
    participationRatio: double,
    tensegrityStress: double,
    selfDeltaDistance: double,
    coherenceIndex: double,
    edgesJson: string,
    eigenvaluesJson: string,
    modelStatus: string,
    deviceOnlyFlag: boolean,
    computedAt: timestamp,
  },
});

export const wellbecomingAttunementContext = defineObject({
  apiName: "WellbecomingAttunementContext",
  displayName: "Well-becoming Attunement Context",
  pluralDisplayName: "Well-becoming Attunement Contexts",
  primaryKeyPropertyApiName: "contextId",
  titlePropertyApiName: "title",
  description:
    "Non-diagnostic OSDK context integrating Spirit manifold state, self-referenced well-becoming trajectory, and domestic memory cues to gently attune the user within ADR 2610271940 bounds.",
  properties: {
    contextId: string,
    title: string,
    assessmentId: string,
    snapshotId: string,
    placeId: string,
    targetDimensionId: string,
    allowedUseCategory: string,
    guidanceMode: string,
    contextSummary: string,
    suggestedPractice: string,
    sensoryLoadBound: double,
    stopRulesCsv: string,
    epistemicDisclaimer: string,
    regulationPreviewJson: string,
    status: string,
    deviceOnlyFlag: boolean,
    updatedAt: timestamp,
  },
});

export const domesticPlace = defineObject({
  apiName: "DomesticPlace",
  displayName: "Domestic Place",
  pluralDisplayName: "Domestic Places",
  primaryKeyPropertyApiName: "placeId",
  titlePropertyApiName: "name",
  description: `${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa} — ${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.physicalInformationalModel}`,
  properties: {
    placeId: string,
    name: string,
    placeKind: string,
    occupancyYears: double,
    memoryDensityIndex: double,
    spiritPersistenceScore: double,
    persistenceHalfLifeDays: integer,
    physicalSubstrateNotes: string,
    wellbecomingImpact: string,
    ontologicalAxiomRef: string,
    deviceOnlyFlag: boolean,
    updatedAt: timestamp,
  },
});

export const placeMemoryImprint = defineObject({
  apiName: "PlaceMemoryImprint",
  displayName: "Place Memory Imprint",
  pluralDisplayName: "Place Memory Imprints",
  primaryKeyPropertyApiName: "imprintId",
  titlePropertyApiName: "title",
  description: `${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa} — ${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.epistemicGuard}`,
  properties: {
    imprintId: string,
    placeId: string,
    title: string,
    memorySummary: string,
    dominantEmotionKey: string,
    emotionalChargePermille: integer,
    valencePolarity: string,
    sensoryAnchorCue: string,
    retentionStrength: double,
    revisitCount: integer,
    lastRevisitedDay: integer,
    decayFactorLambda: double,
    epistemicNote: string,
    deviceOnlyFlag: boolean,
    recordedAt: timestamp,
  },
});

export const placeResonanceLinkRecord = defineObject({
  apiName: "PlaceResonanceLinkRecord",
  displayName: "Place Resonance Link Record",
  pluralDisplayName: "Place Resonance Link Records",
  primaryKeyPropertyApiName: "resonanceId",
  titlePropertyApiName: "summary",
  description:
    "Explicit relational bridge linking a DomesticPlace and PlaceMemoryImprint to a SpiritManifoldSnapshot and WellbecomingDimension.",
  properties: {
    resonanceId: string,
    placeId: string,
    imprintId: string,
    snapshotId: string,
    dimensionId: string,
    couplingStrength: double,
    attunementDirection: string,
    summary: string,
    deviceOnlyFlag: boolean,
    updatedAt: timestamp,
  },
});

export const spiritAuditRecord = defineObject({
  apiName: "SpiritAuditRecord",
  displayName: "Spirit Audit Record",
  pluralDisplayName: "Spirit Audit Records",
  primaryKeyPropertyApiName: "auditId",
  titlePropertyApiName: "summary",
  description:
    "Tamper-evident local audit trail recording OSDK actions, epistemic/privacy gate verdicts, route, and non-PII summary IDs.",
  properties: {
    auditId: string,
    actionApiName: string,
    targetObjectId: string,
    actorKind: string,
    actorId: string,
    operationId: string,
    route: string,
    verdict: string,
    deviceOnlyFlag: boolean,
    receiptDigestSha256: string,
    summary: string,
    recordedAt: timestamp,
  },
});

function link(
  apiName: string,
  one: ReturnType<typeof defineObject>,
  list: string,
  many: ReturnType<typeof defineObject>,
  single: string,
  foreignKey: string,
) {
  return defineLink({
    apiName,
    one: { object: one, metadata: { apiName: list } },
    toMany: { object: many, metadata: { apiName: single } },
    manyForeignKeyProperty: foreignKey,
  });
}

export const stageHypotheses = link(
  "spirit-stage-hypotheses",
  spiritResearchStage,
  "hypotheses",
  spiritResearchHypothesis,
  "stage",
  "stageId",
);
export const dimensionObservations = link(
  "dimension-observations",
  wellbecomingDimension,
  "observations",
  personalObservation,
  "dimension",
  "dimensionId",
);
export const dimensionResonances = link(
  "dimension-resonances",
  wellbecomingDimension,
  "resonances",
  placeResonanceLinkRecord,
  "dimension",
  "dimensionId",
);
export const dimensionAttunementContexts = link(
  "dimension-attunement-contexts",
  wellbecomingDimension,
  "attunementContexts",
  wellbecomingAttunementContext,
  "targetDimension",
  "targetDimensionId",
);
export const placeObservations = link(
  "place-observations",
  domesticPlace,
  "observations",
  personalObservation,
  "place",
  "placeId",
);
export const placeMemoryImprints = link(
  "place-memory-imprints",
  domesticPlace,
  "memoryImprints",
  placeMemoryImprint,
  "place",
  "placeId",
);
export const placeSpiritNodes = link(
  "place-spirit-nodes",
  domesticPlace,
  "spiritNodes",
  spiritNode,
  "place",
  "placeId",
);
export const placeResonances = link(
  "place-resonances",
  domesticPlace,
  "resonances",
  placeResonanceLinkRecord,
  "place",
  "placeId",
);
export const placeAttunementContexts = link(
  "place-attunement-contexts",
  domesticPlace,
  "attunementContexts",
  wellbecomingAttunementContext,
  "place",
  "placeId",
);
export const imprintResonances = link(
  "imprint-resonances",
  placeMemoryImprint,
  "resonances",
  placeResonanceLinkRecord,
  "imprint",
  "imprintId",
);
export const snapshotResonances = link(
  "snapshot-resonances",
  spiritManifoldSnapshot,
  "resonances",
  placeResonanceLinkRecord,
  "snapshot",
  "snapshotId",
);
export const snapshotAttunementContexts = link(
  "snapshot-attunement-contexts",
  spiritManifoldSnapshot,
  "attunementContexts",
  wellbecomingAttunementContext,
  "snapshot",
  "snapshotId",
);
export const assessmentAttunementContexts = link(
  "assessment-attunement-contexts",
  wellbecomingWindowAssessment,
  "attunementContexts",
  wellbecomingAttunementContext,
  "assessment",
  "assessmentId",
);
export const contextAuditRecords = link(
  "context-audit-records",
  wellbecomingAttunementContext,
  "auditRecords",
  spiritAuditRecord,
  "targetContext",
  "targetObjectId",
);

export const upsertResearchStageAction = defineCreateObjectAction({
  objectType: spiritResearchStage,
  apiName: "upsert-research-stage",
  displayName: "Upsert Research Stage",
  description: "Record or update a Spirit in Physics / RIPO research stage definition.",
  primaryKeyOption: "userInput",
});

export const upsertResearchHypothesisAction = defineCreateObjectAction({
  objectType: spiritResearchHypothesis,
  apiName: "upsert-research-hypothesis",
  displayName: "Upsert Research Hypothesis",
  description: "Record a structured hypothesis with primary citations and explicit falsification condition.",
  primaryKeyOption: "userInput",
});

export const recordPersonalObservationAction = defineCreateObjectAction({
  objectType: personalObservation,
  apiName: "record-personal-observation",
  displayName: "Record Personal Observation",
  description: "Record a device-only permille observation (0..1000) across one well-becoming dimension.",
  primaryKeyOption: "userInput",
});

export const computeWellbecomingAssessmentAction = defineCreateObjectAction({
  objectType: wellbecomingWindowAssessment,
  apiName: "compute-wellbecoming-assessment",
  displayName: "Compute Well-becoming Assessment",
  description: "Run the exact ADR 2611071400 self-referenced milli-z assessment on device-only observations.",
  primaryKeyOption: "userInput",
});

export const upsertSpiritNodeAction = defineCreateObjectAction({
  objectType: spiritNode,
  apiName: "upsert-spirit-node",
  displayName: "Upsert Spirit Node",
  description: "Add or update an anchor, word, or memory node in the personal Emotion-Kernel manifold.",
  primaryKeyOption: "userInput",
});

export const computeSpiritManifoldSnapshotAction = defineCreateObjectAction({
  objectType: spiritManifoldSnapshot,
  apiName: "compute-spirit-manifold-snapshot",
  displayName: "Compute Spirit Manifold Snapshot",
  description: "Compute RBF affinity, Graph Laplacian spectral embedding, tensegrity positions, and self-delta.",
  primaryKeyOption: "userInput",
});

export const proposeAttunementContextAction = defineCreateObjectAction({
  objectType: wellbecomingAttunementContext,
  apiName: "propose-attunement-context",
  displayName: "Propose Attunement Context",
  description: "Create a non-diagnostic OSDK attunement context connecting Spirit state, well-becoming delta, and place.",
  primaryKeyOption: "userInput",
});

export const updateAttunementContextStatusAction = defineModifyObjectAction({
  objectType: wellbecomingAttunementContext,
  apiName: "update-attunement-context-status",
  displayName: "Update Attunement Context Status",
  description: "Activate, pause, complete, or immediately stop an attunement context.",
});

export const registerDomesticPlaceAction = defineCreateObjectAction({
  objectType: domesticPlace,
  apiName: "register-domestic-place",
  displayName: "Register Domestic Place",
  description: `${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa} — Register a home or lived-in space with persistence parameters.`,
  primaryKeyOption: "userInput",
});

export const recordPlaceMemoryImprintAction = defineCreateObjectAction({
  objectType: placeMemoryImprint,
  apiName: "record-place-memory-imprint",
  displayName: "Record Place Memory Imprint",
  description: `${HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.ownerStatementJa} — Anchor a sensory/emotional memory imprint to a DomesticPlace.`,
  primaryKeyOption: "userInput",
});

export const revisitPlaceMemoryImprintAction = defineModifyObjectAction({
  objectType: placeMemoryImprint,
  apiName: "revisit-place-memory-imprint",
  displayName: "Revisit Place Memory Imprint",
  description: "Update revisit count, retention strength, or gentle sensory reframing on an existing imprint.",
});

export const linkPlaceSpiritResonanceAction = defineCreateObjectAction({
  objectType: placeResonanceLinkRecord,
  apiName: "link-place-spirit-resonance",
  displayName: "Link Place Spirit Resonance",
  description: "Bind a DomesticPlace and PlaceMemoryImprint to a SpiritManifoldSnapshot and WellbecomingDimension.",
  primaryKeyOption: "userInput",
});

export const validateWellbecomingExportAction = defineModifyObjectAction({
  objectType: wellbecomingWindowAssessment,
  apiName: "validate-wellbecoming-export",
  displayName: "Validate Well-becoming Export",
  description: "Verify the strict 5-field G8 non-comparative encrypted-CID export contract.",
});

export const clearDeviceOnlyPersonalDataAction = defineModifyObjectAction({
  objectType: spiritAuditRecord,
  apiName: spiritAuditRecord.apiName === "SpiritAuditRecord" ? "clear-device-only-personal-data" : "clear-device-only-personal-data",
  displayName: "Clear Device-Only Personal Data",
  description: "Immediately wipe all deviceOnlyFlag=true personal observations, Spirit nodes, places, imprints, and contexts.",
});

export const recordSpiritAuditAction = defineCreateObjectAction({
  objectType: spiritAuditRecord,
  apiName: "record-spirit-audit",
  displayName: "Record Spirit Audit",
  description: "Append a non-PII audit entry documenting action execution and epistemic/privacy gate verdicts.",
  primaryKeyOption: "userInput",
});
