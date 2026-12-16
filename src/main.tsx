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
  Stack,
  ThemeProvider,
  Toolbar,
} from "@mui/material";
import HelpOutline from "@mui/icons-material/HelpOutline";
import { Info, documents } from "./Info";
import { theme } from "./theme";
const Print = lazy(() => import("./Print"));
const Builder = lazy(() => import("./Builder"));
const path = location.pathname.replace(/\/$/, "") || "/";
const pages = {
  "/": "宛名PDF",
  "/csv": "CSV作成",
  ...documents,
};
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
        <Container
          maxWidth={false}
          disableGutters
          sx={{ px: { xs: 2, md: 4 } }}
        >
          <Toolbar
            disableGutters
            sx={{
              minHeight: { md: 64 },
              justifyContent: "space-between",
              gap: { xs: 0, sm: 2 },
              flexWrap: { xs: "wrap", sm: "nowrap" },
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
              <span>
                atena
                <Box component="span" sx={{ color: "primary.main" }}>
                  Maker
                </Box>
              </span>
            </Link>
            <Box
              component="nav"
              aria-label="メイン"
              sx={{
                display: "flex",
                justifyContent: "space-between",
                flex: { sm: 1 },
                width: { xs: "100%", sm: "auto" },
                gap: { xs: 0, md: 1 },
              }}
            >
              {Object.entries({
                "/": pages["/"],
                "/csv": pages["/csv"],
                "/guide": documents["/guide"],
              }).map(([url, title]) => (
                <Button
                  key={url}
                  href={url}
                  aria-current={path === url ? "page" : undefined}
                  sx={{
                    minWidth: 0,
                    minHeight: 44,
                    ml: url === "/guide" ? "auto" : 0,
                    borderRadius: 0,
                    borderBottom: 3,
                    borderColor: path === url ? "primary.main" : "transparent",
                    px: { xs: 0.5, sm: 1.25 },
                    fontSize: {
                      xs: "clamp(0.75rem,3.55vw,0.875rem)",
                      sm: "0.875rem",
                    },
                    color: path === url ? "primary.main" : "text.secondary",
                    bgcolor: path === url ? "action.selected" : "transparent",
                  }}
                >
                  {url === "/guide" && (
                    <HelpOutline sx={{ mr: 0.75, fontSize: 18 }} />
                  )}
                  {title}
                </Button>
              ))}
            </Box>
          </Toolbar>
        </Container>
      </AppBar>
      <Container
        component="main"
        maxWidth={false}
        disableGutters
        sx={{ px: { xs: 2, md: 4 }, flex: 1, py: { xs: 2, md: 3 } }}
      >
        <Suspense
          fallback={
            <Box sx={{ textAlign: "center", p: 5 }}>
              <CircularProgress aria-label="読み込み中" />
            </Box>
          }
        >
          {path === "/csv" ? (
            <Builder />
          ) : path === "/" ? (
            <Print />
          ) : (
            <Info path={path} />
          )}
        </Suspense>
      </Container>
      <Stack
        component="footer"
        direction="row"
        sx={{
          justifyContent: "flex-end",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1.5,
          px: { xs: 2, md: 4 },
          py: 0.5,
          color: "text.secondary",
          typography: "body2",
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        {(["/terms", "/privacy"] as const).map((url) => (
          <Link
            key={url}
            href={url}
            color="inherit"
            underline="hover"
            sx={{ display: "inline-flex", alignItems: "center", minHeight: 44 }}
          >
            {documents[url]}
          </Link>
        ))}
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
