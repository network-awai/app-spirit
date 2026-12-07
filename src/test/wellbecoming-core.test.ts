import { describe, expect, it } from "vitest";
import {
  assessWellbecoming,
  buildWellbecomingExportRecord,
  computeDirection,
  computeLocalIndexMilli,
  confirmDirectionHysteresis,
  dimensionDelta,
  med2,
  validateWellbecomingExport,
  type WellbecomingObservation,
} from "../lib/wellbecoming-core";

describe("wellbecoming-core parity with core.cljc (ADR 2611071400)", () => {
  it("computes exact worked example (-1011 milli-z) and floor example (-400 milli-z)", () => {
    // Baseline window for endDay=110 is (6, 96]. Current window is (96, 110].
    // Construct 21 baseline observations with median = 600 permille and MAD = 40 permille.
    const baselineWorked: WellbecomingObservation[] = [];
    for (let i = 0; i < 10; i += 1) baselineWorked.push({ day: 10 + i * 3, x: 560 });
    baselineWorked.push({ day: 45, x: 600 });
    for (let i = 0; i < 10; i += 1) baselineWorked.push({ day: 50 + i * 3, x: 640 });

    const currentWorked: WellbecomingObservation[] = [98, 100, 103, 106, 109].map((day) => ({
      day,
      x: 540,
    }));

    const worked = dimensionDelta([...baselineWorked, ...currentWorked], 110);
    expect(worked).toEqual({
      status: "ok",
      deltaMilli: -1011,
      currentCount: 5,
      baselineCount: 21,
    });

    // Floor example: zero MAD in baseline -> uses floor 50 permille -> -400 milli-z
    const baselineFloor: WellbecomingObservation[] = Array.from({ length: 21 }, (_, idx) => ({
      day: 10 + idx * 4,
      x: 600,
    }));
    const currentFloor: WellbecomingObservation[] = [98, 100, 103, 106, 109].map((day) => ({
      day,
      x: 580,
    }));

    const floored = dimensionDelta([...baselineFloor, ...currentFloor], 110);
    expect(floored).toEqual({
      status: "ok",
      deltaMilli: -400,
      currentCount: 5,
      baselineCount: 21,
    });
  });

  it("handles med2 even/odd, insufficient counts, and invalid observations cleanly", () => {
    expect(med2([])).toBeNull();
    expect(med2([10, 20, 30])).toBe(40);
    expect(med2([10, 20, 30, 40])).toBe(50);

    const few = dimensionDelta(
      [
        { day: 100, x: 600 },
        { day: 101, x: 610 },
      ],
      110,
    );
    expect(few).toEqual({ status: "insufficient", currentCount: 2, baselineCount: 0 });

    const bad = dimensionDelta([{ day: 100, x: 1001 }], 110);
    expect(bad).toEqual({ status: "invalid", reason: "bad-observation" });
  });

  it("computes worst-side direction, local index, and asymmetric hysteresis", () => {
    expect(
      computeDirection({
        emotional: { status: "ok", deltaMilli: 750, currentCount: 5, baselineCount: 20 },
      }),
    ).toBe("insufficient-history");

    expect(
      computeDirection({
        emotional: { status: "ok", deltaMilli: 750, currentCount: 5, baselineCount: 20 },
        physical: { status: "ok", deltaMilli: -620, currentCount: 5, baselineCount: 20 },
      }),
    ).toBe("mixed");

    expect(
      computeDirection({
        emotional: { status: "ok", deltaMilli: 120, currentCount: 5, baselineCount: 20 },
        physical: { status: "ok", deltaMilli: -520, currentCount: 5, baselineCount: 20 },
      }),
    ).toBe("worsening");

    expect(
      computeDirection({
        emotional: { status: "ok", deltaMilli: 520, currentCount: 5, baselineCount: 20 },
        physical: { status: "ok", deltaMilli: 120, currentCount: 5, baselineCount: 20 },
      }),
    ).toBe("improving");

    expect(
      computeLocalIndexMilli({
        a: { status: "ok", deltaMilli: 600, currentCount: 5, baselineCount: 20 },
        b: { status: "ok", deltaMilli: -300, currentCount: 5, baselineCount: 20 },
      }),
    ).toBe(50);

    // Hysteresis: worsening confirms immediately, improving needs 2 consecutive windows
    const h0 = confirmDirectionHysteresis(null, "stable");
    expect(h0).toEqual({ confirmed: "stable", pending: null, count: 0 });

    const h1 = confirmDirectionHysteresis(h0, "improving");
    expect(h1).toEqual({ confirmed: "stable", pending: "improving", count: 1 });

    const h2 = confirmDirectionHysteresis(h1, "improving");
    expect(h2).toEqual({ confirmed: "improving", pending: null, count: 0 });

    const h3 = confirmDirectionHysteresis(h2, "worsening");
    expect(h3).toEqual({ confirmed: "worsening", pending: null, count: 0 });
  });

  it("enforces strict 5-field G8 export validator and rejects all forbidden fragments", () => {
    const valid = buildWellbecomingExportRecord(
      "did:awai:pseudo:30d-test",
      110,
      "stable",
      "bafybeiattest",
      "bafybeiencrypted",
    );
    expect(valid.ok).toBe(true);

    const forbiddenKeys = [
      "populationAvg",
      "cohort_rank",
      "peerPercentile",
      "normValue",
      "percentileScore",
      "rankOrder",
      "leaderboardPos",
      "health_score",
      "wellnessScore",
      "localIndex",
      "deltaMilli",
    ];
    for (const badKey of forbiddenKeys) {
      const checked = validateWellbecomingExport({
        pseudonymDid: "did:awai:pseudo:30d-test",
        windowEnd: 110,
        trajectoryDirection: "stable",
        attestationCid: "bafybeiattest",
        encryptedPayloadCid: "bafybeiencrypted",
        [badKey]: 42,
      });
      expect(checked).toEqual({ ok: false, reason: "forbidden-field", field: badKey });
    }

    expect(
      validateWellbecomingExport({
        pseudonymDid: "did:awai:pseudo:30d-test",
        windowEnd: 110,
        trajectoryDirection: "stable",
        attestationCid: "bafybeiattest",
        encryptedPayloadCid: "bafybeiencrypted",
        extraUnknown: "x",
      }),
    ).toEqual({ ok: false, reason: "unknown-field", field: "extraUnknown" });

    const assessed = assessWellbecoming({}, 110);
    expect(assessed.direction).toBe("insufficient-history");
    expect(assessed.localIndexMilli).toBeNull();
  });
});
