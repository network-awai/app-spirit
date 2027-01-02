# Power of Dynamics（個人×場 結合力学系 & deck.gl 3D 第3モード）証跡（JUN-1905）

## 0. メタデータと認識論的境界

- **Linear / Bot Item**: `JUN-1905`（親 `JUN-1904` / `JUN-1898`）, Bot Item `1865`
- **Handan Scope**: `codex:JUN-1905`
- **生成日時 (UTC)**: `2027-01-02T06:10:46.942Z`
- **ラベル**: `synthetic-benchmark / provisional-model-assumption-uncalibrated`
- **JSON レシート**: `docs/evidence/power-of-dynamics-20270102.json` (SHA-256: `f684fea420dc727531009ebadb414877a9ccdab572b6af4386fa349acbca42a7`)
- **境界遵守**: G2 (外部通信 0 / ベースマップタイル 0) · G3 (非診断) · G8 (`delta-vs-self` のみ、群体順位なし) · G10 (物理エネルギー・熱量同一視なし) · ADR-0093 (秘密・PII ゼロ)

## 1. 個人×場 支配相図 (`computeAgencyFieldPhaseMap`)

式: `du/dt = -alpha*(u - u0) + beta*c*(1 + R)*(F - u); D = alpha / (alpha + beta*c*(1 + R)) (beta=1 default)`（5×5×3 = 75 セル）

| レジーム | 定義 | セル数 | 比率 |
|---|---|---:|---:|
| `individual-dominated` | `D >= 0.65` | 23 | 30.7% |
| `co-resonant` | `0.35 < D < 0.65` | 25 | 33.3% |
| `field-captured` | `D <= 0.35` | 27 | 36.0% |

- `D` 範囲: `[0.0468, 0.9615]`, 平均 `0.4845`

## 2. 二重井戸ヒステリシス & 臨界減速 (`computeHysteresisAndTipping`)

- 式: `du/dt = -(u^3 - u - h(t)) + sigma * eta(t)` / `V(u, h) = 0.25*u^4 - 0.5*u^2 - h*u`
- 理論転移閾値: `h_c = 0.384900` (`u_c = 0.577350`)
- 前進跳躍点: `0.4` / 後退跳躍点: `-0.4`
- ヒステリシス面積: `1.529177`
- 臨界減速 (前進): 分散比 `11.0472x`, `Δρ₁ = 0.1034`, 検出=`true`
- 臨界減速 (後退): 分散比 `3.677x`, `Δρ₁ = 0.1446`, 検出=`true`

## 3. 遅延負帰還安定性 vs `JUN-1250` (`computeDelayedFeedbackMap`)

- 式: `x(t+1) = (1 - a) * x(t) - gain * x(t - delay)` (`a = 0.25`, 6×6 = 36 セル)
- 一致: **30/36** (83.3%) / `false-safe`: **0** / `conservative-safe`: **6**
- 正直な所見: 既定グリッド (a=0.25, K∈[0.1..1.0]) では一致 30/36、conservative-safe 6 件、false-safe 0 件。ただしグリッド外 (delay=0, K>=1.75 の過剰補正や負減衰 a<0) では delay*gain < 1.0 でも発散する false-safe が成立するため、スペクトル半径 |z_max| < 1 検証が必須。

| グリッド外反例 | `delay` | `gain` | `a` | `d*K` | `JUN-1250` | `|z_max|` | 実態 | 区分 |
|---|---:|---:|---:|---:|---|---:|---|---|
| #1 | 0 | 1.85 | 0.25 | 0 | safe | 1.1000 | unstable | `false-safe` |
| #2 | 2 | 0.05 | -0.1 | 0.1 | safe | 1.0551 | unstable | `false-safe` |

## 4. 多尺度回復時間 (`computeMultiscaleRecovery`)

| プロファイル | 状態 | `λ (/d)` | 90日時点 `R(90)` | 回復半減期 (model d) | 盆地深度 proxy |
|---|---|---:|---:|---:|---:|
| `lived-home` | `computed` | 0.0012 | 0.788039 | 1.0275 | 0.603121 |
| `transient` | `computed` | 0.045 | 0.101478 | 1.8956 | 0.201386 |
| `unlogged-revisit` | `unidentifiable-unlogged-revisit` | null | null | null | null |

## 5. 介入レバレッジ行列 (`computeInterventionLeverage`)

- `individual-dominated` (`D = 0.794`): 最上位 **(d) フィードバック遅延 τ** (`-0.085033`), `|α|=0.06553` vs `|c|=0.06553`
- `field-captured` (`D = 0.118`): 最上位 **(b) 場結合 c** (`-0.10372`), `|α|=0.049877` vs `|c|=0.10372`, `fieldBeatsIndividual=true`

| 順位 | `individual-dominated` レバー | 感度 | `field-captured` レバー | 感度 |
|---:|---|---:|---|---:|
| 1 | (d) フィードバック遅延 τ | `-0.085033` | (b) 場結合 c | `-0.10372` |
| 2 | (a) 個人復元力 α | `0.06553` | (d) フィードバック遅延 τ | `-0.060962` |
| 3 | (b) 場結合 c | `-0.06553` | (a) 個人復元力 α | `0.049877` |
| 4 | (c) 減衰 γ | `0.014298` | (c) 減衰 γ | `0.017046` |
| 5 | (e) 空間記憶 再訪問ログ | `0.006481` | (e) 空間記憶 再訪問ログ | `0.004622` |
