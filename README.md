# atenaMaker

住所録のCSVから、普通紙に印刷して封筒に貼る宛名・差出人のPDFを作成します。CSVの読み込み、住所検索、PDF生成はブラウザ内で行います。[要件と受入条件](docs/requirements.md)

- `/` で [見本CSV](public/sample.csv) などを選択し、プレビューで確認してPDFを保存します。用紙はA3・A4（標準）・A5・JIS B5、封筒と表裏ごとの実寸で自動面付けします。縦書き・横書きを選び、封筒と用紙のプレビューで位置と文字サイズを確認してください。同じCSVから「表面・宛名」「裏面・差出人」を選択します。表面は封筒と同じ寸法で、裏面は差出人部分だけを切り取り左下に貼ります。用紙に収まらない場合は縮小せず、表示された用紙に変更します。裏面では敬称列を使いません。印刷設定も選択した用紙に合わせ、片面・実際のサイズ（100%）で試し刷りしてください。標準では用紙の端を使います。文字が欠ける機種では「通常配置」で外周8 mm以上を確保できます。
- `/csv` で住所を一覧に追加し、CSVをダウンロードします。郵便番号の入力中は最大5件の候補が表示され、7桁で自動検索します。PCで貼り付けが難しい場合はキーボードアイコンから通常入力に切り替えられます。入力を修正したい場合はこのページで標準CSVを読み込めます。定義外の列は保持されません。
- `/guide` に操作手順、`/terms` に利用規約、`/privacy` にデータの扱いを掲載しています。

UIは MUI 6.5 と Emotion を使用します。[テーマ](src/theme.ts) は portfolio・sDB と配色や書体を揃え、OSのライト・ダーク設定に追従します。PDFの用紙はどちらでも白です。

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

配信時は dist/ のみをHTTPSのルートに配置し、各ページの直接アクセスを index.html にフォールバックさせます。各ページをオンラインで開き、必要なファイルのキャッシュが完了すると、そのページを再読込してもオフラインで使えます。ブラウザのキャッシュ消去後は再取得が必要です。印刷は保存したPDFを開いて行います。

## 同梱データ

- [日本郵便の全国郵便番号データ](https://www.post.japanpost.jp/service/search/zipcode/download/utf-zip.html)（2026年11月30日版、通常住所）。更新時は公式ZIPと掲載日を指定して `python3 scripts/generate-postal.py /path/to/utf_ken_all.zip YYYY-MM-DD` を実行し、辞書テストとビルドを再実行します。事業所個別番号など辞書にない住所は手入力できます。
- [Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp) と [Noto Serif JP](https://github.com/google/fonts/tree/main/ofl/notoserifjp) の標準ウェイト。ライセンスは public/fonts/OFL-*.txt に同梱しています。日本語の欠落を避けるためPDFに選択した書体を丸ごと埋め込みます。
- 依存ライブラリのライセンス一覧はビルド時に `dist/third-party-licenses.txt` に生成します。フォントのライセンスとともに利用規約から参照できます。
