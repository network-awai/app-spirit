/**
 * Decides whether a bot may go on, should slow down or must pause, from one person's own history (AWAI-452).
 *
 * Everything stays on the device: the state holds the observations of one person, no function takes a second person,
 * and a decision carries words only (closed key set, checked with the export rules of wellbecoming-core).
 * It is no diagnosis and claims no cause: a bot is held back because the person's own values got worse after it acted.
 */
import {
  assessWellbecoming, confirmDirectionHysteresis, DEFAULT_WELLBECOMING_OPTS, isForbiddenExportFieldName,
  type HysteresisState, type WellbecomingDirection, type WellbecomingObservation,
} from "./wellbecoming-core";

export type BotPace = "run" | "slow-down" | "pause";
export type PaceReason = "no-consent" | "not-worsening" | "mixed" | "worsening" | "worse-after-this-bot" | "too-little-history";

export interface BotPaceDecision {
  readonly botId: string;
  readonly pace: BotPace;
  readonly reason: PaceReason;
  readonly direction: WellbecomingDirection;
}

interface BotAction { readonly botId: string; readonly day: number; readonly before: number | null }

/** One person, on their own device. */
export interface HarnessState {
  readonly consent: boolean;
  readonly series: Readonly<Record<string, readonly WellbecomingObservation[]>>;
  readonly actions: readonly BotAction[];
  readonly trend: HysteresisState;
  /** Day of the last window that counted; a change other than to worsening needs two separate windows. */
  readonly windowDay: number | null;
  readonly lastDay: number;
}

export const DECISION_KEYS = ["botId", "direction", "pace", "reason"] as const;

const NO_TREND: HysteresisState = { confirmed: null, pending: null, count: 0 };
export const newHarness = (): HarnessState => ({ consent: false, series: {}, actions: [], trend: NO_TREND, windowDay: null, lastDay: 0 });

/** Withdrawing consent deletes what was recorded. */
export const setConsent = (s: HarnessState, consent: boolean): HarnessState => (consent ? { ...s, consent } : { ...newHarness(), lastDay: s.lastDay });

function onDay(s: HarnessState, day: number): void {
  if (!Number.isInteger(day) || day < s.lastDay) throw new Error(`day ${day} is before day ${s.lastDay}`);
}

/** `x` in permille, 0 to 1000. Without consent nothing is recorded. */
export function observe(s: HarnessState, dimension: string, day: number, x: number): HarnessState {
  onDay(s, day);
  if (!Number.isInteger(x) || x < 0 || x > 1000) throw new Error("x must be a whole number from 0 to 1000");
  if (!s.consent) return s;
  return { ...s, lastDay: day, series: { ...s.series, [dimension]: [...(s.series[dimension] ?? []), { day, x }] } };
}

const ownIndex = (s: HarnessState, day: number): number | null => assessWellbecoming(s.series, day).localIndexMilli;

/** Keeps the person's own value before the bot acted. */
export function recordBotAction(s: HarnessState, botId: string, day: number): HarnessState {
  onDay(s, day);
  if (!s.consent) return s;
  return { ...s, lastDay: day, actions: [...s.actions, { botId, day, before: ownIndex(s, day) }] };
}

/** One decision per asked bot, in the order asked. A person's direction is taken once per call. */
export function decidePace(s: HarnessState, day: number, botIds: readonly string[]): { state: HarnessState; decisions: BotPaceDecision[] } {
  onDay(s, day);
  if (!s.consent) return { state: s, decisions: botIds.map((botId) => ({ botId, pace: "pause", reason: "no-consent", direction: "insufficient-history" })) };
  const raw = assessWellbecoming(s.series, day).direction;
  const counts = raw === "worsening" || s.windowDay === null || day - s.windowDay >= DEFAULT_WELLBECOMING_OPTS.currentDays;
  const trend = counts ? confirmDirectionHysteresis(s.trend, raw) : s.trend;
  const state: HarnessState = { ...s, lastDay: day, trend, windowDay: counts ? day : s.windowDay };
  const direction = trend.confirmed ?? raw;
  const now = ownIndex(s, day);
  const from = day - DEFAULT_WELLBECOMING_OPTS.currentDays;
  const worseAfter = (botId: string): boolean => now !== null && s.actions.some((a) => a.botId === botId && a.day > from && a.before !== null && now < a.before);
  return {
    state,
    decisions: botIds.map((botId) => {
      const [pace, reason]: [BotPace, PaceReason] =
        direction === "worsening" ? (worseAfter(botId) ? ["pause", "worse-after-this-bot"] : ["slow-down", "worsening"])
        : direction === "mixed" ? ["slow-down", "mixed"]
        : direction === "insufficient-history" ? ["slow-down", "too-little-history"]
        : ["run", "not-worsening"];
      return { botId, pace, reason, direction };
    }),
  };
}

/** Empty when a decision has exactly the allowed keys and no number. */
export function decisionErrors(d: object): string[] {
  const e = Object.keys(d).filter((k) => !(DECISION_KEYS as readonly string[]).includes(k) || isForbiddenExportFieldName(k)).map((k) => `field ${k} is not allowed`);
  if (Object.values(d).some((v) => typeof v !== "string")) e.push("only words are allowed");
  return e;
}
