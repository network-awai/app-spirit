/**
 * Canonical `.mts` record of Awai Spirit theoretical axioms, research program taxonomy,
 * and the Home/Place Memory & Spirit Persistence principle.
 *
 * Epistemic guard (G3/G10):
 * - Separates Owner Design Axioms from Empirical Hypotheses (H1-H3) and Verified Code.
 * - Model equations and decay constants are PROVISIONAL ASSUMPTIONS, not empirical findings.
 * - Never claims clinical diagnosis, supernatural proof, independent lifeforms, or cohort ranking (G8).
 */

export interface HomePilotProtocolSpec {
  readonly designClassification: "exploratory-pilot";
  readonly minTotalSessions: number;
  readonly minSessionsPerCondition: number;
  readonly randomizationAndCarryoverControl: string;
  readonly primaryControlCondition: string;
  readonly secondaryNoveltyControl: string;
  readonly primaryOutcomeItem: string;
  readonly primaryOutcomeName: string;
  readonly primaryOutcomeScale: string;
  readonly blockAggregationRule: string;
  readonly intervalMethodAndLevel: string;
  readonly measurementTiming: string;
  readonly positiveContrastDirection: string;
  readonly contrastThreshold: number;
  readonly thresholdBasis: string;
  readonly intervalDecisionRule: {
    readonly support: string;
    readonly refuteThreshold: string;
    readonly inconclusive: string;
    readonly repeatedMeasuresNote: string;
  };
  readonly missingnessRule: string;
  readonly safetyStopSeparation: string;
  readonly safetyStopEstimandNote: string;
  readonly lexicalShuffleControlScope: string;
  readonly decayEstimationRestriction: string;
}

export interface H2DecayProtocolSpec {
  readonly observableSlopeMetric: string;
  readonly latentParameterContrast: string;
  readonly minDeltaLambdaPerDay: number;
  readonly intervalMethodAndLevel: string;
  readonly decisionRule: {
    readonly support: string;
    readonly refuteThreshold: string;
    readonly inconclusive: string;
  };
}

export interface H3InterventionProtocolSpec {
  readonly efficacyMetric: string;
  readonly madFloorNonReuseNote: string;
  readonly decisionRule: {
    readonly support: string;
    readonly refuteThreshold: string;
    readonly inconclusive: string;
  };
}

export interface HomeMemorySpiritPersistenceAxiom {
  readonly axiomId: string;
  readonly recordedAt: string;
  readonly epistemicClassification: "owner-design-axiom-with-falsifiable-hypotheses";
  readonly ownerStatementJa: string;
  readonly ownerStatementEn: string;
  readonly physicalInformationalModel: string;
  readonly decayMechanism: string;
  readonly timeOriginAndClockAssumption: string;
  readonly wellbecomingDimensionCoupling: readonly string[];
  readonly epistemicGuard: string;
  readonly empiricalHypotheses: readonly {
    readonly id: string;
    readonly statement: string;
  }[];
  readonly falsificationCriteria: readonly string[];
  readonly pilotProtocolSpec: HomePilotProtocolSpec;
  readonly h2DecayProtocolSpec: H2DecayProtocolSpec;
  readonly h3InterventionProtocolSpec: H3InterventionProtocolSpec;
  readonly safetyStopPolicy: string;
  readonly defaultDecayProfile: {
    readonly parameterStatus: "provisional-model-assumption-uncalibrated";
    readonly livedHomeLambdaPerDay: number;
    readonly transientSpaceLambdaPerDay: number;
    readonly livedHomeExponentialTermHalfLifeDays: number;
    readonly transientSpaceExponentialTermHalfLifeDays: number;
    readonly provisionalHomeHalfLifeRangeDays: string;
    readonly provisionalTransientHalfLifeRangeDays: string;
    readonly revisitBoostWeight: number;
  };
}

export const HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM: HomeMemorySpiritPersistenceAxiom = {
  axiomId: "axiom:home-memory-spirit-persistence:v1",
  recordedAt: "2026-12-03",
  epistemicClassification: "owner-design-axiom-with-falsifiable-hypotheses",
  ownerStatementJa: "家には思い出がつく、spirit が残りやすい",
  ownerStatementEn:
    "Homes accumulate memories; spirit tends to linger and persist in lived-in domestic spaces.",
  physicalInformationalModel:
    "Design axiom & provisional model hypothesis: a lived-in domestic space is modeled as providing low-turnover physical substrates (geometry, lighting, acoustics, worn objects, and spatial routines) that serve as externalized memory anchors. In RIPO (Relational Informational Process Ontology) and Spirit in Physics, repeated co-occurrence between spatial landmarks and affective/physiological states is hypothesized to correspond to smaller exponential decay parameters (lambdaPerDay) and more persistent attractors in the Emotion-Kernel Tensegrity manifold.",
  decayMechanism:
    "Provisional latent retention model: R(t) = clamp01(retentionStrength * exp(-lambdaPerDay * max(0, t - t_revisit)) + revisitWeight * ln(1 + revisitCount)). IMPORTANT: when revisitCount = 0, revisitWeight * ln(1 + 0) = 0 (zero additive floor), so R(t) = clamp01(retentionStrength * exp(-lambdaPerDay * max(0, t - t_0))); a positive additive floor appears ONLY once revisitCount >= 1. Furthermore, 577 days (ln2/0.0012) and ~15.4 days (ln2/0.045) are strictly half-lives of the exponential decay term exp(-lambda * dt) alone, NOT the half-life or slope of R(t) itself once revisits >= 1 or clamp01 saturation occurs. Latent R(t) is uncalibrated and requires an explicit measurement link model to map to observable scores.",
  timeOriginAndClockAssumption:
    "At initial imprint registration (t = t_0), t_revisit = t_0 and revisitCount = 0, so dt = max(0, t - t_0) and revisitWeight * ln(1 + 0) = 0 (no additive floor until revisitCount >= 1). On subsequent revisits, v1 models each revisit as resetting the exponential decay clock (dt = max(0, t - t_revisit)) while incrementing revisitCount >= 1. Empirical decay-rate differences require multi-lag longitudinal measurements with controlled/recorded revisit counts and MUST NOT be estimated from the 6-session cue pilot.",
  wellbecomingDimensionCoupling: ["environmental", "emotional", "spiritual", "social"],
  epistemicGuard:
    "Non-diagnostic & anti-pseudoscience boundary (G3/G10): Separates the owner design axiom from empirical hypotheses (H1-H3). All parameter ranges (e.g. provisional 180-1825 days vs 7-30 days) are uncalibrated model assumptions. Makes no claim of supernatural entities, independent conscious agents, clinical diagnosis, or cohort comparison (G8).",
  empiricalHypotheses: [
    {
      id: "H1-home-cue-effect",
      statement:
        "In an exploratory N-of-1 pilot, paired-block within-person contrast D_b = deltaS_home,b - deltaS_control,b in [-2, 2] (with S in [0, 1] and deltaS in [-1, 1]) reaches >= 0.15 compared against a familiar non-domestic control space (falling below 0.15 refutes only the >= 0.15 threshold, not positive effects in general).",
    },
    {
      id: "H2-decay-rate-separation",
      statement:
        "Across prespecified multi-lag longitudinal follow-ups with controlled/logged revisit counts, lived-in domestic spaces show slower observed retention decay slope AND a positive latent decay-rate separation deltaLambda = lambda_control - lambda_home >= 0.005/day under an explicit observation link model.",
    },
    {
      id: "H3-attunement-intervention",
      statement:
        "Balanced environmental spatial-reframing attunement within sensory load <= 0.70 produces a prespecified positive self-referenced contrast on the target dimension (separate from ADR 2611071400 MAD denominator floor and separate from safety-stop rules).",
    },
  ],
  pilotProtocolSpec: {
    designClassification: "exploratory-pilot",
    minTotalSessions: 6,
    minSessionsPerCondition: 3,
    randomizationAndCarryoverControl:
      "Within-person randomized balanced pair blocks across >= 6 sessions (>= 3 per condition) with >= 20h washout to control order and carryover effects.",
    primaryControlCondition:
      "Familiar non-domestic space (馴染みのある非居住空間, e.g., frequented workspace/cafe) to isolate domestic memory persistence from generic familiarity.",
    secondaryNoveltyControl:
      "Unfamiliar neutral room treated strictly as a separate optional novelty contrast (never conflated with home-specific effect).",
    primaryOutcomeItem:
      "Single prespecified self-report permille item (PersonalObservation.coherencePermille: '今の空間における落ち着き・まとまり感 / spatial grounding & coherence', 0..1000 integer mapped linearly as S(t) = valuePermille / 1000 in [0, 1]; never summed across SAMHSA 8 dimensions).",
    primaryOutcomeName:
      "Paired-block contrast D_b = deltaS_home,b - deltaS_control,b, where deltaS = S(t_post) - S(t_pre)",
    primaryOutcomeScale:
      "Single measurement S in [0, 1]; within-session change deltaS in [-1, 1]; paired condition contrast D_b = deltaS_home - deltaS_control in [-2, 2]",
    blockAggregationRule:
      "Pair each randomized AB/BA block b (with >= 20h washout) into D_b = deltaS_home,b - deltaS_control,b and aggregate complete pairs via mean D_bar = (1/B_complete) * sum(D_b), reporting all individual D_b and median alongside D_bar.",
    intervalMethodAndLevel:
      "For the exploratory pilot (B = 3 randomized pairs, minimum attainable one-sided randomization p = 1/2^3 = 1/8 = 0.125; no high-precision inference claimed), report the exact sign-flip range and an exploratory two-sided 80% paired-t interval on D_b (df = B - 1). For any confirmatory follow-up (B >= 8 complete pairs), prespecify a two-sided 95% block-permutation / paired-t interval with lag-1 autocorrelation check.",
    measurementTiming: "Measured immediately pre-cue (t_pre) and post-180s cue (t_post).",
    positiveContrastDirection:
      "D_b = deltaS_home,b - deltaS_control,b (positive values favor Home cue over Familiar Non-Domestic Control)",
    contrastThreshold: 0.15,
    thresholdBasis:
      "This app uses 0.15 as its provisional exploratory deltaS contrast threshold on [-2, 2]. The threshold has no clinical interpretation.",
    intervalDecisionRule: {
      support:
        "Lower bound of prespecified paired-block interval >= 0.15 (with B_complete >= 3) -> provisional exploratory pilot support for the >= 0.15 threshold hypothesis.",
      refuteThreshold:
        "Upper bound of prespecified paired-block interval < 0.15 (with B_complete >= 3) -> contrary to the >= 0.15 threshold hypothesis ONLY (does NOT refute smaller positive effects in (0, 0.15)).",
      inconclusive:
        "Prespecified interval straddles 0.15 OR B_complete < 3 after missingness -> inconclusive / hold (requires further complete pairs).",
      repeatedMeasuresNote:
        "With B = 3 pairs, simple allocation-based one-sided randomization has minimum p = 1/8; treat results strictly as exploratory and check block-level autocorrelation in larger follow-ups.",
    },
    missingnessRule:
      "One-sided or partial missingness within any block drops that entire incomplete pair from primary D_bar (never cross-paired across blocks and never imputed as 0). If complete pairs fall below B_min = 3 (exploratory) or B_target (confirmatory), the verdict MUST be hold/inconclusive; report full session flow and per-condition attrition.",
    safetyStopSeparation:
      "Sensory overload or adverse symptoms trigger immediate safety termination independently of hypothesis evaluation.",
    safetyStopEstimandNote:
      "If safety-stop terminations differ across Home vs Control conditions, any complete-pair D_bar is strictly a completer-only conditional estimand (subject to selection/attrition bias, not an unconditional cue effect), and per-condition safety-stop rates must be reported first before interpreting cue differences.",
    lexicalShuffleControlScope:
      "Lexical/word-shuffle permutation serves strictly as an analytical control for Stage 3 Emotion-Kernel spectral structure.",
    decayEstimationRestriction:
      "Long-term decay parameters (lambdaPerDay) MUST NOT be estimated from the 6-session cue pilot; multi-lag longitudinal follow-ups with controlled revisits are required.",
  },
  h2DecayProtocolSpec: {
    observableSlopeMetric:
      "Observed multi-lag S_obs(dt) decay slope across prespecified lags {1, 7, 30, 90} days under controlled/logged revisit frequencies (distinct from latent lambdaPerDay).",
    latentParameterContrast:
      "deltaLambda = lambda_control - lambda_home under an explicit calibrated observation link model",
    minDeltaLambdaPerDay: 0.005,
    intervalMethodAndLevel: "95% longitudinal mixed/bootstrap interval on deltaLambda",
    decisionRule: {
      support:
        "Lower bound of 95% interval on deltaLambda >= 0.005/day -> empirical decay-rate separation supported.",
      refuteThreshold:
        "Upper bound of 95% interval on deltaLambda < 0.005/day (with adequate multi-lag precision) -> contrary to >= 0.005/day separation threshold (does not rule out smaller positive separation).",
      inconclusive:
        "Interval straddles 0.005/day OR insufficient estimation precision / lag coverage -> hold (non-separation explicitly includes estimation imprecision).",
    },
  },
  h3InterventionProtocolSpec: {
    efficacyMetric:
      "Paired intervention-vs-control contrast on prespecified target dimension S in [0, 1] with provisional threshold >= 0.15, or ADR 2611071400 confirmed 'improving' status at tau = 500 milli-z",
    madFloorNonReuseNote:
      "ADR 2611071400 floorPermille = 50 is strictly a numerical MAD-denominator stabilizer and MUST NOT be reused as a minimum intervention effect size",
    decisionRule: {
      support:
        "Lower bound of prespecified paired contrast interval >= 0.15 (or ADR 2611071400 tau = 500 confirmed improving across prespecified sessions) -> provisional efficacy support.",
      refuteThreshold:
        "Upper bound < 0.15 with adequate precision -> contrary to >= 0.15 intervention threshold hypothesis (evaluated strictly independently of safety stops).",
      inconclusive:
        "Interval straddles threshold or incomplete paired runs < target -> hold / inconclusive.",
    },
  },
  safetyStopPolicy:
    "Independent safety governance (never conflated with statistical falsification): headache, palpitation, strong-anxiety, derealization, nausea, sensoryLoadBound > 0.70, or immediate user stop terminates the session immediately, logs per-condition safety-stop rates, and halts/redesigns affected protocols.",
  falsificationCriteria: [
    "H1 (paired-block cue contrast vs familiar non-domestic control): Prespecified interval for D_bar (Home deltaS minus Control deltaS in [-2, 2]; paired complete blocks B_complete >= 3) has upper bound < 0.15 -> contrary to >= 0.15 threshold ONLY (smaller positive effects not excluded); straddling 0.15 or B_complete < 3 -> hold; lower bound >= 0.15 -> provisional pilot support.",
    "H2 (multi-lag decay separation): Across prespecified lags {1, 7, 30, 90}d controlling/recording revisit frequency (never estimated from the 6-session cue pilot), 95% interval for deltaLambda = lambda_control - lambda_home has lower bound >= 0.005/day -> support; upper bound < 0.005/day with adequate precision -> contrary to >= 0.005/day threshold; straddling or insufficient precision -> hold.",
    "H3 (spatial attunement efficacy, independent of ADR 2611071400 MAD stabilizer and safety governance): Upper bound of paired intervention-vs-control contrast on prespecified target dimension < 0.15 (with adequate precision) -> contrary to >= 0.15 threshold; straddling or underpowered -> hold; lower bound >= 0.15 -> provisional support (safety halts governed strictly by safetyStopPolicy).",
  ],
  defaultDecayProfile: {
    parameterStatus: "provisional-model-assumption-uncalibrated",
    livedHomeLambdaPerDay: 0.0012,
    transientSpaceLambdaPerDay: 0.045,
    livedHomeExponentialTermHalfLifeDays: 577,
    transientSpaceExponentialTermHalfLifeDays: 15,
    provisionalHomeHalfLifeRangeDays: "180-1825 days (provisional assumption for exponential term)",
    provisionalTransientHalfLifeRangeDays: "7-30 days (provisional assumption for exponential term)",
    revisitBoostWeight: 0.08,
  },
} as const;

export interface SpiritResearchProgramMetadata {
  readonly programId: string;
  readonly linearProgramRef: string;
  readonly adrRefs: readonly string[];
  readonly samhasSwarbrickEightDimensions: readonly {
    readonly key: string;
    readonly nameEn: string;
    readonly nameJa: string;
    readonly adrFiveAxisMapping: string;
    readonly proxyNote: string;
  }[];
  /** Strictly the 3 economic-layer uses permitted by ADR 2610271940. */
  readonly allowedEconomicUses: readonly [
    "recovery-support",
    "rest-and-deceleration",
    "contribution-annotation",
  ];
  /** Device-only attunement context extensions never exposed to the economic layer. */
  readonly localDeviceOnlyAttunementExtensions: readonly ["environmental-attunement"];
  readonly primaryThermodynamicCitations: readonly string[];
}

export const SPIRIT_RESEARCH_PROGRAM_METADATA: SpiritResearchProgramMetadata = {
  programId: "spirit-in-physics-wellbecoming-v1",
  linearProgramRef: "AWAI-417 / AWAI-383 / JUN-672 / JUN-1346 / KOTOBA-345",
  adrRefs: [
    "ADR-2610271940 (strictly 3 allowed economic-layer uses + non-diagnostic/anti-ranking)",
    "ADR-2611071400 (self-referenced milli-z core, 14d/90d windows, floor 50, tau 500)",
    "JUN-1346 (owner adoption of SAMHSA/Swarbrick 8 dimensions for structural classification; separate non-summation policy alongside PMID 16689042 & 39497530 1-factor psychometric finding)",
  ],
  samhasSwarbrickEightDimensions: [
    {
      key: "emotional",
      nameEn: "Emotional",
      nameJa: "情緒",
      adrFiveAxisMapping: "affect",
      proxyNote: "10D emotion kernel valence/calm + self-report check-in (device-only)",
    },
    {
      key: "environmental",
      nameEn: "Environmental",
      nameJa: "環境",
      adrFiveAxisMapping: "rest / context",
      proxyNote: "DomesticPlace persistence score, sensory load, spatial attunement",
    },
    {
      key: "financial",
      nameEn: "Financial",
      nameJa: "経済",
      adrFiveAxisMapping: "agency (partial)",
      proxyNote: "Self-assessed financial stability check-in (never exposed as score/credit)",
    },
    {
      key: "intellectual",
      nameEn: "Intellectual",
      nameJa: "知的",
      adrFiveAxisMapping: "agency",
      proxyNote: "Focus/curiosity & coherence observations in personal log",
    },
    {
      key: "occupational",
      nameEn: "Occupational",
      nameJa: "職業・活動",
      adrFiveAxisMapping: "agency",
      proxyNote: "Perceived agency & sustainable pacing check-in",
    },
    {
      key: "physical",
      nameEn: "Physical",
      nameJa: "身体",
      adrFiveAxisMapping: "body / rest",
      proxyNote: "Somatic rest/arousal recovery & optional local sensor features",
    },
    {
      key: "social",
      nameEn: "Social",
      nameJa: "社会・関係",
      adrFiveAxisMapping: "relation",
      proxyNote: "Connectedness check-in & domestic relational memory cues",
    },
    {
      key: "spiritual",
      nameEn: "Spiritual",
      nameJa: "精神・意味",
      adrFiveAxisMapping: "coherence / meaning (proxy-limited)",
      proxyNote:
        "Meaning_Coherence & personal reflection proxy; treated as unknown when absent per JUN-1346",
    },
  ],
  allowedEconomicUses: [
    "recovery-support",
    "rest-and-deceleration",
    "contribution-annotation",
  ],
  localDeviceOnlyAttunementExtensions: ["environmental-attunement"],
  primaryThermodynamicCitations: [
    "Landauer R. (1961, 1991) Irreversibility and heat generation / Information is physical",
    "Berut A. et al. (2012) Experimental verification of Landauer's principle",
    "Sagawa T. & Ueda M. (2008) Second law of thermodynamics with discrete quantum feedback control",
    "Toyabe S. et al. (2010) Experimental demonstration of information-to-energy conversion",
    "Swarbrick M. (2006) Psychiatr Rehabil J 29(4):311-4 (PMID 16689042); Swarbrick et al. (2025) Psychiatr Serv 76(3):263-269 (PMID 39497530)",
    "Delvenne, Yaliraki, Barahona (2010) Stability of graph communities across time scales",
  ],
} as const;
