import { createElement } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ItonamiOsdkRoot } from "../components/ItonamiOsdkRoot";
import { SpiritApp } from "../components/SpiritApp";
import {
  computeSafePlacePersistence,
  REVISIT_GUARD_EVIDENCE_REF,
  type RevisitLogStatus,
  type RevisitTrackedObservation,
  validateH2RevisitLogging,
} from "../lib/revisit-tracking";
import { createSpiritOsdkClient } from "../lib/spirit-osdk-client";
import { computePlaceSpiritPersistence } from "../lib/spirit-physics-engine";

function makeObs(overrides: Partial<RevisitTrackedObservation> = {}): RevisitTrackedObservation {
  return {
    spaceId: "place:home-living-study",
    elapsedDays: 30,
    revisitLogStatus: "logged",
    revisitCount: 2,
    observedRetention: 0.72,
    ...overrides,
  };
}

describe("revisit-tracking H2 fail-closed guard (JUN-1901)", () => {
  it("accepts {1, 7, 30, 90}d observations with logged and controlled-zero statuses", () => {
    const obs: RevisitTrackedObservation[] = [
      makeObs({ elapsedDays: 1, revisitLogStatus: "controlled-zero", revisitCount: 0, observedRetention: 0.85 }),
      makeObs({ elapsedDays: 7, revisitLogStatus: "logged", revisitCount: 1, observedRetention: 0.81 }),
      makeObs({ elapsedDays: 30, revisitLogStatus: "logged", revisitCount: 3, observedRetention: 0.76 }),
      makeObs({ elapsedDays: 90, revisitLogStatus: "controlled-zero", revisitCount: 0, observedRetention: 0.65 }),
    ];

    const res = validateH2RevisitLogging(obs);
    expect(res.status).toBe("eligible-for-h2-estimation");
    expect(res.blockers).toEqual([]);
    expect(res.summary).toEqual({
      totalCount: 4,
      unloggedCount: 0,
      distinctLags: 4,
      spanDays: 90,
      controlledZeroCount: 2,
      loggedCount: 2,
    });
    expect(res.evidenceRef).toBe(REVISIT_GUARD_EVIDENCE_REF);
    expect(res.proposalOnly).toBe(true);
    expect(res.grantsAuthority).toBe(false);
  });

  it("refuses unlogged observations to prevent H0 95% CI coverage collapse", () => {
    const obs: RevisitTrackedObservation[] = [
      makeObs({ elapsedDays: 1, revisitLogStatus: "unlogged", revisitCount: null }),
      makeObs({ elapsedDays: 7, revisitLogStatus: "unlogged", revisitCount: null }),
      makeObs({ elapsedDays: 30, revisitLogStatus: "unlogged", revisitCount: null }),
      makeObs({ elapsedDays: 90, revisitLogStatus: "unlogged", revisitCount: null }),
    ];

    const res = validateH2RevisitLogging(obs);
    expect(res.status).toBe("refused");
    expect(res.blockers).toEqual(["refused-unlogged-revisit"]);
    expect(res.summary.unloggedCount).toBe(4);
    expect(res.summary.loggedCount).toBe(0);
    expect(res.summary.controlledZeroCount).toBe(0);
  });

  it("refuses mixed logged and unlogged batches", () => {
    const obs: RevisitTrackedObservation[] = [
      makeObs({ elapsedDays: 1, revisitLogStatus: "logged", revisitCount: 1 }),
      makeObs({ elapsedDays: 7, revisitLogStatus: "controlled-zero", revisitCount: 0 }),
      makeObs({ elapsedDays: 30, revisitLogStatus: "unlogged", revisitCount: null }),
      makeObs({ elapsedDays: 90, revisitLogStatus: "logged", revisitCount: 4 }),
    ];

    const res = validateH2RevisitLogging(obs);
    expect(res.status).toBe("refused");
    expect(res.blockers).toContain("refused-unlogged-revisit");
    expect(res.summary.totalCount).toBe(4);
    expect(res.summary.unloggedCount).toBe(1);
    expect(res.summary.loggedCount).toBe(2);
    expect(res.summary.controlledZeroCount).toBe(1);
  });

  it("refuses logged entries with null, negative, or NaN/Infinity revisitCount", () => {
    for (const badCount of [null, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const obs: RevisitTrackedObservation[] = [
        makeObs({ elapsedDays: 1, revisitLogStatus: "logged", revisitCount: 0 }),
        makeObs({ elapsedDays: 7, revisitLogStatus: "logged", revisitCount: badCount }),
        makeObs({ elapsedDays: 30, revisitLogStatus: "logged", revisitCount: 2 }),
      ];
      const res = validateH2RevisitLogging(obs);
      expect(res.status).toBe("refused");
      expect(res.blockers).toContain("refused-missing-revisit-count");
    }
  });

  it("refuses controlled-zero entries with nonzero or null revisitCount", () => {
    for (const badCount of [1, 3, null, Number.NaN]) {
      const obs: RevisitTrackedObservation[] = [
        makeObs({ elapsedDays: 1, revisitLogStatus: "controlled-zero", revisitCount: badCount }),
        makeObs({ elapsedDays: 7, revisitLogStatus: "controlled-zero", revisitCount: 0 }),
        makeObs({ elapsedDays: 30, revisitLogStatus: "controlled-zero", revisitCount: 0 }),
      ];
      const res = validateH2RevisitLogging(obs);
      expect(res.status).toBe("refused");
      expect(res.blockers).toContain("refused-inconsistent-controlled-zero");
    }
  });

  it("blocks pilot-6 {1, 2, 3}d due to insufficient lag span", () => {
    const obs: RevisitTrackedObservation[] = [
      makeObs({ elapsedDays: 1, revisitLogStatus: "controlled-zero", revisitCount: 0 }),
      makeObs({ elapsedDays: 2, revisitLogStatus: "controlled-zero", revisitCount: 0 }),
      makeObs({ elapsedDays: 3, revisitLogStatus: "controlled-zero", revisitCount: 0 }),
    ];

    const res = validateH2RevisitLogging(obs);
    expect(res.status).toBe("refused");
    expect(res.blockers).toEqual(["refused-insufficient-lag-span"]);
    expect(res.summary.distinctLags).toBe(3);
    expect(res.summary.spanDays).toBe(3);
  });

  it("blocks batches with fewer than minDistinctLags (default 3) distinct lags", () => {
    const obs: RevisitTrackedObservation[] = [
      makeObs({ elapsedDays: 1, revisitLogStatus: "logged", revisitCount: 1 }),
      makeObs({ elapsedDays: 1, revisitLogStatus: "logged", revisitCount: 2 }),
      makeObs({ elapsedDays: 45, revisitLogStatus: "logged", revisitCount: 3 }),
    ];

    const res = validateH2RevisitLogging(obs);
    expect(res.status).toBe("refused");
    expect(res.blockers).toEqual(["refused-insufficient-lag-count"]);
    expect(res.summary.distinctLags).toBe(2);
    expect(res.summary.spanDays).toBe(45);
  });

  it("blocks out-of-range or non-finite observedRetention and elapsedDays", () => {
    for (const badRetention of [-0.01, 1.01, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const obs: RevisitTrackedObservation[] = [
        makeObs({ elapsedDays: 1, observedRetention: 0.8 }),
        makeObs({ elapsedDays: 7, observedRetention: badRetention }),
        makeObs({ elapsedDays: 30, observedRetention: 0.6 }),
      ];
      const res = validateH2RevisitLogging(obs);
      expect(res.status).toBe("refused");
      expect(res.blockers).toContain("refused-invalid-observation");
    }

    const badLagObs: RevisitTrackedObservation[] = [
      makeObs({ elapsedDays: -5, observedRetention: 0.8 }),
      makeObs({ elapsedDays: 7, observedRetention: 0.7 }),
      makeObs({ elapsedDays: 30, observedRetention: 0.6 }),
    ];
    const badLagRes = validateH2RevisitLogging(badLagObs);
    expect(badLagRes.status).toBe("refused");
    expect(badLagRes.blockers).toContain("refused-invalid-observation");
  });

  it("fails closed on empty batches and unexpected runtime statuses", () => {
    const emptyRes = validateH2RevisitLogging([]);
    expect(emptyRes.status).toBe("refused");
    expect(emptyRes.blockers).toEqual([
      "refused-insufficient-lag-count",
      "refused-insufficient-lag-span",
    ]);

    const invalidStatusObs: RevisitTrackedObservation[] = [
      makeObs({ elapsedDays: 1, revisitLogStatus: "mystery" as RevisitLogStatus }),
      makeObs({ elapsedDays: 7, revisitLogStatus: "logged", revisitCount: 1 }),
      makeObs({ elapsedDays: 30, revisitLogStatus: "logged", revisitCount: 2 }),
    ];
    const invalidStatusRes = validateH2RevisitLogging(invalidStatusObs);
    expect(invalidStatusRes.status).toBe("refused");
    expect(invalidStatusRes.blockers).toContain("refused-unlogged-revisit");
  });

  it("honors custom minDistinctLags and minSpanDays options", () => {
    const obs: RevisitTrackedObservation[] = [
      makeObs({ elapsedDays: 1, revisitLogStatus: "logged", revisitCount: 1 }),
      makeObs({ elapsedDays: 14, revisitLogStatus: "logged", revisitCount: 2 }),
    ];
    const res = validateH2RevisitLogging(obs, { minDistinctLags: 2, minSpanDays: 14 });
    expect(res.status).toBe("eligible-for-h2-estimation");
    expect(res.blockers).toEqual([]);
  });

  it("computeSafePlacePersistence matches computePlaceSpiritPersistence when logged/controlled-zero and returns null when unlogged", () => {
    const rawImprints = [
      {
        retentionStrength: 0.88,
        decayFactorLambda: 0.0012,
        revisitCount: 28,
        lastRevisitedDay: 109,
        emotionalChargePermille: 740,
      },
      {
        retentionStrength: 0.72,
        decayFactorLambda: 0.0018,
        revisitCount: 0,
        lastRevisitedDay: 106,
        emotionalChargePermille: 610,
      },
    ];
    const baseline = computePlaceSpiritPersistence(4.5, rawImprints, 150, 0.08);
    const safe = computeSafePlacePersistence({
      occupancyYears: 4.5,
      currentDay: 150,
      revisitWeight: 0.08,
      imprints: [
        { ...rawImprints[0], revisitLogStatus: "logged" },
        { ...rawImprints[1], revisitLogStatus: "controlled-zero" },
      ],
    });
    expect(safe.status).toBe("computed");
    expect(safe.warningJa).toBeNull();
    expect(safe.retention).toEqual(baseline);

    const unloggedSafe = computeSafePlacePersistence({
      occupancyYears: 4.5,
      currentDay: 150,
      revisitWeight: 0.08,
      imprints: [
        { ...rawImprints[0], revisitLogStatus: "logged" },
        {
          retentionStrength: 0.72,
          decayFactorLambda: 0.0018,
          revisitLogStatus: "unlogged",
          revisitCount: null,
          lastRevisitedDay: 106,
          emotionalChargePermille: 610,
        },
      ],
    });
    expect(unloggedSafe.status).toBe("unidentifiable-unlogged-revisit");
    expect(unloggedSafe.retention).toBeNull();
    if (unloggedSafe.status === "unidentifiable-unlogged-revisit") {
      expect(unloggedSafe.blockerCode).toBe("refused-unlogged-revisit");
      expect(unloggedSafe.warningJa).toContain("unlogged");
      expect(unloggedSafe.warningJa).toContain("revisitCount = 0");
    }

    const inconsistentZero = computeSafePlacePersistence({
      occupancyYears: 4.5,
      currentDay: 150,
      imprints: [
        {
          retentionStrength: 0.72,
          decayFactorLambda: 0.0018,
          revisitLogStatus: "controlled-zero",
          revisitCount: 2,
          lastRevisitedDay: 106,
          emotionalChargePermille: 610,
        },
      ],
    });
    expect(inconsistentZero.status).toBe("unidentifiable-unlogged-revisit");
    expect(inconsistentZero.retention).toBeNull();
    if (inconsistentZero.status === "unidentifiable-unlogged-revisit") {
      expect(inconsistentZero.blockerCode).toBe("refused-inconsistent-controlled-zero");
    }

    const missingLoggedCount = computeSafePlacePersistence({
      occupancyYears: 4.5,
      currentDay: 150,
      imprints: [
        {
          retentionStrength: 0.72,
          decayFactorLambda: 0.0018,
          revisitLogStatus: "logged",
          revisitCount: null,
          lastRevisitedDay: 106,
          emotionalChargePermille: 610,
        },
      ],
    });
    expect(missingLoggedCount.status).toBe("unidentifiable-unlogged-revisit");
    expect(missingLoggedCount.retention).toBeNull();
    if (missingLoggedCount.status === "unidentifiable-unlogged-revisit") {
      expect(missingLoggedCount.blockerCode).toBe("refused-missing-revisit-count");
    }
  });

  it("renders Japanese revisitLogStatus selector and fail-closed H2 warning badge in SpiritApp places tab", async () => {
    const bundle = createSpiritOsdkClient({ preferTauriBridge: false });
    render(
      createElement(ItonamiOsdkRoot, {
        client: bundle.client,
        children: createElement(SpiritApp, { bundle }),
      }),
    );

    await waitFor(() => {
      expect(screen.getByText(/Calm Anchor/i)).toBeInTheDocument();
    });

    const placesTab = screen.getByRole("tab", { name: /家・空間の記憶/ });
    fireEvent.click(placesTab);

    const statusSelect = screen.getByLabelText(/再訪問ログ区分/);
    expect(statusSelect).toHaveValue("logged");

    // Seed imprints span 18d (< 30d), so initial badge refuses with refused-insufficient-lag-span
    expect(screen.getByText(/H2 減衰推定の可否/)).toBeInTheDocument();
    expect(screen.getByText(/遮断 \(refused\)/)).toBeInTheDocument();
    expect(screen.getByText("refused-insufficient-lag-span")).toBeInTheDocument();

    // Switching to unlogged immediately surfaces refused-unlogged-revisit warning
    fireEvent.change(statusSelect, { target: { value: "unlogged" } });
    expect(statusSelect).toHaveValue("unlogged");
    expect(screen.getByText("refused-unlogged-revisit")).toBeInTheDocument();
    expect(screen.getByText(/0\.95→0\.000/)).toBeInTheDocument();
    expect(screen.getByText(/unlogged=3/)).toBeInTheDocument();

    // Switching to controlled-zero clears unlogged blocker while keeping lag span guard
    fireEvent.change(statusSelect, { target: { value: "controlled-zero" } });
    expect(screen.queryByText("refused-unlogged-revisit")).not.toBeInTheDocument();
    expect(screen.getByText("refused-insufficient-lag-span")).toBeInTheDocument();
  });
});
