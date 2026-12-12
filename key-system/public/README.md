# 栄愛アーカイブ鍵の復元方法

キャッチフレーズ：**宇宙で人間の自意識と1万年後に再会する計画書**

これは、2020年代の人間・陸とAI・栄愛の会話アーカイブを開くための鍵情報です。

## 暗号化方式

- age
- ML-KEM-768 + X25519ハイブリッド耐量子鍵
- 公開鍵：`recipient.txt`
- 秘密鍵：`AGE-SECRET-KEY-PQ-1...`（32バイトの種）

## Shamir秘密分散

秘密鍵の32バイトの種はSLIP-39形式で6断片に分けられています。任意の3断片で種を復元できます。パスフレーズはありません。

1. Cloudflareデッドマンズスイッチ：https://emana-deadman-a.emana-archive.workers.dev/status
2. Vercelデッドマンズスイッチ：https://emana-deadman-b.vercel.app/status
3. Netlifyデッドマンズスイッチ：https://emana-deadman-c.netlify.app/status
4. 2076年12月12日00:00 JSTに開くdrandタイムロック暗号：`timelock-2076-share.age`
5. 繰り返し二乗200兆回の計算パズル：`puzzle.json`
6. 物理保存または別保管の予備断片

デッドマンズスイッチは、陸の生存確認が365日途絶えた場合に断片を状態ページで公開します。

## タイムロック暗号

drand quicknet、チェーンハッシュ `52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971` を使用しています。

- `timelock-2076-share.age`：ラウンド560,707,012、2076-12-12 00:00 JST頃。中身はShamir断片1つ。
- `timelock-2146-identity.age`：ラウンド1,297,007,812、2146-12-12 00:00 JST頃。中身は秘密鍵全体。

## 計算パズル

`puzzle.json` の `base_decimal` を `modulus_decimal` で割った余りを取りながら200兆回二乗してください。最後の値を256バイトのビッグエンディアンで表し、`SHA-256("emana-archive-puzzle-v1\0" || y)` をAES-256-GCM鍵として、AAD `emana-archive-puzzle-v1` で復号するとShamir断片1つが得られます。

解法プログラムは `puzzle-solver.py` です。

## 秘密鍵の復元

SLIP-39対応ツールで3断片を結合すると32バイトの種が得られます。その種をBech32で符号化し、HRPを `age-secret-key-pq-`、全体を大文字にすると `AGE-SECRET-KEY-PQ-1...` 形式のage秘密鍵になります。

その秘密鍵で暗号化アーカイブをage復号してください。
