import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Link,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { ReactNode } from "react";

function Code({ children }: { children: string }) {
  return (
    <Box
      component="pre"
      tabIndex={0}
      sx={{
        my: 1,
        p: 1.5,
        borderRadius: 1,
        bgcolor: "action.hover",
        overflowX: "auto",
        fontSize: 14,
        lineHeight: 1.6,
      }}
    >
      <code>{children}</code>
    </Box>
  );
}

const guides: [id: string, title: string, body: ReactNode][] = [
  [
    "command-mac",
    "Mac（ターミナル）",
    <>
      1. プリンターの一覧を表示し、使うプリンターの名前を控えます。
      <Code>{"lpstat -e"}</Code>
      2.
      「プリンター名」を控えた名前に置き換え、用紙の種類（MediaType）と給紙方法（InputSlot）に使える値を調べます。PageSizeにCustom.WIDTHxHEIGHTがあれば、封筒の寸法を指定できます。
      <Code>{'lpoptions -p "プリンター名" -l'}</Code>
      3.
      プリンター名、寸法、PDFの場所を置き換えて印刷します。次は長形3号の1ページ目を手差しで印刷する例です。MediaTypeとInputSlotは、2で表示された値に合わせてください。項目がなければその行を消します。
      <Code>
        {String.raw`lp -d "プリンター名" -P 1 \
  -o PageSize=Custom.120x235mm \
  -o MediaType=envelope \
  -o InputSlot=manual \
  -o sides=one-sided \
  -o print-scaling=none \
  "$HOME/Downloads/atena.pdf"`}
      </Code>
      最後の行がPDFの場所です。別の場所に保存したときは、その行を消してPDFをターミナルにドラッグすると場所が入ります。全件を印刷するときは「-P
      1」を消します。
    </>,
  ],
  [
    "command-windows",
    "Windows（PowerShell）",
    <>
      Windowsの標準機能だけでは、封筒の寸法を指定してPDFをコマンドで印刷できないため、無料の
      <Link href="https://www.sumatrapdfreader.org/">SumatraPDF</Link>
      を使います。先に最新版をインストールしてください。
      <br />
      1. プリンターの一覧を表示し、使うプリンターの名前を控えます。
      <Code>{"Get-Printer | Select-Object -ExpandProperty Name"}</Code>
      2. SumatraPDFの場所を指定し、使える用紙サイズと給紙トレイを調べます。
      <Code>
        {String.raw`$sumatra = "$env:LOCALAPPDATA\SumatraPDF\SumatraPDF.exe"
& $sumatra -list-printers`}
      </Code>
      見つからないというエラーが出たら、1行目をSumatraPDF.exeの実際の場所に変えてください。
      <br />
      3.
      Windowsの設定でプリンターの「印刷設定」を開き、用紙の種類を封筒にします。同じPowerShellの画面で、プリンター名、寸法、PDFの場所を置き換えて印刷します。次は長形3号の1ページ目を印刷する例です。
      <Code>
        {String.raw`& $sumatra -print-to "プリンター名" ${"`"}
  -print-settings "1,noscale,simplex,paper=120mm x 235mm" ${"`"}
  "$HOME\Downloads\atena.pdf"`}
      </Code>
      最後の行がPDFの場所です。別の場所に保存したときは、エクスプローラーでPDFを右クリックし、「パスのコピー」で得た場所に置き換えます。給紙トレイを指定するときは「simplex」の後に「,bin=トレイ名」を加えます。全件を印刷するときは「1,」を消します。
    </>,
  ],
];

export default function CommandPrint() {
  return (
    <>
      PDFを保存すると、通常は「ダウンロード」フォルダーにatena.pdfができます。同じ名前のファイルがあると「atena
      (1).pdf」のように変わるので、印刷するファイルの名前を確認してください。コマンドを実行すると確認なしで印刷が始まります。最初は1ページだけ試してください。
      <br />
      寸法は「幅×高さ」の順に封筒の規格の値を入れます。洋形の封筒は短い辺を先にします（洋形4号は105×235）。
      <Box sx={{ mt: 2 }}>
        {guides.map(([id, title, body]) => (
          <Accordion key={id} variant="outlined" disableGutters>
            <AccordionSummary
              id={`${id}-header`}
              aria-controls={`${id}-content`}
              expandIcon={<ExpandMoreIcon />}
              sx={{ fontWeight: 700 }}
            >
              {title}
            </AccordionSummary>
            <AccordionDetails id={`${id}-content`}>{body}</AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </>
  );
}
