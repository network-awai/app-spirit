import { describe, expect, it } from "vitest";
import {
  buildMultiplexWaveGraph,
  discreteModeSpectralRadius,
  generateSyntheticEmotionNodes,
  runMultiplexWaveAblation,
  runPersistenceIdentifiabilityAnalysis,
  runSingleTensegrityAblation,
  runTensegrityAblation,
  spearmanCorrelation,
  symmetricEigenvalues,
} from "../../scripts/field-force-benchmark.mts";
import { jacobiSymmetricEigen } from "../lib/spirit-physics-engine";
import { HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM } from "../../ontology/axioms.mts";

describe("Track 3a Field & Force R&D Benchmark (JUN-1898)", () => {
  it("computes Spearman rank correlation accurately including ties", () => {
    expect(spearmanCorrelation([1, 2, 3, 4, 5], [10, 20, 30, 40, 50])).toBeCloseTo(1, 6);
    expect(spearmanCorrelation([1, 2, 3, 4, 5], [50, 40, 30, 20, 10])).toBeCloseTo(-1, 6);
    expect(spearmanCorrelation([1, 2, 2, 4], [1, 3, 3, 5])).toBeCloseTo(1, 6);
  });

  it("matches production computeSpiritManifold positions for spectralInit=true, globalField=shell", () => {
    const nodes = generateSyntheticEmotionNodes(1, 16);
    for (const sigmaUi of [0.5, 1.0, 1.5, 2.5]) {
      const m = runSingleTensegrityAblation(nodes, {
        seed: 1,
        sigmaUi,
        spectralInit: true,
        globalField: "shell",
        maxIterations: 24,
        verifyParity: true,
      });
      expect(m.parityMaxPosDiffVsEngine).not.toBeNull();
      expect(m.parityMaxPosDiffVsEngine!).toBeLessThan(1e-4);
      expect(Number.isFinite(m.stressResidual)).toBe(true);
      expect(Number.isFinite(m.spearmanDistCorr)).toBe(true);
      expect(m.hubMaxOverMedianDeg).toBeGreaterThanOrEqual(1);
    }
  });

  it("produces deterministic tensegrity ablation across all 32 configurations", () => {
    const res = runTensegrityAblation({ seeds: 3, maxIterations: 40 });
    expect(res.classification).toBe("synthetic-benchmark");
    expect(res.cells).toHaveLength(32);
    expect(res.productionParityVerified).toBe(true);
    for (const c of res.cells) {
      expect(c.edgeCountMean).toBeGreaterThan(0);
      expect(c.stressResidualMean).toBeGreaterThanOrEqual(0);
      expect(c.hubMaxOverMedianDegMean).toBeGreaterThanOrEqual(1);
      expect(c.radiusSpreadCvMean).toBeGreaterThanOrEqual(0);
      expect(c.spearmanDistCorrMean).toBeGreaterThanOrEqual(-1);
      expect(c.spearmanDistCorrMean).toBeLessThanOrEqual(1);
    }
  });

  it("conserves symplectic discrete energy at gamma=0 and obeys exact Jury stability boundary dt^2 * lambdaMax < 4", () => {
    const wave = runMultiplexWaveAblation();
    expect(wave.cells).toHaveLength(6 * 4 * 4);
    expect(wave.zeroDampingMaxSymplecticDrift).toBeLessThan(1e-10);

    // Disconnected & direct topologies must not leak energy into layer 1 / layer 2 respectively
    const disconnectedMax = wave.cells.find(
      (c) => c.topology === "disconnected" && c.coupling === 1.2 && c.damping === 0.06,
    )!;
    expect(disconnectedMax.lambda2).toBe(0);
    expect(disconnectedMax.layer1EnergyShareOfFinal).toBe(0);
    expect(disconnectedMax.layer2EnergyShareOfFinal).toBe(0);

    const directMax = wave.cells.find(
      (c) => c.topology === "direct" && c.coupling === 0.25 && c.damping === 0.06,
    )!;
    expect(directMax.lambda2).toBe(0); // layer 2 isolated
    expect(directMax.layer1EnergyShareOfFinal).toBeGreaterThan(0.01);
    expect(directMax.layer2EnergyShareOfFinal).toBe(0);

    const hubMed = wave.cells.find(
      (c) => c.topology === "hub-mediated" && c.coupling === 0.25 && c.damping === 0.06,
    )!;
    expect(hubMed.lambda2).toBeGreaterThan(0);
    expect(hubMed.layer1EnergyShareOfFinal).toBeGreaterThan(0);
    expect(hubMed.layer2EnergyShareOfFinal).toBeGreaterThan(0);

    // Stability boundary probe: spectralStable MUST agree with empiricalStable across every probe point
    for (const row of wave.stabilityBoundaryProbe) {
      expect(row.empiricalStable).toBe(row.spectralStable);
    }

    // Verify graph edge counts match topology
    const gTri = buildMultiplexWaveGraph(6, 5, "triangle", 0.5);
    const gDisc = buildMultiplexWaveGraph(6, 5, "disconnected", 0.5);
    expect(gTri.edges.length - gDisc.edges.length).toBe(3 * 30);

    // Zero-mode spectral radius is 1; positive damped mode has spectral radius < 1 inside stability band
    expect(discreteModeSpectralRadius(0, 0.4, 0.06)).toBeCloseTo(1, 6);
    expect(discreteModeSpectralRadius(2.0, 0.4, 0.06)).toBeLessThan(1);
    expect(discreteModeSpectralRadius(2.0, 0.4, 0.0)).toBeCloseTo(1, 6);
  });

  it("quantifies R(t) revisit floor parity, unlogged confounding bias, and pilot-6 non-identifiability", () => {
    const p = runPersistenceIdentifiabilityAnalysis(40);
    expect(p.parameterStatus).toBe("provisional-model-assumption-uncalibrated");
    expect(p.constants.livedHomeLambdaPerDay).toBe(
      HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile.livedHomeLambdaPerDay,
    );
    expect(p.constants.revisitBoostWeight).toBe(
      HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM.defaultDecayProfile.revisitBoostWeight,
    );

    // Zero revisits => zero additive floor; revisit >= 1 => positive floor
    const r0 = p.revisitFloorCheck.find((r) => r.revisitCount === 0)!;
    expect(r0.additiveFloor).toBe(0);
    expect(r0.engineParityVerified).toBe(true);
    for (const row of p.revisitFloorCheck) {
      expect(row.engineParityVerified).toBe(true);
      if (row.revisitCount >= 1) expect(row.additiveFloor).toBeGreaterThan(0);
    }

    // Unlogged differential revisits produce substantial bias and collapse 95% CI coverage
    const unloggedNull30 = p.cells.find(
      (c) =>
        c.scheduleId === "lags-1-7-30" &&
        c.noiseSigma === 0.02 &&
        c.revisitMode === "unlogged-bias",
    )!;
    const unloggedNull180 = p.cells.find(
      (c) =>
        c.scheduleId === "lags-1-7-30-90-180" &&
        c.noiseSigma === 0.02 &&
        c.revisitMode === "unlogged-bias",
    )!;
    const loggedNull180 = p.cells.find(
      (c) =>
        c.scheduleId === "lags-1-7-30-90-180" &&
        c.noiseSigma === 0.02 &&
        c.revisitMode === "logged-known-weight",
    )!;
    expect(unloggedNull30.nullDeltaLambdaBias).toBeGreaterThan(0.004);
    expect(unloggedNull180.nullDeltaLambdaBias).toBeGreaterThan(0.003);
    expect(unloggedNull180.nullCi95Coverage).toBeLessThan(0.2);
    expect(Math.abs(loggedNull180.nullDeltaLambdaBias)).toBeLessThan(0.003);
    expect(loggedNull180.nullCi95Coverage).toBeGreaterThan(0.8);

    // Cross-check Householder/QL eigenvalues against production Jacobi solver
    const testMat = [
      [4, -1, 0, -1],
      [-1, 4, -1, 0],
      [0, -1, 4, -1],
      [-1, 0, -1, 4],
    ];
    const qlVals = symmetricEigenvalues(testMat);
    const jacVals = jacobiSymmetricEigen(testMat).eigenvalues;
    for (let i = 0; i < testMat.length; i++) {
      expect(qlVals[i]).toBeCloseTo(jacVals[i], 5);
    }

    // Long lag schedule achieves high power under H2 when revisits are controlled and noise is low
    const longControlled = p.cells.find(
      (c) =>
        c.scheduleId === "lags-1-7-30-90" &&
        c.noiseSigma === 0.02 &&
        c.revisitMode === "controlled-zero",
    )!;
    expect(longControlled.powerSupportDeltaGe0005).toBeGreaterThan(0.9);
    expect(longControlled.falseSupportRateNull).toBeLessThan(0.1);

    // pilot-6 has poor power or wide CI relative to multi-lag schedules
    const pilot6 = p.cells.find(
      (c) =>
        c.scheduleId === "pilot-6" &&
        c.noiseSigma === 0.1 &&
        c.revisitMode === "controlled-zero",
    )!;
    expect(pilot6.meanCiWidthH2).toBeGreaterThan(longControlled.meanCiWidthH2);
  });
});
