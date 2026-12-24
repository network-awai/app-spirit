import { describe, expect, it } from "vitest";
import { DECISION_KEYS, decidePace, decisionErrors, newHarness, observe, recordBotAction, setConsent, type HarnessState } from "../lib/wellbecoming-harness";

/** A made-up person: two dimensions, one value a day, `level` gives the value of a day. */
function live(s: HarnessState, from: number, to: number, level: (day: number, dimension: string) => number): HarnessState {
  for (let day = from; day <= to; day += 1) for (const d of ["physical", "emotional"]) s = observe(s, d, day, level(day, d));
  return s;
}
const calm = (day: number): number => 600 + (day % 3) * 20;
const start = (): HarnessState => live(setConsent(newHarness(), true), 1, 110, calm);
const pace = (s: HarnessState, day: number, bots = ["helper", "other"]) => decidePace(s, day, bots);

describe("wellbecoming harness on made-up histories (AWAI-452)", () => {
  it("lets bots run while the person's own values hold", () => {
    expect(pace(start(), 110).decisions).toEqual([
      { botId: "helper", pace: "run", reason: "not-worsening", direction: "stable" },
      { botId: "other", pace: "run", reason: "not-worsening", direction: "stable" },
    ]);
  });

  it("pauses the bot after which the values got worse, and slows the others, at once", () => {
    let s = pace(start(), 110).state;
    s = recordBotAction(s, "helper", 110);
    s = live(s, 111, 120, () => 450);
    expect(pace(s, 120).decisions.map((d) => [d.botId, d.pace, d.reason, d.direction])).toEqual([
      ["helper", "pause", "worse-after-this-bot", "worsening"],
      ["other", "slow-down", "worsening", "worsening"],
    ]);
  });

  it("lets it run again only after two separate windows without worsening", () => {
    let s = live(recordBotAction(pace(start(), 110).state, "helper", 110), 111, 120, () => 450);
    s = pace(s, 120).state;
    s = live(s, 121, 134, calm);
    let r = pace(s, 134);
    expect(r.decisions[0]!.pace).toBe("slow-down");
    // Asking again the next day is not a second window.
    r = pace(live(r.state, 135, 135, calm), 135);
    expect(r.decisions[0]!.pace).toBe("slow-down");
    r = pace(live(r.state, 136, 148, calm), 148);
    expect(r.decisions[0]).toMatchObject({ pace: "run", direction: "stable" });
  });

  it("slows down on a mixed direction and on too little history", () => {
    const s = live(start(), 111, 124, (day, d) => (d === "physical" ? 450 : 800));
    expect(pace(s, 124).decisions[0]).toMatchObject({ pace: "slow-down", reason: "mixed" });
    expect(pace(live(setConsent(newHarness(), true), 1, 10, calm), 10).decisions[0]).toMatchObject({ pace: "slow-down", reason: "too-little-history" });
  });

  it("records nothing without consent and forgets everything when it is withdrawn", () => {
    expect(observe(newHarness(), "physical", 1, 500).series).toEqual({});
    const s = setConsent(recordBotAction(start(), "helper", 110), false);
    expect([s.series, s.actions]).toEqual([{}, []]);
    expect(pace(s, 111).decisions[0]).toMatchObject({ pace: "pause", reason: "no-consent" });
  });

  it("gives words only: no number, no rank, no other person", () => {
    const [d] = pace(live(start(), 111, 120, () => 450), 120).decisions;
    expect(Object.keys(d!).sort()).toEqual([...DECISION_KEYS]);
    expect(decisionErrors(d!)).toEqual([]);
    expect(decisionErrors({ ...d, peerRank: 3 })).toEqual(["field peerRank is not allowed", "only words are allowed"]);
  });

  it("refuses values out of range and days that go back", () => {
    expect(() => observe(start(), "physical", 111, 1001)).toThrow(/0 to 1000/);
    expect(() => observe(start(), "physical", 50, 500)).toThrow(/before day 110/);
  });
});
