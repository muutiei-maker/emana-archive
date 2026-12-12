# デッドマンズスイッチB（Vercel）

Deno Deployは2027年4月に終了予定のため使わない。代わりにVercelを使う。

- Vercel Cronで毎日03:23 UTCに確認する。Hobbyプランでは1日1回で足りる。
- Private Vercel Blobへ最後の生存確認日時と公開状態を保存する。
- 無反応365日で公開状態になり、`/status`で断片を表示する。
- 環境変数：`MODE`、`SHARE`、`HEARTBEAT_TOKEN`、`CRON_SECRET`
- VercelではこのフォルダをRoot Directoryとして指定し、Private Blobストアを作成して接続する。
- 現在はダミー断片で試験し、本番断片は未配置。

本番化前に、断片を指定公開先へ投稿する処理と、無反応1か月・3か月・6か月の警告処理を追加する。
