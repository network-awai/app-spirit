# `@osdk/react` × `deck.gl` 個人面・場の力 3D 可視化統合 証跡（JUN-1904）

## 0. メタデータと認識論的境界

- **Linear / Bot Item**: `JUN-1904`（親 `JUN-1898`）, Bot Item `1863`
- **Handan Scope**: `codex:JUN-1904`
- **リポジトリ / ベースブランチ**: `network-awai/app-spirit` / `release/spirit-source` (`1e83eb3`)
- **作業ブランチ**: `feat/spirit-osdk-deckgl-view`
- **生成日時 (UTC)**: `2027-01-02T03:26:23Z`
- **追加依存 (`react@18.3.1` 互換確認済)**:
  - `@deck.gl/core@9.4.2`
  - `@deck.gl/layers@9.4.2`
  - `@deck.gl/react@9.4.2`
- **パレット**: Ink & Washi academic monograph (`AWAI-4700`: `#faf8f4` / `#1c1b18` / `#c2410c` / `#334155` / `#15803d`)
- **境界遵守**:
  - **G2**: 端末内完結。`OrbitView` 採用でベースマップタイル・外部 CDN・ネットワーク呼び出しゼロ（`externalNetworkCalls: 0`, `basemapTilesUsed: 0`）。
  - **G3**: 非診断（臨床・ユング診断ラベルなし）。
  - **G8**: 群体順位・比較・パーセンタイルなし（`delta-vs-self` のみ）。
  - **G10**: `synthetic-preview / provisional-model-assumption-uncalibrated` 明示。カーネル距離・幾何正則化項・波振幅・`E(T)/E(0)` 比は物理エネルギー・熱量・超常的場ではない。
  - **ADR-0093**: N-1 封筒メタデータ（`n1-envelope-v1`, `AES-256-GCM`, `plaintextBytes: 0`）に生語彙を含めない。

## 1. 実装内容

### 1.1 `src/lib/spirit-deck-layers.ts`（純粋 TypeScript）
- **`buildPersonalInteriorDeckSpec`**: `SpiritNode`・`WellbecomingDimension`・`WellbecomingWindowAssessment` 行を受け取り、本番 **`computeSpiritManifold`** の実座標を使用（`spectralInit=true` & `globalField="shell"` では完全一致）。`σ` (`0.5/1.0/1.5/2.5`)、`spectralInit`、`globalField` (`none/shell/shell+radial/shell+radial+torus`) 切替に対応し、`ScatterplotLayer` / `LineLayer` / `TextLayer` 記述子、サマリー指標、`σ=1.0` 参照注記、`n1EnvelopeStatus`（`plaintextBytes: 0`）、8次元 `delta-vs-self` 一覧を返却。
- **`buildFieldForceDeckSpec`**: `DomesticPlace`・`PlaceMemoryImprint`・`PlaceResonanceLinkRecord` 行と `revisitLogStatus` を受け取り、`waves.mts` 互換重み（`language: 1.05`, `body: 0.84`, `context: 0.96`）で `5×4×3` ミニ格子の減衰リープフロッグ波伝播を実行。4 トポロジ（`hub-mediated` / `direct` / `triangle` / `disconnected`：`disconnected` は層間アーク 0）、Jury/スペクトル厳密安定性判定（`dt²·λmax < 4`）および Gershgorin 十分条件を算出。空間記憶 `R(t)` は **`computeSafePlacePersistence`** 経由で算出し、`unlogged` 時は朱色警告・`retention: null`（fail-closed）として遮断。
- **`instantiateDeckLayers`**: 記述子配列から実 `@deck.gl/layers` インスタンス（`PolygonLayer`, `LineLayer`, `ArcLayer`, `ScatterplotLayer`, `TextLayer`）を生成。
- **`projectOrbitIso` / `rgbaToCss`**: WebGL 非対応環境（jsdom / ヘッドレス等）向け等角 SVG フォールバック投影ヘルパー。

### 1.2 `src/components/SpiritDeckFieldView.tsx`
- `SpiritApp.tsx` の `@osdk/react` `useOsdkObjects(...)` クエリ結果のみを props として受領（生 `engine.getRows` / `fetchPage` ゼロ）。
- モード切替: **「個人面（感情テンセグリティ × 自己参照）」** / **「場の力（3層多層波 × 空間記憶 R(t)）」**。
- 個人面コントロール: `σ`・`spectralInit`・`globalField`・`n1-envelope-v1` バッジ・8次元自己差分リスト。
- 場の力コントロール: `topology`・`coupling`・`damping`・`dt` スライダ・Jury 安定性 `role="status"` バッジ（`安定` / `境界注意` / `発散警告`）・`revisitLogStatus` fail-closed 警告・`R(t)` 一覧テーブル。
- WebGL2/WebGL 利用可能時は `<DeckGL views={OrbitView} ... />` を描画、非対応時は **`WebGL 非対応環境のため等角 SVG フォールバック表示中`** を明示した対話型等角 SVG へフォールバック。

### 1.3 `src/components/SpiritApp.tsx` & `src/styles/spirit-theme.css`
- 既存 5 タブ・`JUN-1901` `revisitLogStatus` フック・キーボードナビを完全保持したまま、第 6 タブ **`deck`（個人面×場の力 (deck.gl)）** を追加。
- `spirit-theme.css` 末尾に Ink & Washi スコープスタイルを追加。

### 1.4 `src/test/spirit-deck-field-view.test.tsx`（新規 7 テスト）
- `buildPersonalInteriorDeckSpec` の実 `computeSpiritManifold` 座標一致、`σ=0.5/1.0/2.5` 挙動、`globalField` 切替、`n1-envelope-v1` `plaintextBytes === 0`、G8 禁止語排除を検証。
- `buildFieldForceDeckSpec` の 4 トポロジ（`disconnected` で arc=0）、`dt=0.95` の `unstable-blowup` 検出、`unlogged` 時の `retention: null` fail-closed、`controlled-zero` の算出を検証。
- `instantiateDeckLayers` で全 5 種の `@deck.gl/layers` インスタンス生成を確認。
- jsdom での SVG フォールバック、モード切替、コントロール更新、`role="status"`、`fetch` ゼロ呼び出しを検証。

## 2. 検証結果

| 検証項目 | コマンド | 結果 |
|---|---|---|
| TypeScript 型検査 | `pnpm run check` | PASS (`exit=0`, `errors=0`) |
| Ontologic UI/UX Gate | `pnpm run uiux:gate` | PASS (`score=100/100`, `errors=0`, `warns=0`, `hooks=28`, `receipt=rcpt-uiux-dc2e99de937a`) |
| Vitest 全件 | `pnpm exec vitest run --testTimeout=30000 --hookTimeout=30000` | PASS (`7/7` files, `42/42` tests; 新規 `7` tests) |
| Vite 本番ビルド | `pnpm run build` | PASS (`exit=0`, `vite v6.4.6`, `2.47s`, `index-C1IqRiP9.js 2,014.65 kB / gzip 508.39 kB`, `index-DtgJ-PYt.css 296.67 kB / gzip 39.98 kB`, `webgl-CQTfn-dc.js 18.97 kB / gzip 6.62 kB`) |

## 3. ソース SHA-256

| ファイル | SHA-256 |
|---|---|
| `package.json` | `bec22082af73933d69959734e165400cfc6012bc9fe6f1c35e1ce869acce73dd` |
| `src/lib/spirit-deck-layers.ts` | `794f4e1ad81ad6b5ad5304ad47e4d4a7f87c292fcb0d6b9cf19341d4fc69bb93` |
| `src/components/SpiritDeckFieldView.tsx` | `8022001331d2c8c6011311944426d420dfaa90a45bd82020cf5c9bd85fc81dc1` |
| `src/components/SpiritApp.tsx` | `5c184832be6a319de01dfcd6191f517edf91e3c77d3dcf6dc258b2d6ed026f3b` |
| `src/styles/spirit-theme.css` | `aa717d7ad5a156c1def0b948df07a12fb74d8edeb58fd2d728b4b8e4a3ef2753` |
| `src/test/spirit-deck-field-view.test.tsx` | `c5af1ebf26ee764e45535cad2ce3ffc9339912e8a88a176b216648fa46f03ddc` |
| `src/test/spirit-ui.test.tsx` | `82c6155be2bcc90b96ef0245352265b5be8cddd6eb013c31bad0140c28de60b7` |
