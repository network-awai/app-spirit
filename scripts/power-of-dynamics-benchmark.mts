/**
 * Reproducible headless benchmark & receipt generator for Wave 5a:
 * Power of Dynamics (JUN-1905 / parent JUN-1904 / JUN-1898 / JUN-1876 / JUN-1250).
 *
 * Run via:
 *   node scripts/power-of-dynamics-benchmark.mts
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DYNAMICS_EPISTEMIC_LABEL,
  DYNAMICS_NON_PHYSICAL_NOTICE_JA,
  JUN_1905_EVIDENCE_REF,
  computeAgencyFieldPhaseMap,
  computeDelayedFeedbackMap,
  computeHysteresisAndTipping,
  computeInterventionLeverage,
  computeMultiscaleRecovery,
} from "../src/lib/power-of-dynamics.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, "..");
const evidenceDir = join(repoRoot, "docs", "evidence");
const outJsonPath = join(evidenceDir, "power-of-dynamics-20270102.json");
const outMdPath = join(evidenceDir, "power-of-dynamics-20270102.md");

function sha256File(absPath: string): string {
  return createHash("sha256").update(readFileSync(absPath)).digest("hex");
}

function run(): void {
  const generatedAt = new Date().toISOString();

  const phaseMap = computeAgencyFieldPhaseMap({
    focal: { alpha: 1.0, coupling: 0.8, placeMemoryR: 0.45, beta: 1.0 },
  });
  const hysteresis = computeHysteresisAndTipping({ seed: 20270102 });
  const feedbackMap = computeDelayedFeedbackMap({ dampingA: 0.25 });
  const recovery = computeMultiscaleRecovery({
    revisitLogStatus: "logged",
    revisitCount: 2,
    horizonDays: 90,
  });
  const recoveryUnlogged = computeMultiscaleRecovery({
    revisitLogStatus: "unlogged",
  });
  const leverage = computeInterventionLeverage();

  const payload = {
    schemaVersion: "power-of-dynamics-receipt-v1",
    evidenceRef: JUN_1905_EVIDENCE_REF,
    generatedAt,
    epistemicLabel: DYNAMICS_EPISTEMIC_LABEL,
    nonPhysicalNoticeJa: DYNAMICS_NON_PHYSICAL_NOTICE_JA,
    externalNetworkCalls: 0,
    basemapTilesUsed: 0,
    analyses: {
      agencyFieldPhaseMap: {
        equation: phaseMap.equation,
        thresholds: phaseMap.thresholds,
        totalCells: phaseMap.cells.length,
        regimeCounts: phaseMap.regimeCounts,
        regimeShares: phaseMap.regimeShares,
        minD: phaseMap.minD,
        maxD: phaseMap.maxD,
        meanD: phaseMap.meanD,
        focalPoint: phaseMap.focalPoint,
      },
      doubleWellHysteresisAndCsd: {
        equation: hysteresis.equation,
        potentialEquation: hysteresis.potentialEquation,
        seed: hysteresis.seed,
        dt: hysteresis.dt,
        sigma: hysteresis.sigma,
        theoreticalTippingH: hysteresis.theoreticalTippingH,
        theoreticalTippingU: hysteresis.theoreticalTippingU,
        hJumpForward: hysteresis.hJumpForward,
        hJumpBackward: hysteresis.hJumpBackward,
        hysteresisArea: hysteresis.hysteresisArea,
        criticalSlowingDownForward: hysteresis.criticalSlowingDownForward,
        criticalSlowingDownBackward: hysteresis.criticalSlowingDownBackward,
      },
      delayedFeedbackStability: {
        equation: feedbackMap.equation,
        characteristicPolynomial: feedbackMap.characteristicPolynomial,
        dampingA: feedbackMap.dampingA,
        heuristicRule: feedbackMap.heuristicRule,
        counts: feedbackMap.counts,
        falseSafeCells: feedbackMap.falseSafeCells,
        conservativeSafeCells: feedbackMap.conservativeSafeCells,
        boundaryCounterexamples: feedbackMap.boundaryCounterexamples,
        honestFindingJa: feedbackMap.honestFindingJa,
      },
      multiscaleRecovery: {
        logged: {
          horizonDays: recovery.horizonDays,
          profiles: recovery.profiles.map((p) => ({
            profile: p.profile,
            status: p.status,
            lambdaPerDay: p.lambdaPerDay,
            slowRetentionAtHorizon: p.slowRetentionAtHorizon,
            slowExponentialTermHalfLifeDays: p.slowExponentialTermHalfLifeDays,
            recoveryHalfLifeDays: p.recoveryHalfLifeDays,
            basinDepthProxy: p.basinDepthProxy,
          })),
          livedHomeVsTransientSummary: recovery.livedHomeVsTransientSummary,
        },
        unloggedGuardStatuses: recoveryUnlogged.profiles.map((p) => ({
          profile: p.profile,
          status: p.status,
        })),
      },
      interventionLeverage: {
        outcomeEquation: leverage.outcomeEquation,
        individualDominated: {
          dominanceRatio: leverage.individualDominated.dominanceRatio,
          dominanceRegime: leverage.individualDominated.dominanceRegime,
          topLever: leverage.individualDominated.topLever,
          individualAlphaAbs: leverage.individualDominated.individualAlphaAbs,
          fieldCouplingAbs: leverage.individualDominated.fieldCouplingAbs,
          fieldBeatsIndividual: leverage.individualDominated.fieldBeatsIndividual,
          levers: leverage.individualDominated.levers,
        },
        fieldCaptured: {
          dominanceRatio: leverage.fieldCaptured.dominanceRatio,
          dominanceRegime: leverage.fieldCaptured.dominanceRegime,
          topLever: leverage.fieldCaptured.topLever,
          individualAlphaAbs: leverage.fieldCaptured.individualAlphaAbs,
          fieldCouplingAbs: leverage.fieldCaptured.fieldCouplingAbs,
          fieldBeatsIndividual: leverage.fieldCaptured.fieldBeatsIndividual,
          levers: leverage.fieldCaptured.levers,
        },
      },
    },
    sourceSha256: {
      "src/lib/power-of-dynamics.ts": sha256File(join(repoRoot, "src/lib/power-of-dynamics.ts")),
      "src/lib/spirit-deck-layers.ts": sha256File(join(repoRoot, "src/lib/spirit-deck-layers.ts")),
      "src/components/SpiritDeckFieldView.tsx": sha256File(
        join(repoRoot, "src/components/SpiritDeckFieldView.tsx"),
      ),
      "src/styles/spirit-theme.css": sha256File(join(repoRoot, "src/styles/spirit-theme.css")),
      "src/test/power-of-dynamics.test.ts": sha256File(
        join(repoRoot, "src/test/power-of-dynamics.test.ts"),
      ),
    },
  };

  mkdirSync(evidenceDir, { recursive: true });
  const jsonText = JSON.stringify(payload, null, 2) + "\n";
  writeFileSync(outJsonPath, jsonText, "utf8");
  const jsonSha256 = createHash("sha256").update(jsonText).digest("hex");

  const homeProf = recovery.profiles.find((p) => p.profile === "lived-home")!;
  const transProf = recovery.profiles.find((p) => p.profile === "transient")!;

  const mdLines = [
    "# Power of Dynamics（個人×場 結合力学系 & deck.gl 3D 第3モード）証跡（JUN-1905）",
    "",
    "## 0. メタデータと認識論的境界",
    "",
    `- **Linear / Bot Item**: \`JUN-1905\`（親 \`JUN-1904\` / \`JUN-1898\`）, Bot Item \`1865\``,
    `- **Handan Scope**: \`codex:JUN-1905\``,
    `- **生成日時 (UTC)**: \`${generatedAt}\``,
    `- **ラベル**: \`${DYNAMICS_EPISTEMIC_LABEL}\``,
    `- **JSON レシート**: \`docs/evidence/power-of-dynamics-20270102.json\` (SHA-256: \`${jsonSha256}\`)`,
    `- **境界遵守**: G2 (外部通信 0 / ベースマップタイル 0) · G3 (非診断) · G8 (\`delta-vs-self\` のみ、群体順位なし) · G10 (物理エネルギー・熱量同一視なし) · ADR-0093 (秘密・PII ゼロ)`,
    "",
    "## 1. 個人×場 支配相図 (`computeAgencyFieldPhaseMap`)",
    "",
    `式: \`${phaseMap.equation}\`（5×5×3 = ${phaseMap.cells.length} セル）`,
    "",
    "| レジーム | 定義 | セル数 | 比率 |",
    "|---|---|---:|---:|",
    `| \`individual-dominated\` | \`D >= 0.65\` | ${phaseMap.regimeCounts["individual-dominated"]} | ${(phaseMap.regimeShares["individual-dominated"] * 100).toFixed(1)}% |`,
    `| \`co-resonant\` | \`0.35 < D < 0.65\` | ${phaseMap.regimeCounts["co-resonant"]} | ${(phaseMap.regimeShares["co-resonant"] * 100).toFixed(1)}% |`,
    `| \`field-captured\` | \`D <= 0.35\` | ${phaseMap.regimeCounts["field-captured"]} | ${(phaseMap.regimeShares["field-captured"] * 100).toFixed(1)}% |`,
    "",
    `- \`D\` 範囲: \`[${phaseMap.minD.toFixed(4)}, ${phaseMap.maxD.toFixed(4)}]\`, 平均 \`${phaseMap.meanD.toFixed(4)}\``,
    "",
    "## 2. 二重井戸ヒステリシス & 臨界減速 (`computeHysteresisAndTipping`)",
    "",
    `- 式: \`${hysteresis.equation}\` / \`${hysteresis.potentialEquation}\``,
    `- 理論転移閾値: \`h_c = ${hysteresis.theoreticalTippingH.toFixed(6)}\` (\`u_c = ${hysteresis.theoreticalTippingU.toFixed(6)}\`)`,
    `- 前進跳躍点: \`${hysteresis.hJumpForward}\` / 後退跳躍点: \`${hysteresis.hJumpBackward}\``,
    `- ヒステリシス面積: \`${hysteresis.hysteresisArea.toFixed(6)}\``,
    `- 臨界減速 (前進): 分散比 \`${hysteresis.criticalSlowingDownForward.varianceRatio}x\`, \`Δρ₁ = ${hysteresis.criticalSlowingDownForward.lag1Delta}\`, 検出=\`${hysteresis.criticalSlowingDownForward.csdDetected}\``,
    `- 臨界減速 (後退): 分散比 \`${hysteresis.criticalSlowingDownBackward.varianceRatio}x\`, \`Δρ₁ = ${hysteresis.criticalSlowingDownBackward.lag1Delta}\`, 検出=\`${hysteresis.criticalSlowingDownBackward.csdDetected}\``,
    "",
    "## 3. 遅延負帰還安定性 vs `JUN-1250` (`computeDelayedFeedbackMap`)",
    "",
    `- 式: \`${feedbackMap.equation}\` (\`a = ${feedbackMap.dampingA}\`, 6×6 = ${feedbackMap.counts.total} セル)`,
    `- 一致: **${feedbackMap.counts.agreement}/${feedbackMap.counts.total}** (${(feedbackMap.counts.agreementRate * 100).toFixed(1)}%) / \`false-safe\`: **${feedbackMap.counts.falseSafe}** / \`conservative-safe\`: **${feedbackMap.counts.conservativeSafe}**`,
    `- 正直な所見: ${feedbackMap.honestFindingJa}`,
    "",
    "| グリッド外反例 | `delay` | `gain` | `a` | `d*K` | `JUN-1250` | `|z_max|` | 実態 | 区分 |",
    "|---|---:|---:|---:|---:|---|---:|---|---|",
    ...feedbackMap.boundaryCounterexamples.map(
      (c, idx) =>
        `| #${idx + 1} | ${c.delay} | ${c.gain} | ${c.dampingA} | ${c.delayTimesGain} | ${c.jun1250HeuristicSafe ? "safe" : "warn"} | ${c.spectralRadius.toFixed(4)} | ${c.exactStable ? "stable" : "unstable"} | \`${c.comparison}\` |`,
    ),
    "",
    "## 4. 多尺度回復時間 (`computeMultiscaleRecovery`)",
    "",
    "| プロファイル | 状態 | `λ (/d)` | 90日時点 `R(90)` | 回復半減期 (model d) | 盆地深度 proxy |",
    "|---|---|---:|---:|---:|---:|",
    `| \`lived-home\` | \`${homeProf.status}\` | ${homeProf.lambdaPerDay} | ${homeProf.slowRetentionAtHorizon} | ${homeProf.recoveryHalfLifeDays} | ${homeProf.basinDepthProxy} |`,
    `| \`transient\` | \`${transProf.status}\` | ${transProf.lambdaPerDay} | ${transProf.slowRetentionAtHorizon} | ${transProf.recoveryHalfLifeDays} | ${transProf.basinDepthProxy} |`,
    `| \`unlogged-revisit\` | \`unidentifiable-unlogged-revisit\` | null | null | null | null |`,
    "",
    "## 5. 介入レバレッジ行列 (`computeInterventionLeverage`)",
    "",
    `- \`individual-dominated\` (\`D = ${leverage.individualDominated.dominanceRatio.toFixed(3)}\`): 最上位 **${leverage.individualDominated.topLever.labelJa}** (\`${leverage.individualDominated.topLever.sensitivity}\`), \`|α|=${leverage.individualDominated.individualAlphaAbs}\` vs \`|c|=${leverage.individualDominated.fieldCouplingAbs}\``,
    `- \`field-captured\` (\`D = ${leverage.fieldCaptured.dominanceRatio.toFixed(3)}\`): 最上位 **${leverage.fieldCaptured.topLever.labelJa}** (\`${leverage.fieldCaptured.topLever.sensitivity}\`), \`|α|=${leverage.fieldCaptured.individualAlphaAbs}\` vs \`|c|=${leverage.fieldCaptured.fieldCouplingAbs}\`, \`fieldBeatsIndividual=${leverage.fieldCaptured.fieldBeatsIndividual}\``,
    "",
    "| 順位 | `individual-dominated` レバー | 感度 | `field-captured` レバー | 感度 |",
    "|---:|---|---:|---|---:|",
    ...Array.from({ length: 5 }, (_, i) => {
      const ind = leverage.individualDominated.levers[i];
      const fld = leverage.fieldCaptured.levers[i];
      return `| ${i + 1} | ${ind.labelJa} | \`${ind.sensitivity}\` | ${fld.labelJa} | \`${fld.sensitivity}\` |`;
    }),
    "",
  ];

  writeFileSync(outMdPath, mdLines.join("\n"), "utf8");
  const mdSha256 = sha256File(outMdPath);

  console.log(
    JSON.stringify(
      {
        status: "ok",
        jsonPath: outJsonPath,
        jsonSha256,
        mdPath: outMdPath,
        mdSha256,
        regimeCounts: phaseMap.regimeCounts,
        hysteresis: {
          theoreticalTippingH: hysteresis.theoreticalTippingH,
          hJumpForward: hysteresis.hJumpForward,
          hJumpBackward: hysteresis.hJumpBackward,
          hysteresisArea: hysteresis.hysteresisArea,
          csdForward: hysteresis.criticalSlowingDownForward.csdDetected,
          csdBackward: hysteresis.criticalSlowingDownBackward.csdDetected,
        },
        feedbackCounts: feedbackMap.counts,
        fieldCapturedTopLever: leverage.fieldCaptured.topLever.leverId,
        fieldCapturedBeatsAlpha:
          leverage.fieldCaptured.fieldCouplingAbs > leverage.fieldCaptured.individualAlphaAbs,
        individualDominatedTopLever: leverage.individualDominated.topLever.leverId,
      },
      null,
      2,
    ),
  );
}

run();
