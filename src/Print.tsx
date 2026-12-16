import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Link,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import PrintIcon from "@mui/icons-material/Print";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { useState, useEffect, useRef, useMemo } from "react";
import { readCsv, errors, lineOf, type Row } from "./csv";
import { generate, papers, type Settings } from "./pdf";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
GlobalWorkerOptions.workerSrc = worker;
type Output = { url: string; bytes: Uint8Array };
function Preview({ output }: { output: Output }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [page, setPage] = useState(1),
    [count, setCount] = useState(0),
    [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    const task = getDocument({ data: output.bytes.slice() });
    task.promise
      .then(async (doc) => {
        if (!active) return;
        setCount(doc.numPages);
        const p = await doc.getPage(page);
        if (!active) return;
        const c = canvas.current!;
        const viewport = p.getViewport({ scale: 1.6 });
        c.width = viewport.width;
        c.height = viewport.height;
        await p.render({ canvas: c, viewport }).promise;
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      void task.destroy();
    };
  }, [page, output]);
  const frame = useRef<HTMLIFrameElement>(null);
  return (
    <>
      <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          href={output.url}
          download="atena.pdf"
        >
          PDFを保存
        </Button>
        <Button
          variant="outlined"
          startIcon={<PrintIcon />}
          onClick={() => frame.current?.contentWindow?.print()}
        >
          印刷する
        </Button>
      </Stack>
      <Box
        component="iframe"
        sx={{
          position: "fixed",
          left: "-200vw",
          width: 1,
          height: 1,
          border: 0,
        }}
        ref={frame}
        title="印刷用PDF"
        src={output.url}
      />
      <Stack
        direction="row"
        justifyContent="center"
        alignItems="center"
        gap={1}
      >
        <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          前へ
        </Button>
        {page} / {count} ページ
        <Button disabled={page >= count} onClick={() => setPage(page + 1)}>
          次へ
        </Button>
      </Stack>
      {failed ? (
        <Alert severity="error">
          プレビューを表示できません。PDFを保存して確認してください。
        </Alert>
      ) : (
        <Box
          sx={(theme) => ({
            bgcolor: "grey.200",
            p: { xs: 1, sm: 2 },
            borderRadius: 1,
            ...theme.applyStyles("dark", {
              backgroundColor: theme.palette.grey[900],
            }),
          })}
        >
          <Box
            component="canvas"
            aria-label="印刷プレビュー"
            ref={canvas}
            sx={{
              display: "block",
              width: "100%",
              maxWidth: 580,
              height: "auto",
              bgcolor: "common.white",
              mx: "auto",
              boxShadow: 1,
            }}
          />
        </Box>
      )}
    </>
  );
}
const options: Settings = {
  paper: "A4",
  vertical: false,
  faces: 8,
  font: "sans",
  size: 16,
  lines: true,
};
export default function Print() {
  const [rows, setRows] = useState<Row[]>([]),
    [excluded, setExcluded] = useState(new Set<Row>()),
    [settings, setSettings] = useState(options),
    [copies, setCopies] = useState(1);
  const [error, setError] = useState(""),
    [output, setOutput] = useState<Output>(),
    [file, setFile] = useState(""),
    [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    version = useRef(0);
  const issues = useMemo(() => rows.map(errors), [rows]);
  const selected = useMemo(
    () => rows.filter((r) => !excluded.has(r)),
    [rows, excluded],
  );
  const invalid = rows.some((r, i) => !excluded.has(r) && issues[i].length);
  function reset() {
    version.current++;
    setFile("");
    setRows([]);
    setExcluded(new Set());
    setError("");
    setOutput(undefined);
    setLoading(false);
  }
  async function load(f?: File) {
    if (!f) return;
    reset();
    const id = version.current;
    setLoading(true);
    try {
      const data = await readCsv(f);
      if (id === version.current) {
        setRows(data);
        setFile(f.name);
      }
    } catch (e) {
      if (id === version.current) setError((e as Error).message);
    } finally {
      if (id === version.current) setLoading(false);
    }
  }
  useEffect(() => {
    if (!selected.length || invalid) return;
    let active = true,
      url = "";
    const timer = setTimeout(async () => {
      try {
        const bytes = await generate(
          Array.from({ length: copies }, () => selected).flat(),
          settings,
        );
        if (!active) return;
        url = URL.createObjectURL(
          new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
        );
        setOutput({ url, bytes });
      } catch (e) {
        if (active) setError((e as Error).message);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [selected, settings, copies, invalid]);
  function change() {
    setError("");
    setOutput(undefined);
  }
  const pick = (
    <input
      hidden
      ref={input}
      type="file"
      accept=".csv,text/csv"
      onChange={(e) => {
        void load(e.target.files?.[0]);
        e.target.value = "";
      }}
    />
  );
  const alert = error && <Alert severity="error">{error}</Alert>;
  if (!rows.length)
    return (
      <Stack
        component="section"
        spacing={2}
        alignItems="center"
        textAlign="center"
        sx={{ maxWidth: 760, mx: "auto", py: { xs: 2, sm: 5 } }}
      >
        {pick}
        <Typography variant="body2" color="text.secondary">
          A3・A4・A5・B5 普通紙
        </Typography>
        <Typography
          variant="h3"
          component="h1"
          sx={{ fontSize: { xs: "1.75rem", sm: "2.5rem" } }}
        >
          CSVから宛名ラベルを作成
        </Typography>
        <Typography color="text.secondary">
          印刷して、切り取って、貼るだけ。専用の用紙は不要です。
        </Typography>
        <Stack
          component={Paper}
          variant="outlined"
          spacing={2}
          alignItems="center"
          sx={{
            width: "100%",
            px: 2,
            py: { xs: 3, sm: 4 },
            borderStyle: "dashed",
            borderColor: "primary.main",
            bgcolor: "action.hover",
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void load(e.dataTransfer.files[0]);
          }}
        >
          <Box
            aria-hidden="true"
            sx={{
              width: 68,
              height: 86,
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 0.5,
              p: 1,
              border: 2,
              borderColor: "primary.main",
              borderRadius: 1,
              bgcolor: "background.paper",
              transform: "rotate(-7deg)",
              boxShadow: 2,
            }}
          >
            {Array.from({ length: 8 }, (_, i) => (
              <Box
                key={i}
                sx={{
                  borderRadius: 0.35,
                  bgcolor: i === 0 ? "primary.main" : "action.selected",
                  borderBottom: 2,
                  borderColor: i === 0 ? "primary.dark" : "divider",
                }}
              />
            ))}
          </Box>
          <Typography variant="h6" component="h2">
            {loading ? "読み込み中…" : "CSVをドラッグ＆ドロップ"}
          </Typography>
          <Button
            variant="contained"
            startIcon={<UploadFileIcon />}
            onClick={() => input.current?.click()}
          >
            CSVを選択する
          </Button>
          <Typography color="text.secondary">UTF-8・Shift_JIS 対応</Typography>
          {alert}
        </Stack>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={{ xs: 0, sm: 3 }}
          sx={{
            "& a": {
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 44,
            },
          }}
        >
          <Link href="/sample.csv" download>
            サンプルCSVをダウンロード
          </Link>
          <Link href="/csv">フォームからCSVを作成する →</Link>
        </Stack>
      </Stack>
    );
  return (
    <>
      <Typography variant="h3" component="h1" mb={3}>
        印刷プレビュー
      </Typography>
      {pick}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: {
            xs: "minmax(0, 1fr)",
            md: "minmax(0, 300px) minmax(0, 1fr)",
          },
          alignItems: "start",
        }}
      >
        <Stack
          component={Paper}
          variant="outlined"
          spacing={2}
          sx={{ p: { xs: 1.5, sm: 2 } }}
        >
          <Typography
            component="strong"
            fontWeight={700}
            sx={{ overflowWrap: "anywhere" }}
          >
            {file}
          </Typography>
          <Typography color="text.secondary">
            {rows.length}件中 {selected.length}件を選択
          </Typography>
          <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
            <Button onClick={() => input.current?.click()}>変更</Button>
            <Button onClick={reset}>クリア</Button>
          </Stack>
          <Typography variant="h6" component="h2">
            印刷設定
          </Typography>
          <TextField
            id="print-paper"
            label="用紙サイズ"
            select
            slotProps={{ select: { native: true } }}
            value={settings.paper}
            onChange={(e) => {
              change();
              setSettings({
                ...settings,
                paper: e.target.value as Settings["paper"],
              });
            }}
          >
            {Object.entries(papers).map(([key, [w, h]]) => (
              <option key={key} value={key}>
                {key === "B5" ? "JIS B5" : key}（{w} × {h} mm）
              </option>
            ))}
          </TextField>
          <Stack spacing={0.5}>
            <Typography id="print-direction-label" variant="body2">
              文字方向
            </Typography>
            <ToggleButtonGroup
              exclusive
              fullWidth
              aria-labelledby="print-direction-label"
              sx={{ "& .MuiToggleButton-root": { minHeight: 44 } }}
              value={settings.vertical ? "vertical" : "horizontal"}
              onChange={(_, direction: "vertical" | "horizontal" | null) => {
                if (direction === null) return;
                change();
                setSettings({
                  ...settings,
                  vertical: direction === "vertical",
                });
              }}
            >
              <ToggleButton value="horizontal">横書き</ToggleButton>
              <ToggleButton value="vertical">縦書き</ToggleButton>
            </ToggleButtonGroup>
          </Stack>
          <TextField
            id="print-faces"
            label="面数"
            select
            slotProps={{ select: { native: true } }}
            value={settings.faces}
            onChange={(e) => {
              change();
              setSettings({ ...settings, faces: +e.target.value });
            }}
          >
            {[4, 6, 8, 10, 12, 20].map((n) => (
              <option key={n} value={n}>
                {n}面（2列 × {n / 2}行）
              </option>
            ))}
          </TextField>
          <TextField
            id="print-font"
            label="書体"
            select
            slotProps={{ select: { native: true } }}
            value={settings.font}
            onChange={(e) => {
              change();
              setSettings({
                ...settings,
                font: e.target.value as typeof settings.font,
              });
            }}
          >
            <option value="sans">ゴシック</option>
            <option value="serif">明朝</option>
          </TextField>
          <TextField
            id="print-size"
            label="宛名サイズ"
            select
            slotProps={{ select: { native: true } }}
            value={settings.size}
            onChange={(e) => {
              change();
              setSettings({ ...settings, size: +e.target.value });
            }}
          >
            {[12, 14, 16, 18, 20].map((n) => (
              <option key={n} value={n}>
                {n} pt
              </option>
            ))}
          </TextField>
          <TextField
            id="print-copies"
            label="部数"
            type="number"
            slotProps={{ htmlInput: { min: 1, max: 100 } }}
            value={copies}
            onChange={(e) => {
              const n = Math.max(1, Math.min(100, Math.floor(+e.target.value)));
              if (n !== copies) {
                change();
                setCopies(n);
              }
            }}
          />
          <FormControlLabel
            label="切り取り線"
            control={
              <Checkbox
                checked={settings.lines}
                onChange={() => {
                  change();
                  setSettings({ ...settings, lines: !settings.lines });
                }}
              />
            }
          />
          <Box component="details" open={invalid || undefined}>
            <Box
              component="summary"
              sx={{ cursor: "pointer", minHeight: 44, py: 1 }}
            >
              印刷対象を選ぶ
            </Box>
            <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
              <Button
                onClick={() => {
                  change();
                  setExcluded(new Set());
                }}
              >
                全選択
              </Button>
              <Button
                onClick={() => {
                  change();
                  setExcluded(new Set(rows));
                }}
              >
                全解除
              </Button>
            </Stack>
            {rows.map((r, i) => (
              <FormControlLabel
                key={i}
                sx={{
                  m: 0,
                  display: "flex",
                  alignItems: "center",
                  overflowWrap: "anywhere",
                }}
                control={
                  <Checkbox
                    checked={!excluded.has(r)}
                    onChange={() => {
                      change();
                      const next = new Set(excluded);
                      if (!next.delete(r)) next.add(r);
                      setExcluded(next);
                    }}
                  />
                }
                label={
                  <>
                    {lineOf(r)}行目　{r.氏名 || r.法人名}
                    {issues[i].length > 0 && (
                      <Typography component="span" color="error.main">
                        {" "}
                        {issues[i].join("、")}
                      </Typography>
                    )}
                  </>
                }
              />
            ))}
          </Box>
        </Stack>
        <Stack
          component={Paper}
          variant="outlined"
          spacing={2}
          sx={{ p: { xs: 1.5, sm: 2 } }}
        >
          <Typography component="strong" fontWeight={700}>
            {settings.paper}用紙{" "}
            {Math.ceil((selected.length * copies) / settings.faces)}枚
          </Typography>
          <Typography color="text.secondary">
            実際のサイズ（100%）で印刷してください。
          </Typography>
          {alert ||
            (invalid ? (
              <Alert severity="error">
                エラーの行を除外するか、CSVを修正して再読み込みしてください。
              </Alert>
            ) : !selected.length ? (
              <Typography>対象を選んでください。</Typography>
            ) : output ? (
              <Preview output={output} />
            ) : (
              <Typography role="status">PDFを生成しています…</Typography>
            ))}
        </Stack>
      </Box>
    </>
  );
}
