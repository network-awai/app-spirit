# Awai Spirit (`network-awai/app-spirit`)

**Awai OS / Itonami App + 研究基盤**: *Spirit in Physics*（感情カーネル・スペクトル埋込・テンセグリティ 3D 可視化）× *Well-becoming*（SAMHSA 8 次元 + ADR `2611071400` 自己参照整数コア）× *OSDK 整えコンテキスト* × *家・空間の記憶と Spirit 残留モデル*（`.mts` 正本記録）。

## 主な構成

- `ontology/axioms.mts` — オーナー指針 **「家には思い出がつく、spirit が残りやすい」** (`HOME_MEMORY_SPIRIT_PERSISTENCE_AXIOM`) と研究プログラム仕様の `.mts` 正本
- `ontology/ontology.mts` — Palantir OSDK (`@osdk/maker@0.95.0`) 定義（12 Object Types / 14 Link Types / 15 Actions）
- `src/lib/wellbecoming-core.ts` — `awai-os/dapps/wellbecoming/src/wellbecoming/core.cljc` と整数計算レベルで一致する自己参照 milli-z・ヒステリシス・G8 輸出検証エンジン
- `src/lib/spirit-physics-engine.ts` — 10D 感情カーネル RBF、正規化ラプラシアン、片側バネ・テンセグリティ緩和、空間記憶減衰モデル
- `src/lib/semantic-ui-bridge.ts` / `src-tauri/src/gate.rs` — G2（端末外個人データ遮断）、G3（非診断）、G8（群体比較禁止）、G10（認識論的境界）の二層強制ガード

## ローカル実行・検証（21mbp / pnpm + Node 24）

```sh
pnpm install --prefer-offline
pnpm run osdk:all
pnpm run check
pnpm test
pnpm run build
```

## プライバシー・認識論的保証

1. **端末内限定 (G2)**: 個人観測、評価、Spirit ノード/多様体、家・空間記憶、共鳴リンク、整えコンテキスト (`deviceOnlyFlag=true`) は TypeScript・Rust 両層で `127.0.0.1:8788` loopback 送信を fail-closed 遮断します。
2. **群体比較禁止 (G8)・非診断 (G3)**: 基準は本人の過去のみ（`delta-vs-self`）。順位・偏差値・合算スコア・医療診断・処方は禁止されています。
3. **定義と検証の分離 (G10)**: 合成検証済みコードと未実施の人間対象 N-of-1 実験を常に区別します。

## ライセンス

Awai Network LLC が AGPL-3.0-or-later で提供します。Apache-2.0 の移植部分は [NOTICE](NOTICE) を参照してください。
