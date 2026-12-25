# atenaMaker

住所録のCSVから、普通紙に印刷して封筒に貼るラベル、または封筒に直接印刷する宛名・差出人のPDFを作成します。CSVの読み込み、住所検索、PDF生成はブラウザ内で行います。[要件と受入条件](docs/requirements.md)

- `/` で [見本CSV](public/sample.csv) などを選択し、プレビューで確認してPDFを保存します。用紙はA3・A4（標準）・A5・JIS B5、封筒と表裏ごとの実寸を保ち、90度回転や縦横の混在で1枚に最大限配置します。長形3号の表は標準のA4で3件です。縦書き・横書きを選び、封筒と用紙のプレビューで位置と文字サイズを確認してください。同じCSVから「表面・宛名」「裏面・差出人」を選択します。表面は封入する書類の大きさ（長形3号ならA4三つ折り、角形2号ならA4）で中央に貼り、裏面は差出人部分だけを切り取り左下に貼ります。用紙に収まらない場合は縮小せず、表示された用紙に変更します。裏面では敬称列を使いません。印刷設定も選択した用紙に合わせ、片面・実際のサイズ（100%）で試し刷りしてください。標準では用紙の端を使います。文字が欠ける機種では「通常配置」で外周8 mm以上を確保できます。
- 用紙サイズの「封筒に直接印刷」では封筒の外寸を1ページとし、1件につき1ページ出力します。郵便番号枠つきの封筒、180度回転、0.5 mm刻みの位置補正に対応し、回転と補正の設定だけをブラウザに保存します。使える封筒とセットの向きはプリンターの説明書で確認し、普通紙で試し刷りしてください。
- `/csv` で住所を一覧に追加し、「宛名PDFを作成」で直接プレビューに進めます。「住所録を編集」で全件を編集でき、CSVの保存は任意です。同じタブ内で画面を切り替えても入力途中の内容は残りますが、出力には確定した行だけを使います。再読み込み・サイト離脱時にデータを破棄します。郵便番号の入力中は最大5件の候補が表示され、7桁で自動検索します。PCで貼り付けが難しい場合はキーボードアイコンから通常入力に切り替えられます。入力を修正したい場合はこのページで標準CSVを読み込めます。定義外の列は保持されません。
- `/guide` に操作手順、`/terms` に利用規約、`/privacy` にデータの扱いを掲載しています。

UIは MUI 9 と Emotion を使用します。[テーマ](src/theme.ts) は portfolio・sDB と配色や書体を揃え、OSのライト・ダーク設定に追従します。PDFの用紙はどちらでも白です。

## 起動と検証

Node.js 26・npm、Google Chrome を使う場合の手順です。

```sh
npm ci
npm run dev
```

オフライン利用は本番ビルドで確認します。下記のE2Eはプレビューサーバーを自動で起動・停止します。

```sh
npm test
npm run build
npx playwright install firefox webkit
npm run e2e
npm run preview
```

配信時は dist/ のみをHTTPSのルートに配置し、トップ、CSV作成、使い方、利用規約、プライバシーポリシーのHTMLをビルド時に生成します。URLは末尾スラッシュなしに揃え、不明なパスでは404を返します。各ページをオンラインで開き、必要なファイルのキャッシュが完了すると、そのページを再読込してもオフラインで使えます。ブラウザのキャッシュ消去後は再取得が必要です。印刷は保存したPDFを開いて行います。

## 同梱データ

- [日本郵便の全国郵便番号データ](https://www.post.japanpost.jp/service/search/zipcode/download/utf-zip.html)（2026年11月30日版、通常住所）。更新時は公式ZIPと掲載日を指定して `python3 scripts/generate-postal.py /path/to/utf_ken_all.zip YYYY-MM-DD` を実行し、辞書テストとビルドを再実行します。事業所個別番号など辞書にない住所は手入力できます。
- [Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp) と [Noto Serif JP](https://github.com/google/fonts/tree/main/ofl/notoserifjp) の標準ウェイト。ライセンスは public/fonts/OFL-*.txt に同梱しています。日本語の欠落を避けるためPDFに選択した書体を丸ごと埋め込みます。
- 依存ライブラリのライセンス一覧はビルド時に `dist/third-party-licenses.txt` に生成します。フォントのライセンスとともに利用規約から参照できます。

## 本番配信

[宛名PDF](https://atena.takumi-tokunaga.com/) と [CSV作成](https://atena.takumi-tokunaga.com/csv) は Worker `atena-maker` の Static Assets で配信します。配信元は `dist/` のみです。カスタムドメインのDNSと証明書はCloudflareが管理します。トップとCSV作成の末尾には空の広告配置領域だけがあり、広告、同意管理、解析用のスクリプトは読み込みません。GitHub のリポジトリ変数 `VITE_ADSENSE_SLOT` と `VITE_ADSENSE_SLOT_CSV` は各広告枠の識別に使います。

- 初回および手動配信は `gh workflow run deploy.yml --ref main` で開始し、`gh run watch <実行ID> --exit-status` で確認します。
- リポジトリ変数 `AUTO_DEPLOY` が `true` の間は main への Push でも配信します。PR は検証のみです。production 環境の対象は main に限定し、`CLOUDFLARE_ACCOUNT_ID` と `CLOUDFLARE_API_TOKEN` を設定します。
- Node.js 26 と lockfile でテスト・ビルドした成果物を固定版 cf でパッケージ化します。配信直前に main の最新SHA、成果物、対象ホストを照合し、配信後に公開ファイルの内容と MIME を検証します。
- 更新を止めるには `gh variable set AUTO_DEPLOY --body false` を実行します。更新後に問題があれば不具合のある変更を revert し、ローカル検証後に main から手動配信します。初回公開を取り消す場合はこの Worker に今回追加したカスタムドメインだけを解除します。ゾーンの証明書や他サービスの DNS は変更しません。
