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
  ThemeProvider,
  Toolbar,
} from "@mui/material";
import HelpOutline from "@mui/icons-material/HelpOutline";
import { Info, documents } from "./Info";
import { theme } from "./theme";
const Print = lazy(() => import("./Print"));
const Builder = lazy(() => import("./Builder"));
const path = location.pathname.replace(/\/$/, "") || "/";
const adSlot =
  path === "/csv"
    ? import.meta.env.VITE_ADSENSE_SLOT_CSV
    : import.meta.env.VITE_ADSENSE_SLOT;
const placementSlot = /^[0-9]{10}$/.test(adSlot ?? "") ? adSlot : undefined;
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
          "@media (max-height: 500px)": { position: "static" },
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
              columnGap: { xs: 0, sm: 1, md: 2 },
              flexWrap: "wrap",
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
                fontSize: "clamp(1.375rem,1.72vw,1.625rem)",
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
                flex: { sm: "1 0 auto" },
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
                    minWidth: 44,
                    minHeight: "clamp(48px,3.5vw,56px)",
                    whiteSpace: "nowrap",
                    ml: url === "/guide" ? "auto" : 0,
                    borderRadius: 0,
                    borderBottom: 3,
                    borderColor: path === url ? "primary.main" : "transparent",
                    px: { xs: 0.5, sm: 1.25 },
                    fontSize: "clamp(1rem,1.25vw,1.25rem)",
                    color: path === url ? "primary.main" : "text.secondary",
                    bgcolor: path === url ? "action.selected" : "transparent",
                  }}
                >
                  {url === "/guide" && (
                    <HelpOutline sx={{ mr: 0.75, fontSize: "1.125em" }} />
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
        {(path === "/" || path === "/csv") && (
          <Box
            data-ad-slot={placementSlot}
            data-ad-placement={path === "/" ? "home" : "csv"}
            sx={{
              display: "grid",
              justifyItems: "center",
              textAlign: "center",
              gridTemplateColumns: "minmax(0, 1fr)",
              mt: 6,
              "& > *": { maxWidth: "100%" },
              "&:empty": { display: "none" },
              "@media print": { display: "none" },
            }}
          />
        )}
      </Container>
    </Box>
  </ThemeProvider>,
);
window.addEventListener("pagehide", () => root.unmount());
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
if (import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("/sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then((reg) => reg.active?.postMessage(path))
    .catch(() => {});
