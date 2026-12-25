import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Link,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { envelopes } from "./sheet";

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

function Os({ children }: { children: string }) {
  return (
    <Typography component="h4" sx={{ mt: 2, fontWeight: 700 }}>
      {children}
    </Typography>
  );
}

function Step({ children }: { children: string }) {
  return (
    <Typography component="h3" variant="h6" sx={{ mt: 3, fontWeight: 700 }}>
      {children}
    </Typography>
  );
}

// Envelopes feed short edge first, so western sizes are given upright.
const sizes = Object.entries(envelopes).map(([name, [a, b]]) => ({
  name,
  width: Math.min(a, b),
  height: Math.max(a, b),
}));

export default function CommandPrint() {
  return (
    <>
      <Step>1. PDFの場所を確認する</Step>
      PDFを保存すると、通常は「ダウンロード」フォルダーにatena.pdfができます。同じ名前のファイルがあると「atena
      (1).pdf」のように変わります。名前や場所が違うときは、3のコマンドの最後の行を書き換えてください。Macではその行を消してPDFをターミナルにドラッグすると場所が入ります。Windowsではエクスプローラーで右クリックし、「パスのコピー」を使います。
      <Step>2. プリンターを調べる</Step>
      プリンターの一覧を表示し、使うプリンターの名前を控えます。続けて「プリンター名」を置き換え、使える用紙の種類と給紙方法を調べます。
      <Os>Mac（ターミナル）</Os>
      <Code>{"lpstat -e"}</Code>
      <Code>{'lpoptions -p "プリンター名" -l'}</Code>
      PageSizeにCustom.WIDTHxHEIGHTがあれば、封筒の寸法を指定できます。
      <Os>Windows（PowerShell）</Os>
      Windowsの標準機能だけでは、封筒の寸法を指定してPDFをコマンドで印刷できないため、無料の
      <Link href="https://www.sumatrapdfreader.org/">SumatraPDF</Link>
      を使います。先に最新版をインストールし、プリンターの「印刷設定」で用紙の種類を封筒にしてください。
      <Code>{"Get-Printer | Select-Object -ExpandProperty Name"}</Code>
      <Code>
        {String.raw`& "$env:LOCALAPPDATA\SumatraPDF\SumatraPDF.exe" -list-printers`}
      </Code>
      見つからないというエラーが出たら、SumatraPDF.exeの実際の場所に変えてください。3のコマンドも同じです。
      <Step>3. 封筒の規格を選んで印刷する</Step>
      使う封筒を開き、「プリンター名」を置き換えて実行します。確認なしで印刷が始まります。例は1ページ目だけを印刷します。全件を印刷するときは、Macは「-P
      1」、Windowsは「1,」を消します。
      <br />
      MacのMediaType（用紙の種類）とInputSlot（給紙方法）は2で表示された値に合わせ、項目がなければその行を消します。Windowsで給紙トレイを指定するときは「simplex」の後に「,bin=トレイ名」を加えます。封筒に対応しているかはプリンターの説明書で確認してください。
      <Box sx={{ mt: 2 }}>
        {sizes.map(({ name, width, height }) => (
          <Accordion key={name} variant="outlined" disableGutters>
            <AccordionSummary
              id={`command-${name}`}
              aria-controls={`command-${name}-content`}
              expandIcon={<ExpandMoreIcon />}
              sx={{ fontWeight: 700 }}
            >
              {name}（{width} × {height} mm）
            </AccordionSummary>
            <AccordionDetails id={`command-${name}-content`} sx={{ pt: 0 }}>
              <Os>Mac（ターミナル）</Os>
              <Code>
                {String.raw`lp -d "プリンター名" -P 1 \
  -o PageSize=Custom.${width}x${height}mm \
  -o MediaType=envelope \
  -o InputSlot=manual \
  -o sides=one-sided \
  -o print-scaling=none \
  "$HOME/Downloads/atena.pdf"`}
              </Code>
              <Os>Windows（PowerShell）</Os>
              <Code>
                {String.raw`& "$env:LOCALAPPDATA\SumatraPDF\SumatraPDF.exe" ${"`"}
  -print-to "プリンター名" ${"`"}
  -print-settings "1,noscale,simplex,paper=${width}mm x ${height}mm" ${"`"}
  "$HOME\Downloads\atena.pdf"`}
              </Code>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </>
  );
}
