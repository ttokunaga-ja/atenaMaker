# Spreadsheet master

このディレクトリは、公開用 Google スプレッドシート原本のエクスポートを保管します。

- ファイル: `宛名自動作成.xlsx`
- Google Sheets: https://docs.google.com/spreadsheets/d/1T3gyddzCbxAfZpHwn0jgKlh-pNE-qshltw1vg3uRhq4/edit
- 公開 Drive フォルダ: https://drive.google.com/drive/folders/1-qsUdKa0qKe_ePNlyahiRlkiAXjQwcma

再取得する場合:

```bash
curl -L --fail \
  'https://docs.google.com/spreadsheets/d/1T3gyddzCbxAfZpHwn0jgKlh-pNE-qshltw1vg3uRhq4/export?format=xlsx' \
  -o 'spreadsheet/宛名自動作成.xlsx'
```

GAS コードの正は `gas/` 配下です。`dist/Code.gs` は Apps Script へ一括貼り付けするための結合版です。
