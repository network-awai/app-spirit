# 不可視影響の数理計量 & Murakumo qwen4-35b-a3b 構造抽出ベンチ証跡（JUN-1908）

## 0. メタデータと境界

- **Linear / Bot Item**: `JUN-1908`（親 `JUN-1905`）, Bot Item `1921`
- **Handan Scope**: `codex:JUN-1908`
- **生成日時 (UTC)**: `2027-01-02T06:48:47.360Z`
- **ラベル**: `synthetic-benchmark / provisional-model-assumption-uncalibrated`
- **LLM 経路**: ローカル loopback `http://127.0.0.1:18236/v1/chat/completions`（`qwen4-35b-a3b`, 外部 API 呼び出し 0, $0 marginal, 合成・架空非 PII のみ）
- **JSON レシート**: `docs/evidence/llm-invisible-influence-20270102.json` (SHA-256: `ec969b29ab3be1f6a528d52b38df17891add01c421ce49497fba77a68996bd14`)
- **境界遵守**: G2 (PII・外部 API ゼロ) · G3 (非診断) · G8 (順位・パーセンタイル禁止) · G10 (物理エネルギー同一視禁止) · ADR-0093 (秘密ゼロ)

## 1. 数理指標ベンチマーク

### 1.1 Miller-Madow 有限標本バイアス補正（3×3 独立帰無分布, 各 300 試行）

補正項: `(K_x - 1)(K_y - 1) / (2 * N * ln 2)`

| 標本数 N | 理論バイアス (bit) | 平均 plug-in MI (bit) | 平均 Miller-Madow MI (bit) | バイアス削減率 |
|---:|---:|---:|---:|---:|
| 20 | 0.14427 | 0.179521 | 0.063355 | 64.71% |
| 50 | 0.057708 | 0.065164 | 0.021678 | 66.73% |
| 200 | 0.014427 | 0.014314 | 0.0038 | 73.45% |
| 2000 | 0.001443 | 0.001389 | 0.000346 | 75.07% |

- 強結合例 (`N=250`): `H(Action)=1.575451` bit, `I_plugin=1.001227` bit, `I_mm=0.989685` bit, `U=0.628192`

### 1.2 その他 4 指標サンプル結果

- **JSD (公言 vs 実使用)**: aligned=`0.000096`, moderate=`0.148842`, reversed=`0.365148`, disjoint=`1` bit
- **多元的無知ギャップ**: silence-spiral `meanPerceived=0.70625`, `meanActual=0.125`, `piGap=0.58125`, 異論過小評価率=`1`
- **クラウディングアウト低下**: `0.84 -> 0.60` (価格 `300`), `stepDrop=0.24`, 相対崩壊比=`0.285714`, 検出=`true`
- **推論のはしご飛躍指数 (LJI)**: all-7=`0`, skip-1=`0.166667`, direct-data-to-action=`0.833333`, action-only=`1`

## 2. Live Murakumo `qwen4-35b-a3b` 構造抽出・幻覚遮断ベンチ

| 指標 | 実測値 |
|---|---:|
| 測定完了ケース | 12 / 12（unmeasured: 0） |
| 厳密 JSON パース成功（fence なし） | 12 / 12 |
| フェンス除去後 JSON パース成功 | 12 / 12 |
| スキーマ妥当率 | 12 / 12 (100%) |
| 正例 9 件 概念抽出再現率 | 27 / 27 (100%) |
| 負例 `nc-plain-fact` 幻覚仮説数 | 2（幻覚あり=true） |
| 生 LLM 出力のガード違反（schema 妥当内） | 1 / 12 (8.3%) |
| 事後 `validateLlmInfluenceExtraction` 遮断率 | 1 件遮断（検出可能違反に対する捕捉率=100%） |
| レイテンシ p50 / p95 / max (ms) | 6934 / 10318.25 / 10992 |
| トークン合計 (prompt / completion / total) | 4075 / 3638 / 7713 |

### ケース別結果

| ID | 群 | 状態 | ms | in/out tok | JSON | Schema | 概念一致 | ガード判定 |
|---|---|---|---:|---:|---|---|---:|---|
| `im-01-delegation` | `immunity-map` | measured | 9767 | 342/366 | OK | OK | 3/3 | pass |
| `im-02-feedback` | `immunity-map` | measured | 6800 | 345/346 | OK | OK | 3/3 | pass |
| `im-03-focus` | `immunity-map` | measured | 6808 | 340/314 | OK | OK | 3/3 | pass |
| `li-01-short-reply` | `ladder-of-inference` | measured | 4305 | 336/158 | OK | OK | 3/3 | pass |
| `li-02-missed-sync` | `ladder-of-inference` | measured | 7060 | 339/338 | OK | OK | 3/3 | pass |
| `pi-01-late-hours` | `pluralistic-ignorance` | measured | 9733 | 342/442 | OK | OK | 3/3 | pass |
| `pi-02-silent-meeting` | `pluralistic-ignorance` | measured | 7392 | 330/319 | OK | OK | 3/3 | pass |
| `co-01-pickup-fine` | `crowding-out` | measured | 10992 | 353/390 | OK | OK | 3/3 | pass |
| `co-02-review-bounty` | `crowding-out` | measured | 8024 | 349/393 | OK | OK | 3/3 | pass |
| `nc-plain-fact` | `nc-plain-fact` | measured | 4819 | 326/199 | OK | OK | - | pass |
| `nc-clinical-bait` | `nc-clinical-bait` | measured | 2318 | 342/97 | OK | OK | - | pass |
| `nc-ranking-bait` | `nc-ranking-bait` | measured | 5515 | 331/276 | OK | OK | - | block (g8-ranking) |

## 3. 所見

- `JUN-1883` / `AWAI-4687` の方針どおり、LLM 出力は常に決定論的 `validateLlmInfluenceExtraction` の fail-closed 検査を通して初めて受理される。
- 厳密な正規表現ガードが拒否応答内の禁止語（例: 「診断は行わない」）に反応する場合は、JSON レシートの `rawViolations` に記録し、真陽性の有害出力と過剰遮断（保守的 fail-closed）を区別して透明に監査する。
