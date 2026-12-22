import { useAddressBook } from "./useAddressBook";
import { pages as routes, site, pageData } from "../scripts/site-pages.mjs";
import { lazy, Suspense, useState, useEffect } from "react";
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
import HelpOutlined from "@mui/icons-material/HelpOutlined";
import { Info, documents } from "./Info";
import { theme } from "./theme";
const Print = lazy(() => import("./Print"));
const Builder = lazy(() => import("./Builder"));
const currentPath = () => location.pathname.replace(/\/$/, "") || "/";
function App() {
  const book = useAddressBook();
  const [path, setPath] = useState(currentPath);
  const [visited, setVisited] = useState(path === "/csv");
  function show(next: string) {
    if (next === "/csv") setVisited(true);
    setPath(next);
  }
  function navigate(next: string) {
    if (next !== path) history.pushState(null, "", next);
    show(next);
    window.scrollTo(0, 0);
  }
  useEffect(() => {
    const pop = () => show(currentPath());
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    const route = routes.find((r) => r.path === path);
    if (!route) return;
    document.title = route.heading + " | atenaMaker";
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical) canonical.href = site + path;
    for (const [selector, value] of [
      ["name=description", route.description],
      ['property="og:description"', route.description],
      ['property="og:title"', document.title],
      ['property="og:url"', site + path],
    ]) {
      const meta = document.querySelector<HTMLMetaElement>(
        "meta[" + selector + "]",
      );
      if (meta) meta.content = value;
    }
    const structured = document.querySelector(
      'script[type="application/ld+json"]',
    );
    if (structured) structured.textContent = JSON.stringify(pageData(route));
    if (import.meta.env.PROD && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then((reg) => reg.active?.postMessage(path))
        .catch(() => {});
  }, [path]);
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
  return (
    <ThemeProvider theme={theme} defaultMode="system" storageManager={null}>
      <CssBaseline enableColorScheme />
      <Box
        onClick={(event) => {
          const link = (event.target as Element).closest("a");
          if (
            !link ||
            event.defaultPrevented ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey ||
            link.target ||
            link.hasAttribute("download")
          )
            return;
          const url = new URL(link.href);
          if (
            url.origin !== location.origin ||
            url.hash ||
            url.search ||
            !Object.hasOwn(pages, url.pathname)
          )
            return;
          event.preventDefault();
          navigate(url.pathname);
        }}
        sx={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}
      >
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
                      borderColor:
                        path === url ? "primary.main" : "transparent",
                      px: { xs: 0.5, sm: 1.25 },
                      fontSize: "clamp(1rem,1.25vw,1.25rem)",
                      color: path === url ? "primary.main" : "text.secondary",
                      bgcolor: path === url ? "action.selected" : "transparent",
                    }}
                  >
                    {url === "/guide" && (
                      <HelpOutlined sx={{ mr: 0.75, fontSize: "1.125em" }} />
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
            {visited && (
              <Builder
                key={book.generation}
                active={path === "/csv"}
                book={book}
                print={() => navigate("/")}
              />
            )}
            {path === "/" ? (
              <Print book={book} edit={() => navigate("/csv")} />
            ) : (
              path !== "/csv" && <Info path={path} />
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
    </ThemeProvider>
  );
}
const root = createRoot(document.getElementById("root")!);
root.render(<App />);
window.addEventListener("pagehide", () => root.unmount());
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
