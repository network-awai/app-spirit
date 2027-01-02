import { createElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { LineLayer, PathLayer, PolygonLayer, ScatterplotLayer, TextLayer } from "@deck.gl/layers";
import { describe, expect, it, vi } from "vitest";
import { createInitialSpiritSeed } from "../../ontology/seed";
import {
  DYNAMICS_EPISTEMIC_LABEL,
  PROVISIONAL_LIVED_HOME_LAMBDA,
  PROVISIONAL_TRANSIENT_LAMBDA,
  THEORETICAL_FOLD_H_C,
  computeAgencyFieldPhaseMap,
  computeCharacteristicSpectralRadius,
  computeDelayedFeedbackMap,
  computeHysteresisAndTipping,
  computeInterventionLeverage,
  computeMultiscaleRecovery,
  evaluateAgencyFieldPoint,
  evaluateDelayedFeedbackCell,
} from "../lib/power-of-dynamics";
import {
  buildDynamicsDeckSpec,
  instantiateDeckLayers,
} from "../lib/spirit-deck-layers";
import { SpiritDeckFieldView } from "../components/SpiritDeckFieldView";

describe("power-of-dynamics pure math engine (JUN-1905)", () => {
  it("computes agency vs field dominance phase map over 5x5x3=75 cells with exact D formula", () => {
    const map = computeAgencyFieldPhaseMap();
    expect(map.cells).toHaveLength(75);
    expect(map.epistemicLabel).toBe(DYNAMICS_EPISTEMIC_LABEL);
    expect(
      map.regimeCounts["individual-dominated"] +
        map.regimeCounts["co-resonant"] +
        map.regimeCounts["field-captured"],
    ).toBe(75);
    expect(map.regimeCounts["individual-dominated"]).toBeGreaterThan(0);
    expect(map.regimeCounts["co-resonant"]).toBeGreaterThan(0);
    expect(map.regimeCounts["field-captured"]).toBeGreaterThan(0);

    // Exact equilibrium sensitivity formula check: D = alpha / (alpha + c * (1 + R))
    const pt = evaluateAgencyFieldPoint(1.0, 0.8, 0.45);
    const expectedD = 1.0 / (1.0 + 0.8 * (1 + 0.45));
    expect(pt.dominanceRatio).toBeCloseTo(expectedD, 6);
    expect(pt.fieldSensitivity).toBeCloseTo(1 - expectedD, 6);

    // Boundary regime classifications
    expect(evaluateAgencyFieldPoint(2.5, 0.1, 0.0).regime).toBe("individual-dominated");
    expect(evaluateAgencyFieldPoint(0.2, 2.2, 0.85).regime).toBe("field-captured");
    expect(evaluateAgencyFieldPoint(1.0, 0.8, 0.25).regime).toBe("co-resonant");
  });

  it("computes double-well hysteresis with h_c ≈ 0.384900, non-zero area, and critical slowing down", () => {
    const res1 = computeHysteresisAndTipping({ seed: 20270102 });
    const res2 = computeHysteresisAndTipping({ seed: 20270102 });

    // Strict determinism for identical seed
    expect(res1.hysteresisArea).toBe(res2.hysteresisArea);
    expect(res1.hJumpForward).toBe(res2.hJumpForward);
    expect(res1.hJumpBackward).toBe(res2.hJumpBackward);

    // Exact theoretical fold tipping threshold h_c = 2 / (3 * sqrt(3))
    expect(THEORETICAL_FOLD_H_C).toBeCloseTo(0.3849, 4);
    expect(res1.theoreticalTippingH).toBeCloseTo(0.3849, 4);

    // Forward/backward jumps occur near +h_c / -h_c with non-trivial hysteresis area
    expect(res1.hJumpForward).not.toBeNull();
    expect(res1.hJumpBackward).not.toBeNull();
    expect(res1.hJumpForward!).toBeGreaterThan(0.25);
    expect(res1.hJumpForward!).toBeLessThanOrEqual(0.45);
    expect(res1.hJumpBackward!).toBeLessThan(-0.25);
    expect(res1.hJumpBackward!).toBeGreaterThanOrEqual(-0.45);
    expect(res1.hysteresisArea).toBeGreaterThan(0.8);

    // Critical slowing down rises prior to fold tipping
    expect(res1.criticalSlowingDownForward.varianceRatio).not.toBeNull();
    expect(res1.criticalSlowingDownForward.varianceRatio!).toBeGreaterThan(1.25);
    expect(res1.criticalSlowingDownForward.lag1Delta).not.toBeNull();
    expect(res1.criticalSlowingDownForward.lag1Delta!).toBeGreaterThan(0);
    expect(res1.criticalSlowingDownForward.csdDetected).toBe(true);
    expect(res1.criticalSlowingDownBackward.csdDetected).toBe(true);
  });

  it("compares delayed feedback exact spectral radius vs JUN-1250 heuristic honestly", () => {
    const map = computeDelayedFeedbackMap({ dampingA: 0.25 });
    expect(map.cells).toHaveLength(36);
    expect(map.counts.agreement + map.counts.falseSafe + map.counts.conservativeSafe).toBe(36);

    // Polynomial residual check across every cell proves Durand-Kerner convergence
    for (const cell of map.cells) {
      expect(cell.maxRootResidual).toBeLessThan(1e-8);
      // Empirical trajectory agrees with exact root radius on clearly non-marginal cells
      if (Math.abs(cell.spectralRadius - 1.0) > 0.02) {
        expect(cell.empiricalStable).toBe(cell.exactStable);
      }
    }

    // In damped scalar grid a=0.25, conservative-safe cells MUST be honestly caught
    expect(map.counts.conservativeSafe).toBeGreaterThan(0);
    const d3k05 = map.cells.find((c) => c.delay === 3 && c.gain === 0.5);
    expect(d3k05).toBeDefined();
    expect(d3k05!.jun1250HeuristicSafe).toBe(false);
    expect(d3k05!.exactStable).toBe(true);
    expect(d3k05!.comparison).toBe("conservative-safe");

    // Out-of-grid boundary counterexamples catch FALSE-SAFE honestly
    expect(map.boundaryCounterexamples.length).toBeGreaterThanOrEqual(2);
    for (const ex of map.boundaryCounterexamples) {
      expect(ex.jun1250HeuristicSafe).toBe(true);
      expect(ex.exactStable).toBe(false);
      expect(ex.comparison).toBe("false-safe");
    }

    // Spot-check analytical delay=0 root: z = 1 - a - gain
    const d0 = computeCharacteristicSpectralRadius(0.25, 0, 1.85);
    expect(d0.spectralRadius).toBeCloseTo(1.1, 6);
    const d0Cell = evaluateDelayedFeedbackCell(0.25, 0, 1.85);
    expect(d0Cell.comparison).toBe("false-safe");
  });

  it("computes multiscale recovery for lived-home vs transient and fails closed on unlogged revisits", () => {
    const logged = computeMultiscaleRecovery({ revisitLogStatus: "logged", horizonDays: 90 });
    expect(logged.profiles).toHaveLength(3);

    const home = logged.profiles.find((p) => p.profile === "lived-home")!;
    const trans = logged.profiles.find((p) => p.profile === "transient")!;
    const unlogged = logged.profiles.find((p) => p.profile === "unlogged-revisit")!;

    expect(home.status).toBe("computed");
    expect(trans.status).toBe("computed");
    expect(home.lambdaPerDay).toBe(PROVISIONAL_LIVED_HOME_LAMBDA);
    expect(trans.lambdaPerDay).toBe(PROVISIONAL_TRANSIENT_LAMBDA);
    expect(home.slowRetentionAtHorizon!).toBeGreaterThan(trans.slowRetentionAtHorizon!);
    expect(home.basinDepthProxy!).toBeGreaterThan(trans.basinDepthProxy!);
    expect(home.recoveryHalfLifeDays!).toBeLessThan(trans.recoveryHalfLifeDays!);

    // Always fail-closed for unlogged-revisit profile
    expect(unlogged.status).toBe("unidentifiable-unlogged-revisit");
    expect(unlogged.recoveryHalfLifeDays).toBeNull();
    expect(unlogged.basinDepthProxy).toBeNull();
    expect(unlogged.warningJa).toContain("unlogged");

    // Global unlogged status refuses all profiles (never substitutes revisitCount=0)
    const allUnlogged = computeMultiscaleRecovery({ revisitLogStatus: "unlogged" });
    for (const prof of allUnlogged.profiles) {
      expect(prof.status).toBe("unidentifiable-unlogged-revisit");
      expect(prof.recoveryHalfLifeDays).toBeNull();
      expect(prof.slowRetentionAtHorizon).toBeNull();
    }
  });

  it("computes intervention leverage matrix across individual-dominated and field-captured regimes", () => {
    const lev = computeInterventionLeverage();
    expect(lev.individualDominated.levers).toHaveLength(5);
    expect(lev.fieldCaptured.levers).toHaveLength(5);
    expect(lev.individualDominated.dominanceRegime).toBe("individual-dominated");
    expect(lev.fieldCaptured.dominanceRegime).toBe("field-captured");

    // In field-captured regime, shifting the field coupling c beats pushing individual alpha
    expect(lev.fieldCaptured.fieldCouplingAbs).toBeGreaterThan(
      lev.fieldCaptured.individualAlphaAbs,
    );
    expect(lev.fieldCaptured.fieldBeatsIndividual).toBe(true);
    expect(lev.epistemicLabel).toBe(DYNAMICS_EPISTEMIC_LABEL);

    // Ensure no prohibited clinical / cohort ranking wording
    const json = JSON.stringify(lev);
    expect(json).not.toMatch(/leaderboard|percentile|cohort ranking|全国順位|偏差値/i);
  });
});

describe("buildDynamicsDeckSpec & SpiritDeckFieldView 3rd mode (JUN-1905)", () => {
  it("builds OrbitView 3D double-well descriptors and instantiates real PathLayer + surface layers", () => {
    const spec = buildDynamicsDeckSpec({
      alpha: 0.5,
      coupling: 1.4,
      delayTau: 3,
      gainK: 0.5,
      revisitLogStatus: "logged",
    });

    expect(spec.mode).toBe("dynamics");
    expect(spec.externalNetworkCalls).toBe(0);
    expect(spec.basemapTilesUsed).toBe(0);
    expect(spec.summary.heuristicComparison).toBe("conservative-safe");
    expect(spec.summary.unloggedFailClosed).toBe(false);

    const layers = instantiateDeckLayers(spec);
    expect(layers.some((l) => l instanceof PolygonLayer)).toBe(true);
    expect(layers.some((l) => l instanceof LineLayer)).toBe(true);
    expect(layers.some((l) => l instanceof PathLayer)).toBe(true);
    expect(layers.some((l) => l instanceof ScatterplotLayer)).toBe(true);
    expect(layers.some((l) => l instanceof TextLayer)).toBe(true);

    // Unlogged fail-closed propagation into dynamics summary
    const unlogged = buildDynamicsDeckSpec({
      alpha: 0.5,
      coupling: 1.4,
      delayTau: 3,
      gainK: 0.5,
      revisitLogStatus: "unlogged",
    });
    expect(unlogged.summary.unloggedFailClosed).toBe(true);
    expect(unlogged.summary.dominanceRatio).toBeNull();
    expect(unlogged.summary.dominanceRegime).toBe("unidentifiable-unlogged-revisit");
  });

  it("renders the 3rd mode inside SpiritDeckFieldView with interactive controls, SVG fallback, and zero fetch calls", () => {
    const seed = createInitialSpiritSeed();
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const onRevisitChange = vi.fn();

    render(
      createElement(SpiritDeckFieldView, {
        nodes: seed.SpiritNode,
        dimensions: seed.WellbecomingDimension,
        assessments: seed.WellbecomingWindowAssessment,
        places: seed.DomesticPlace,
        imprints: seed.PlaceMemoryImprint,
        resonances: seed.PlaceResonanceLinkRecord,
        revisitLogStatus: "logged",
        onRevisitLogStatusChange: onRevisitChange,
      }),
    );

    // Switch to 3rd mode: 力学（Power of Dynamics）
    fireEvent.click(screen.getByRole("button", { name: /力学（Power of Dynamics）/ }));
    expect(
      screen.getByRole("img", { name: /力学 3D 二重井戸ポテンシャルとヒステリシス軌道/ }),
    ).toBeInTheDocument();

    // Verify JUN-1250 status badge updates dynamically
    const statusBadge = screen.getByRole("status", { name: "JUN-1250 遅延安定性判定" });
    expect(statusBadge).toHaveTextContent("安定");

    // Drive delay=3, gain=0.5 -> conservative-safe warning discrepancy
    fireEvent.change(screen.getByLabelText("遅延 τ"), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText("ゲイン K"), { target: { value: "0.5" } });
    expect(screen.getByRole("status", { name: "JUN-1250 遅延安定性判定" })).toHaveTextContent(
      "conservative-safe",
    );

    // Drive delay=4, gain=0.7 -> unstable |z_max| >= 1
    fireEvent.change(screen.getByLabelText("遅延 τ"), { target: { value: "4" } });
    fireEvent.change(screen.getByLabelText("ゲイン K"), { target: { value: "0.7" } });
    expect(screen.getByRole("status", { name: "JUN-1250 遅延安定性判定" })).toHaveTextContent(
      "不安定",
    );

    // Change alpha & coupling into field-captured regime and verify leverage list
    fireEvent.change(screen.getByLabelText("個人復元力 α"), { target: { value: "0.2" } });
    fireEvent.change(screen.getByLabelText("場結合 c"), { target: { value: "2.2" } });
    expect(screen.getByRole("list", { name: "介入レバレッジ一覧" })).toBeInTheDocument();
    expect(screen.getByText(/場・ループ側介入が個人復元力 α を上回る/)).toBeInTheDocument();

    // Revisit status hook forwards to parent
    fireEvent.change(screen.getByLabelText(/再訪問ログ区分 \(JUN-1901\)/), {
      target: { value: "unlogged" },
    });
    expect(onRevisitChange).toHaveBeenCalledWith("unlogged");

    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it("displays fail-closed unidentifiable-unlogged-revisit state in dynamics mode when revisitLogStatus=unlogged", () => {
    const seed = createInitialSpiritSeed();
    render(
      createElement(SpiritDeckFieldView, {
        nodes: seed.SpiritNode,
        dimensions: seed.WellbecomingDimension,
        assessments: seed.WellbecomingWindowAssessment,
        places: seed.DomesticPlace,
        imprints: seed.PlaceMemoryImprint,
        resonances: seed.PlaceResonanceLinkRecord,
        revisitLogStatus: "unlogged",
        initialMode: "dynamics",
      }),
    );

    expect(screen.getByText(/revisitLogStatus = unlogged のため/)).toBeInTheDocument();
    expect(screen.getAllByText("unidentifiable-unlogged-revisit")).toHaveLength(3);
  });
});
