# デッドマンズスイッチA（Cloudflare）

- Worker：`emana-deadman-a`
- URL：https://emana-deadman-a.emana-archive.workers.dev/status
- KV：`emana-deadman-a-state`
- Cron：毎日03:17 UTC
- 現在のモード：dummy
- 現在の断片：ダミー。本番断片は未配置。
- 生存確認：`POST /heartbeat`、Bearerトークン必須。トークンはこのリポジトリへ書かない。
- 無反応365日で `released=true` になり、`/status` で断片を表示する。

本番化前に、断片を指定公開先へ投稿する処理と、無反応1か月・3か月・6か月の警告処理を追加する。
