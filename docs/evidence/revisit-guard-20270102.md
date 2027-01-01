# Wave 2b: `unlogged` 再訪問バイアス遮断ガード・最小 UI フック 証跡（JUN-1901）

## 0. メタデータと境界

- **Linear / Bot Item**: `JUN-1901`（親 `JUN-1898`）, Bot Item `1848`
- **Handan Scope**: `codex:JUN-1901`
- **リポジトリ / ベースブランチ**: `network-awai/app-spirit` / `release/spirit-source` (`d312e703de8028cfa317cbbb4552dc265f88bb13`)
- **作業ブランチ**: `rd/wave2-revisit-guard-jun-1901`
- **参照根拠**: `JUN-1898 / app-spirit#4`（`unlogged` バイアスによる H0 95% CI 被覆率崩壊 `0.95 -> 0.000`、`pilot-6` `{1,2,3}d` の検出力低下 `0.000-0.403`）
- **生成日時 (UTC)**: `2027-01-01T22:57:26Z`
- **認識論・プライバシー境界**: `proposalOnly: true`, `grantsAuthority: false`, G2（端末内限定）・G3（非診断）・G8（群体比較なし）・G10（定義と実証の分離）・ADR-0093（秘密・PIIゼロ）を維持。既存の `computePlaceSpiritPersistence` 呼び出し元・オントロジースキーマ・Rust 側ゲートは無変更。

## 1. 実装内容

### 1.1 追加モジュール: `src/lib/revisit-tracking.ts`
- `RevisitLogStatus = "logged" | "controlled-zero" | "unlogged"` および `RevisitTrackedObservation` 型を定義。
- `validateH2RevisitLogging(observations, opts?)`（既定: `minDistinctLags = 3`, `minSpanDays = 30`）を実装し、以下を fail-closed で遮断:
  - `refused-unlogged-revisit`: `revisitLogStatus === "unlogged"`（または不正な実行時値）を含む場合
  - `refused-missing-revisit-count`: `logged` 指定で `revisitCount` が `null`・負数・非有限の場合
  - `refused-inconsistent-controlled-zero`: `controlled-zero` 指定で `revisitCount !== 0` の場合
  - `refused-insufficient-lag-count`: 異なる `elapsedDays` 種類数が `minDistinctLags` 未満
  - `refused-insufficient-lag-span`: 最大 `elapsedDays` スパンが `minSpanDays` 未満（`pilot-6` `{1,2,3}d` を遮断）
  - `refused-invalid-observation`: `observedRetention`（`0..1`）または `elapsedDays`（`>= 0`）が非有限・範囲外
- `computeSafePlacePersistence(input)` を追加し、`logged` / `controlled-zero`（`revisitCount === 0`）時は `computePlaceSpiritPersistence` と完全一致、`unlogged` や不整合時は `revisitCount = 0` への暗黙補完を行わず `{ status: "unidentifiable-unlogged-revisit", retention: null, warningJa }` を返却。

### 1.2 最小 UI フック: `src/components/SpiritApp.tsx`
- タブ「家・空間の記憶 (Spirit 残留)」(`places`) の `PlaceMemoryImprint` 記録フォームに、日本語 `revisitLogStatus` セレクタ（`logged` / `controlled-zero` / `unlogged`）と、`role="status"` の fail-closed H2 減衰推定可否バッジ・遮断理由一覧を追加。
- シードデータ（経過日数 `{1, 4, 18}` 日）では初期表示から `refused-insufficient-lag-span` を誠実に表示し、`unlogged` 切替時には即時 `refused-unlogged-revisit` と `0.95→0.000` 警告を表示。
- 個人の思い出記録（ジャーナル）自体は遮断せず、H2 減衰推定の可否判定のみを fail-closed で分離表示。

### 1.3 テスト: `src/test/revisit-tracking.test.ts`（12 テスト）
- 正例: `{1, 7, 30, 90}d` の `logged` / `controlled-zero` 混在で `eligible-for-h2-estimation`。
- 負例: `unlogged`、混在バッチ、`logged` の `null`/負数/`NaN`/`Infinity`、`controlled-zero` の非ゼロ/`null`/`NaN`、`pilot-6` `{1,2,3}d`、ラグ種類不足、範囲外/非有限値、空バッチ、不正区分文字列を全件正確な blocker コードで拒否確認。
- パリティ: `computeSafePlacePersistence` が `logged`/`controlled-zero` で本番関数と完全一致、`unlogged`/不整合で `null` 拒否を確認。
- UI テスト: タブ切替、`revisitLogStatus` 変更に伴う警告バッジ遷移を確認。

## 2. 検証結果

| 検証項目 | コマンド | 結果 |
|---|---|---|
| TypeScript 型検査 | `pnpm run check` | PASS (`exit=0`, `errors=0`) |
| Ontologic UI/UX Gate | `pnpm run uiux:gate` | PASS (`score=100/100`, `errors=0`, `warns=0`, `hooks=28`, `receipt=rcpt-uiux-dc2e99de937a`) |
| Vitest 全件 | `pnpm exec vitest run --testTimeout=30000 --hookTimeout=30000` | PASS (`6/6` files, `35/35` tests; 新規 `12` tests) |

※ 作業ツリー初回は `ontology/sdk/dist` 未生成のため `pnpm exec tsc --module NodeNext --target ES2022 --strict --skipLibCheck --declaration --outDir ontology/sdk/dist ontology/sdk/index.ts` で gitignored の `dist` をローカル生成後に実行。

## 3. ソース SHA-256

| ファイル | SHA-256 |
|---|---|
| `src/lib/revisit-tracking.ts` | `900212cbe5efb411ab0fc3c68d972520590b43f94113ed079ce9d8c05eb5816f` |
| `src/components/SpiritApp.tsx` | `c539b8867d6f9f74c01f8d9967cddd62c227058c5429b93fb606c1b14403c320` |
| `src/test/revisit-tracking.test.ts` | `45c3334575dd7eb6febe3635937324eba6f6bf86dacd793f96ec90573c2510eb` |
| `src/lib/spirit-physics-engine.ts` | `dee5d722247c9b9e2fc50b1c47eea1afdc0a5c4f1f7141877d0a6bc785709bf8` |
| `ontology/axioms.mts` | `38f13c0d2cda3a3a8360e6c88c8ffec31a856e1a42dc96837222dec49c67691f` |
