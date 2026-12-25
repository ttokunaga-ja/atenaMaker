import { columns } from "./csv";
import TableViewOutlined from "@mui/icons-material/TableViewOutlined";
import MailOutlined from "@mui/icons-material/MailOutlined";
import GridViewOutlined from "@mui/icons-material/GridViewOutlined";
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined";
import { Box, Link, Stack, Typography } from "@mui/material";
import CommandPrint from "./CommandPrint";
import { envelopes } from "./sheet";
import type { ReactNode } from "react";

export const documents = {
  "/guide": "使い方",
  "/terms": "利用規約",
  "/privacy": "プライバシーポリシー",
};

type DocumentPath = keyof typeof documents;
type Section = [id: string, title: string, content: ReactNode];

const steps = [
  TableViewOutlined,
  MailOutlined,
  GridViewOutlined,
  PictureAsPdfOutlined,
];
const sections: Record<DocumentPath, Section[]> = {
  "/guide": [
    [
      "csv",
      "住所録を用意する",
      <>
        <Link href="/csv">CSV作成</Link>
        で住所を一覧に追加し、「宛名PDFを作成」を押します。CSVの保存は任意です。既存の住所録や
        <Link href="/sample.csv" download>
          見本CSV
        </Link>{" "}
        は宛名PDFで直接開けます。PCで郵便番号を貼り付けられないときは、入力欄のキーボードアイコンから通常入力に切り替えてください。郵便番号はハイフンの有無を問わず読み込み、半角7桁で保存します。表計算ソフトでは先頭の0が消えないように郵便番号列を文字列として読み込んでください。必須項目は郵便番号、都道府県、市区町村と、姓または法人名です。読み込みは
        UTF-8 と Shift_JIS、保存は UTF-8（BOM付き）に対応します。
      </>,
    ],
    [
      "envelope",
      "封筒を確認する",
      <>
        宛名PDFで表面・宛名か裏面・差出人を選びます。同じ住所を両方に使用できます。表面は指定した敬称を使い、空欄の場合は氏名に「様」、法人・部署に「御中」を付けます。裏面では敬称欄を使用しません。縦書きでは建物名や部屋番号を含め、住所の数字を漢数字で印字します。姓・名や法人名の欄に敬称を含めた場合は確認してください。
      </>,
    ],
    [
      "paper",
      "用紙配置を確認する",
      <>
        A3・A4・A5・JIS
        B5から用紙を選び、「用紙配置」でラベルの寸法と裁断位置を確認します。1枚に多く収まるよう、ラベルが90度回転して並ぶことがあります。点線で切り、封筒プレビューの向きに戻して貼ってください。文字や裁断の目印が欠ける場合は通常配置を選んでください。
      </>,
    ],
    [
      "save",
      "PDFを保存する",
      <>
        「PDFを保存」で選択中の住所を1件につき1面に出力します。PDFを開き、選んだ用紙と片面、実際のサイズ（100%）で試し刷りしてから、表面は封入する書類のサイズに合わせて封筒の中央に貼り、最後に切手を貼ります。長形3号はA4三つ折り相当（99
        × 210
        mm）に切ります。角形2号は「用紙端を使う」でA4を切らずに貼れます。裏面は差出人部分だけを切って左下に貼ります。封筒プレビューの切手・封かん部分のガイドは貼り付け時の目安です。
      </>,
    ],
    [
      "direct",
      "封筒に直接印刷する",
      <>
        用紙サイズで「封筒に直接印刷」を選ぶと、封筒と同じ大きさのページを1件につき1ページ作成します。使える封筒とセットの向きは、プリンターの説明書で確認してください。
        <br />
        プリンターの用紙サイズは封筒の規格、用紙種類は封筒、倍率は実際のサイズ（100%）、両面印刷はオフにします。封筒の規格が一覧にないときは、封筒の幅と高さをカスタムサイズ（ユーザー定義サイズ）として登録します。
        <br />
        赤い郵便番号枠が印刷された封筒では「郵便番号枠つきの封筒」を選びます。日本郵便の標準仕様の枠に合わせて数字だけを印字します。洋形の封筒は縦長に使う配置になり、横長の向きに枠が印刷された封筒には対応しません。
        <br />
        裏面・差出人は面を切り替えて別に保存し、封筒を裏返して印刷します。印刷済みの封筒を再び給紙できるかはプリンターの説明書で確認してください。
      </>,
    ],
    [
      "direct-test",
      "封筒の向きと位置を合わせる",
      <>
        印刷の向きは、プリンターや封筒の種類、セットのしかたで変わります。封筒と同じ大きさに切った普通紙に、どちらが上かの印を付けて1枚だけ試し刷りしてください。封筒の規格を変えたときも確かめてください。
        <br />
        上下が逆に印刷されたら、「詳細設定」の「180度回転」をオンにして保存し直します。回転したPDFは開くと上下が逆に見えますが、封筒プレビューは正しい向きのままです。プリンター側の回転設定とは併用しないでください。保存済みのPDFは、
        <Link href="https://securepdf.takumi-tokunaga.com/">securePDF</Link>
        で全ページを180度回転しても直せます。
        <br />
        位置がずれたら、封筒を正しい向きに見て「左右の補正」「上下の補正」で0.5
        mmずつ調整します。回転と補正の設定は、このブラウザに保存され、次回も使われます。
      </>,
    ],
    [
      "direct-mac",
      "Macで封筒サイズが選べないとき",
      <>
        Chromeの印刷画面に封筒のサイズがないときは、保存したPDFを「プレビュー」で開いて印刷します。用紙サイズの「カスタムサイズを管理」で、長形3号なら幅120
        mm、高さ235
        mm、余白をすべて0にして登録し、そのサイズを選びます。倍率を100%、両面をオフにし、用紙の種類と給紙方法を封筒に合わせてください。Chromeからは「システム
        ダイアログを使用して印刷」で同じ設定画面を開けます。項目名はmacOSやプリンターによって異なります。
      </>,
    ],
    ["direct-command", "コマンドで封筒に印刷する", <CommandPrint />],
    [
      "reference",
      "CSVの列と対応封筒",
      <>
        CSVの先頭行は「{columns.join(",")}
        」です。姓と名は別々の列に入力します。名は省略できます。町域、番地、建物名・部屋番号は省略できます。入力種別は保存しません。上記以外の列があるCSVは読み込めません。
        <br />
        対応封筒は{Object.keys(envelopes).join("、")}
        です。角形A4号は角20とも呼ばれます。
      </>,
    ],
    [
      "print-example",
      "長形3号で試し刷り",
      <>
        <Link href="/sample.csv" download>
          見本CSV
        </Link>
        を宛名PDFで開き、封筒を「長形3号」、用紙を「A4」、面を「表面・宛名」にします。「用紙配置」で裁断線を確認し、保存したPDFを実際のサイズ（100%）で普通紙に印刷します。
        <br />
        A4三つ折り相当の長辺は210 mm、短辺は99
        mmです。印刷したラベルの辺を定規で測り、短い場合はプリンターの「用紙に合わせる」設定を確認します。文字の端が欠ける場合は「用紙端を使う」をオフにするか、大きい用紙を選び、もう一度試し刷りします。切り取ったラベルは封筒の中央に合わせます。
      </>,
    ],
    [
      "csv-example",
      "同じ郵便番号の住所を直す",
      <>
        見本CSVの1件目と3件目は同じ郵便番号ですが、町名と建物名は異なります。
        <Link href="/csv">CSV作成</Link>
        で読み込み、3件目の「編集」から建物名・部屋番号だけを変え、「変更を反映」で確定します。「CSVを保存」で書き出したファイルを再度開き、郵便番号の先頭ゼロと修正した部屋番号が残ることを確認できます。
      </>,
    ],
    [
      "errors",
      "エラーが出たとき",
      "「住所録を編集」で該当行を修正し、「変更を反映」から「宛名PDFを作成」に進むか、「出力対象を選ぶ」でその行を外してください。ラベルに収まらないときは基準サイズと表記を確認してください。用紙が小さい場合は用紙端を使う設定や大きい用紙を選んでください。",
    ],
  ],
  "/terms": [
    [
      "service",
      "サービスの範囲",
      "atenaMakerは、住所のCSVを作成し、封筒に貼るラベルや封筒に直接印刷する宛名のPDFを端末内で作成するツールです。",
    ],
    [
      "use",
      "利用時の確認",
      "扱う権限のある住所を使用してください。保存したCSVやPDFは利用者が管理し、出力前に氏名・住所・敬称と封筒に対する位置を確認してください。法令に違反する目的での利用は禁止します。",
    ],
    [
      "rights",
      "知的財産権",
      <>
        入力したデータの権利はアプリへの入力によって移転しません。 同梱の
        <Link href="/third-party-licenses.txt">ライブラリ</Link>、
        <Link href="/fonts/OFL-Sans.txt">Noto Sans JP</Link>、
        <Link href="/fonts/OFL-Serif.txt">Noto Serif JP</Link>
        にはそれぞれのライセンスが適用されます。
      </>,
    ],
    [
      "changes",
      "出力結果とサービス・規約の変更",
      "機器や印刷設定によって出力結果が異なるため、使用前に試し刷りを行ってください。アプリの機能や提供条件、本規約を変更し、または提供を終了することがあります。",
    ],
  ],
  "/privacy": [
    [
      "data",
      "端末内での処理",
      "CSV、郵便番号、住所、氏名、生成したPDFはブラウザ内で処理します。入力データをサーバーへ送信せず、ブラウザの永続ストレージには保存しません。封筒への直接印刷で使う180度回転と位置補正の設定だけは、次回も使えるようにブラウザに保存します。初期値に戻すか、ブラウザのサイトデータを消去すると削除されます。同じタブでサイト内を移動すると、登録一覧と入力途中の内容を引き継ぎます。ファイルの差し替え、全消去、クリア、再読み込み、サイトの離脱、タブの終了で破棄します。",
    ],
    [
      "network",
      "通信とキャッシュ",
      "配信元からアプリやフォント、CSV作成用の郵便番号辞書などの静的ファイルを取得し、オフライン利用のためにキャッシュします。住所補完はダウンロードした辞書を端末内で検索します。配信元には通常のアクセス情報が届きます。アクセス解析サービスは使用しません。",
    ],
    [
      "ads",
      "広告と同意管理",
      <>
        宛名PDFとCSV作成の画面では広告配信や同意管理の外部スクリプトを読み込みません。
        <Link href="https://takumi-tokunaga.com/privacy/">
          運営サイトの広告・プライバシー方針
        </Link>
        で、運営サイトの広告やCookieの扱いを確認できます。
      </>,
    ],
    [
      "files",
      "保存ファイルの管理",
      "必要なCSV・PDFはサイトを離れる前に保存してください。保存したファイルやブラウザの入力履歴、プリンターの履歴は利用者が管理してください。",
    ],
  ],
};

export function Info({ path }: { path: string }) {
  const active = Object.hasOwn(documents, path)
    ? (path as DocumentPath)
    : "/guide";
  const content = sections[active];
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "minmax(0, 1fr)",
          md: "190px minmax(0, 760px) 190px",
          xl: "235px minmax(0, 760px) 235px",
        },
        gap: { xs: 2, md: 4 },
        justifyContent: "center",
        my: { xs: 1, md: 3 },
      }}
    >
      <Stack
        component="nav"
        aria-label="文書"
        spacing={0.5}
        direction={{ xs: "row", md: "column" }}
        sx={{
          alignSelf: "start",
          flexWrap: "wrap",
          fontSize: { xs: 13, md: 16 },
        }}
      >
        {Object.entries(documents).map(([href, title]) => (
          <Link
            key={href}
            href={href}
            aria-current={active === href ? "page" : undefined}
            underline="hover"
            sx={{
              px: 1.5,
              py: 1.25,
              minHeight: 44,
              borderRadius: 1,
              bgcolor: active === href ? "action.selected" : "transparent",
              fontWeight: active === href ? 700 : 400,
            }}
          >
            {title}
          </Link>
        ))}
      </Stack>
      <Box
        component="article"
        sx={{
          minWidth: 0,
          borderInline: { md: 1 },
          borderColor: "divider",
          px: { md: 4 },
          gridColumn: { md: 2 },
          gridRow: { md: 1 },
        }}
      >
        <Typography component="h1" variant="h3" sx={{ mb: 2 }}>
          {documents[active]}
        </Typography>
        {active === "/guide" && (
          <Typography color="text.secondary">
            住所データは端末内で処理されます。
          </Typography>
        )}
        {content.map(([id, title, body], index) => {
          const Icon = active === "/guide" ? steps[index] : null;
          return (
            <Box
              component="section"
              id={id}
              key={id}
              sx={{
                py: 2.5,
                borderBottom: 1,
                borderColor: "divider",
                scrollMarginTop: "7rem",
              }}
            >
              {Icon && (
                <Icon
                  sx={{
                    float: "right",
                    color: "primary.main",
                    fontSize: 64,
                    ml: 3,
                    mt: 1,
                    display: { xs: "none", lg: "block" },
                  }}
                />
              )}
              <Typography
                component="h2"
                variant="h5"
                sx={{ mb: 1, fontWeight: 700 }}
              >
                {Icon && (
                  <Box
                    component="span"
                    sx={{
                      display: "inline-grid",
                      placeItems: "center",
                      width: 32,
                      height: 32,
                      borderRadius: "50%",
                      bgcolor: "primary.main",
                      color: "primary.contrastText",
                      mr: 1.5,
                      fontSize: 18,
                    }}
                  >
                    {index + 1}
                  </Box>
                )}
                {title}
              </Typography>
              <Typography component="div" sx={{ lineHeight: 1.9 }}>
                {body}
              </Typography>
            </Box>
          );
        })}
      </Box>
      <Stack
        component="nav"
        aria-label="このページの目次"
        spacing={0.5}
        sx={{
          alignSelf: "start",
          gridRow: { xs: 3, md: 1 },
          gridColumn: { md: 3 },
        }}
      >
        <Typography sx={{ fontWeight: 700 }}>このページの目次</Typography>
        {content.map(([id, title]) => (
          <Link
            key={id}
            href={`#${id}`}
            underline="hover"
            sx={{ display: "flex", minHeight: 44, alignItems: "center" }}
          >
            {title}
          </Link>
        ))}
      </Stack>
    </Box>
  );
}
