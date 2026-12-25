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

// Envelopes feed short edge first, so western sizes are given upright.
const sizes = Object.entries(envelopes).map(([name, [a, b]]) => ({
  name,
  width: Math.min(a, b),
  height: Math.max(a, b),
}));

export default function CommandPrint() {
  return (
    <>
      プリンター名を調べ、使う封筒のコマンドの「プリンター名」とPDFの場所を書き換えて実行します。1ページ目だけを印刷します。全件ならMacは「-P
      1」、Windowsは「1,」を消します。
      <Os>Mac（ターミナル）</Os>
      <Code>{"lpstat -e"}</Code>
      用紙の種類（MediaType）と給紙方法（InputSlot）の値は機種で異なります。「lpoptions
      -p "プリンター名" -l」で確認できます。
      <Os>Windows（PowerShell）</Os>
      <Code>{"Get-Printer | Select-Object -ExpandProperty Name"}</Code>
      <Link href="https://www.sumatrapdfreader.org/">SumatraPDF</Link>
      のインストールが必要です。用紙の種類はプリンターの「印刷設定」で封筒にします。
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
            <AccordionDetails sx={{ pt: 0 }}>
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
