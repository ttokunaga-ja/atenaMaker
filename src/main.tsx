import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  AppBar,
  Box,
  Button,
  CircularProgress,
  Container,
  CssBaseline,
  Link,
  Paper,
  Stack,
  ThemeProvider,
  Toolbar,
  Typography,
} from "@mui/material";
import MailOutlineRounded from "@mui/icons-material/MailOutlineRounded";
import LockOutlined from "@mui/icons-material/LockOutlined";
import { theme } from "./theme";
const Print = lazy(() => import("./Print"));
const Builder = lazy(() => import("./Builder"));
const path = location.pathname.replace(/\/$/, "") || "/";
const pages = {
  "/": "宛名印刷",
  "/csv": "CSV作成",
  "/guide": "使い方",
  "/privacy": "プライバシー",
};
function Info() {
  return (
    <Paper
      component="article"
      variant="outlined"
      sx={{
        maxWidth: 800,
        mx: "auto",
        p: { xs: 2.5, sm: 5 },
        "& p": { lineHeight: 1.9, mt: 2 },
        "& h2": { mt: 4 },
      }}
    >
      {path === "/privacy" ? (
        <>
          <Typography component="h1" variant="h3">
            プライバシー
          </Typography>
          <Typography>
            CSV、郵便番号、住所、氏名、生成したPDFはブラウザ内で処理します。サイトに送信せず、ブラウザの保存領域にも記録しません。解析サービスは使用しません。
          </Typography>
          <Typography>
            アプリ本体、フォント、CSV作成用の郵便番号辞書などの静的ファイルのみ、オフライン利用のためにキャッシュします。配信元には通常のアクセス情報が届きます。
          </Typography>
          <Typography>
            ページを離れる前に必要なファイルを保存してください。保存したファイル、ブラウザの入力履歴、印刷先や共有プリンターの履歴はご自身で管理してください。
          </Typography>
        </>
      ) : (
        <>
          <Typography component="h1" variant="h3">
            使い方
          </Typography>
          <Typography component="h2" variant="h4">
            1　宛名を用意する
          </Typography>
          <Typography>
            <Link href="/csv">CSV作成</Link>で宛名を追加して保存するか、
            <Link href="/sample.csv" download>
              サンプルCSV
            </Link>
            を参考に表計算ソフトで用意します。郵便番号は先頭の0が消えないよう文字列で扱います。
          </Typography>
          <Typography>
            先頭行に「郵便番号」「住所1」と「氏名」または「法人名」が必要です。任意列は「種別」「住所2」「部署名」「役職名」「敬称」。種別は宛名または差出人です。宛名は氏名があれば様、法人のみなら御中、差出人には敬称を付けません。
          </Typography>
          <Typography>
            UTF-8・Shift_JIS
            に対応。列順は自由です。未定義の列は読み込まれず、CSVを再出力しても残りません。出力はUTF-8
            BOM付きです。
          </Typography>
          <Typography component="h2" variant="h4">
            2　印刷内容を確認する
          </Typography>
          <Typography>
            <Link href="/">宛名印刷</Link>
            にCSVを読み込み、貼り付け先の封筒と表面・裏面を選びます。表面は宛名、裏面は差出人で、別々に印刷します。差出人を1件選ぶと、選択した有効な宛名の件数と同じ枚数にできます。
          </Typography>
          <Typography>
            封筒プレビューで位置や項目ごとの文字サイズを確認してください。切手・郵便番号枠・封かん部のガイドは目安です。実物と照らし合わせ、印刷済みの枠に郵便番号を重複記入しないでください。ラベルには郵便番号も印刷されます。修正する場合はCSV作成でファイルを開き直してください。
          </Typography>
          <Typography>
            印刷プレビューでは、選んだ用紙に実寸のラベルを自動配置した結果を確認できます。用紙変更でラベルの大きさは変わりません。封筒のガイドは印刷されません。
          </Typography>
          <Typography component="h2" variant="h4">
            3　実際のサイズで印刷する
          </Typography>
          <Typography>
            プレビューと同じ用紙（A3・A4・A5・JIS
            B5）、倍率100%、片面を選び、試し刷りしてから切り取り線に沿って裁断してください。印刷画面が開かない場合はPDFを保存して開いてください。
          </Typography>
        </>
      )}
    </Paper>
  );
}
const root = createRoot(document.getElementById("root")!);
document.title =
  (pages[path as keyof typeof pages] ?? pages["/"]) + " | atenaMaker";
root.render(
  <ThemeProvider theme={theme} defaultMode="system" storageManager={null}>
    <CssBaseline enableColorScheme />
    <Box sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <AppBar
        position="sticky"
        elevation={0}
        color="transparent"
        sx={{
          bgcolor: "background.default",
          borderBottom: 1,
          borderColor: "divider",
          backdropFilter: "blur(16px)",
        }}
      >
        <Container maxWidth="lg" disableGutters sx={{ width: "90%" }}>
          <Toolbar
            disableGutters
            sx={{
              minHeight: { md: 72 },
              justifyContent: "space-between",
              flexWrap: "wrap",
              py: { xs: 1, md: 0 },
            }}
          >
            <Link
              href="/"
              underline="none"
              color="text.primary"
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                fontSize: 22,
                fontWeight: 800,
                minHeight: 44,
              }}
            >
              <MailOutlineRounded color="primary" fontSize="large" />
              atenaMaker
            </Link>
            <Box
              component="nav"
              aria-label="メイン"
              sx={{
                display: "flex",
                justifyContent: "space-between",
                width: { xs: "100%", sm: "auto" },
                gap: { xs: 0, md: 1 },
              }}
            >
              {Object.entries(pages).map(([url, title]) => (
                <Button
                  key={url}
                  href={url}
                  aria-current={path === url ? "page" : undefined}
                  sx={{
                    minWidth: 0,
                    px: { xs: 0.5, sm: 1.25 },
                    fontSize: {
                      xs: "clamp(0.75rem,3.55vw,0.875rem)",
                      sm: "0.875rem",
                    },
                    color: path === url ? "primary.main" : "text.secondary",
                    bgcolor: path === url ? "action.selected" : "transparent",
                  }}
                >
                  {title}
                </Button>
              ))}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      <Container
        component="main"
        maxWidth="lg"
        disableGutters
        sx={{ width: "90%", flex: 1, py: { xs: 3, md: 5 } }}
      >
        <Suspense
          fallback={
            <Box sx={{ textAlign: "center", p: 5 }}>
              <CircularProgress aria-label="読み込み中" />
            </Box>
          }
        >
          {path === "/csv" ? <Builder /> : path === "/" ? <Print /> : <Info />}
        </Suspense>
      </Container>
      <Stack
        component="footer"
        direction="row"
        sx={{
          justifyContent: "center",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1.5,
          p: 3,
          color: "text.secondary",
          typography: "body2",
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Link
          href="/privacy"
          color="inherit"
          underline="hover"
          sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
        >
          <LockOutlined fontSize="small" />
          個人情報はこの端末内で処理されます。
        </Link>
        <Box
          component="span"
          id="offline"
          sx={{
            color: "primary.main",
            fontWeight: 700,
            "&:empty": { display: "none" },
          }}
        />
      </Stack>
    </Box>
  </ThemeProvider>,
);
window.addEventListener("pagehide", () => root.unmount());
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
if ("serviceWorker" in navigator)
  navigator.serviceWorker.addEventListener("message", (event) => {
    const target = document.getElementById("offline");
    if (target && event.data === "ready")
      target.textContent = "オフライン利用可";
  });
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("/sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then((reg) => reg.active?.postMessage(path))
    .catch(() => {});
