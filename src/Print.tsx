import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  Paper,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import Preview from "./Preview";
import SettingsIcon from "@mui/icons-material/SettingsOutlined";
import DownloadIcon from "@mui/icons-material/Download";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import TableIcon from "@mui/icons-material/TableChartOutlined";
import PrinterIcon from "@mui/icons-material/PrintOutlined";
import CutIcon from "@mui/icons-material/ContentCut";
import EnvelopeIcon from "@mui/icons-material/MailOutline";
import ArrowIcon from "@mui/icons-material/ArrowForward";
import { useState, useEffectEvent, useEffect, useRef, useMemo } from "react";
import { readCsv, errors, hasHonorific, lineOf, type Row } from "./csv";
import { generate, type Output } from "./pdf";
import { defaults, papers, envelopes, sheetFor, type Settings } from "./sheet";
const steps = [
  ["入力", TableIcon],
  ["印刷", PrinterIcon],
  ["切る", CutIcon],
  ["貼る", EnvelopeIcon],
] as const;

function Workflow() {
  return (
    <Stack
      component="ol"
      aria-label="ご利用の流れ"
      direction="row"
      sx={{ p: 0, width: "100%", maxWidth: 680, listStyle: "none" }}
    >
      {steps.map(([label, Icon], i) => (
        <Stack
          key={label}
          component="li"
          alignItems="center"
          sx={{ position: "relative", flex: 1, gap: 1.25 }}
        >
          <Box
            sx={{
              display: "grid",
              placeItems: "center",
              borderRadius: "50%",
              width: { xs: 52, sm: 84 },
              aspectRatio: "1",
              color: "primary.main",
              bgcolor: "action.hover",
            }}
          >
            <Icon sx={{ fontSize: { xs: 28, sm: 42 } }} />
          </Box>
          <Typography fontWeight={600}>{label}</Typography>
          {i < steps.length - 1 && (
            <ArrowIcon
              sx={{
                position: "absolute",
                left: "100%",
                top: { xs: 26, sm: 42 },
                transform: "translate(-50%,-50%)",
                color: "text.secondary",
                fontSize: { xs: 16, sm: 24 },
              }}
            />
          )}
        </Stack>
      ))}
    </Stack>
  );
}

export default function Print() {
  const [rows, setRows] = useState<Row[]>([]),
    [excluded, setExcluded] = useState(new Set<Row>()),
    [settings, setSettings] = useState(defaults);
  const sheet = sheetFor(settings);
  const [expanded, setExpanded] = useState(false);
  const [previewRow, setPreviewRow] = useState<Row>();
  const [view, setView] = useState<"envelope" | "paper">("envelope");
  const [error, setError] = useState(""),
    [output, setOutput] = useState<Output>(),
    [file, setFile] = useState(""),
    [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    version = useRef(0);
  const [dragging, setDragging] = useState(false);
  const [dropError, setDropError] = useState("");
  const receive = useEffectEvent((files: FileList) => {
    if (files.length !== 1 || !/\.csv$/i.test(files[0].name)) {
      setDropError("CSVファイルを1つ選択してください。");
      return;
    }
    void load(files[0]);
  });
  useEffect(() => {
    let depth = 0;
    const enter = (event: DragEvent) => {
      if (!event.dataTransfer?.types.includes("Files")) return;
      depth++;
      setDragging(true);
    };
    const over = (event: DragEvent) => {
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    };
    const clear = () => {
      depth = 0;
      setDragging(false);
    };
    const leave = () => {
      if (--depth <= 0) clear();
    };
    const drop = (event: DragEvent) => {
      clear();
      if (!event.dataTransfer?.types.includes("Files")) return;
      event.preventDefault();
      receive(event.dataTransfer.files);
    };
    const controller = new AbortController();
    const options = { signal: controller.signal };
    window.addEventListener("dragenter", enter, options);
    window.addEventListener("dragover", over, options);
    window.addEventListener("dragleave", leave, options);
    window.addEventListener("drop", drop, options);
    window.addEventListener("dragend", clear, options);
    return () => controller.abort();
  }, []);
  const issues = useMemo(() => rows.map(errors), [rows]);
  const selected = useMemo(
    () => rows.filter((r) => !excluded.has(r)),
    [rows, excluded],
  );
  const invalid = rows.some((r, i) => !excluded.has(r) && issues[i].length);
  function switchSide(back: boolean) {
    change();
    setSettings((prev) => ({ ...prev, back, size: back ? 12 : 20 }));
  }
  function reset() {
    setDropError("");
    version.current++;
    setFile("");
    setRows([]);
    setPreviewRow(undefined);
    setView("envelope");
    switchSide(false);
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
        const result = await generate(selected, settings);
        if (!active) return;
        url = URL.createObjectURL(
          new Blob([new Uint8Array(result.bytes)], { type: "application/pdf" }),
        );
        setOutput({ url, ...result });
      } catch (e) {
        if (active) setError((e as Error).message);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [selected, settings, invalid]);
  function change() {
    setError("");
    setOutput(undefined);
  }
  const pick = (
    <>
      {dragging && (
        <Box
          aria-hidden="true"
          sx={{
            position: "fixed",
            inset: 0,
            zIndex: "modal",
            pointerEvents: "none",
            border: 4,
            borderColor: "primary.main",
            bgcolor: "action.hover",
            display: "grid",
            placeItems: "center",
          }}
        >
          <Paper elevation={5} sx={{ p: 3, fontWeight: 700 }}>
            ここにCSVをドロップ
          </Paper>
        </Box>
      )}
      {dropError && (
        <Alert severity="error" onClose={() => setDropError("")}>
          {dropError}
        </Alert>
      )}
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
    </>
  );
  const alert = error && <Alert severity="error">{error}</Alert>;
  if (!rows.length)
    return (
      <Stack
        component="section"
        gap={{ xs: 4, sm: 6 }}
        alignItems="center"
        sx={{ maxWidth: 820, mx: "auto", py: "clamp(16px,8vh,96px)" }}
      >
        {pick}
        <Box component="h1" sx={{ m: 0, width: "100%", fontSize: "inherit" }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={() => input.current?.click()}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 2,
              borderStyle: "dashed",
              borderWidth: 2,
              bgcolor: "background.paper",
              py: "clamp(32px,6vh,72px)",
              "&:hover": {
                borderStyle: "dashed",
                borderWidth: 2,
                bgcolor: "action.hover",
              },
            }}
          >
            <UploadFileIcon sx={{ fontSize: 52 }} />
            <Box
              component="span"
              sx={{
                px: 3,
                py: 1.5,
                borderRadius: 1,
                bgcolor: "primary.main",
                color: "primary.contrastText",
                fontSize: "1rem",
              }}
            >
              {loading ? "読み込み中…" : "CSVを選択"}
            </Box>
            <Typography component="span" color="text.secondary" variant="body2">
              または、この画面にCSVをドロップ
            </Typography>
          </Button>
        </Box>
        {alert}
        <Workflow />
      </Stack>
    );
  return (
    <>
      {pick}
      <Box
        component="h1"
        sx={{
          position: "absolute",
          width: "1px",
          height: "1px",
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        宛名PDF
      </Box>
      <Stack spacing={1}>
        <Stack
          direction="row"
          flexWrap="wrap"
          alignItems="center"
          useFlexGap
          gap={1.5}
        >
          <Stack direction="row" alignItems="center" sx={{ minWidth: 0 }}>
            <Button
              variant="outlined"
              onClick={() => input.current?.click()}
              sx={{
                textTransform: "none",
                minWidth: 0,
                overflowWrap: "anywhere",
              }}
            >
              {file}
            </Button>
            <Button onClick={reset}>クリア</Button>
          </Stack>
          <ToggleButtonGroup
            color="primary"
            exclusive
            aria-label="出力する面"
            value={settings.back ? "back" : "front"}
            onChange={(_, v) => {
              if (v) switchSide(v === "back");
            }}
          >
            <ToggleButton value="front">表面・宛名</ToggleButton>
            <ToggleButton value="back">裏面・差出人</ToggleButton>
          </ToggleButtonGroup>
          <TextField
            id="envelope"
            label="封筒の規格"
            select
            slotProps={{ select: { native: true } }}
            value={settings.envelope}
            onChange={(e) => {
              const envelope = e.target.value as Settings["envelope"];
              change();
              setSettings({
                ...settings,
                envelope,
                vertical: envelope.startsWith("長形"),
              });
            }}
          >
            {Object.entries(envelopes).map(([name, [w, h]]) => (
              <option key={name} value={name}>
                {name}（{w} × {h} mm）
              </option>
            ))}
          </TextField>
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

          <Button
            startIcon={<SettingsIcon />}
            variant="outlined"
            aria-expanded={expanded}
            aria-controls="display-settings"
            onClick={() => setExpanded(!expanded)}
          >
            詳細設定
          </Button>
          {output ? (
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              href={output.url}
              download="atena.pdf"
              sx={{ ml: "auto" }}
            >
              PDFを保存
            </Button>
          ) : (
            <Button
              variant="contained"
              startIcon={<DownloadIcon />}
              disabled
              sx={{ ml: "auto" }}
            >
              PDFを保存
            </Button>
          )}
        </Stack>
        <Paper
          id="display-settings"
          variant="outlined"
          sx={{
            display: expanded ? "grid" : "none",
            gridTemplateColumns: "repeat(auto-fit,minmax(165px,1fr))",
            alignItems: "center",
            p: 2,
            gap: 2,
          }}
        >
          {!settings.back && sheet.envelopeWidth < sheet.envelopeHeight && (
            <FormControlLabel
              label="既存の郵便番号枠をガイド表示"
              control={
                <Checkbox
                  checked={settings.zipFrame}
                  onChange={() => {
                    change();
                    setSettings({
                      ...settings,
                      zipFrame: !settings.zipFrame,
                    });
                  }}
                />
              }
            />
          )}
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
            label="氏名の基準サイズ"
            select
            slotProps={{ select: { native: true } }}
            value={settings.size}
            onChange={(e) => {
              change();
              setSettings({ ...settings, size: +e.target.value });
            }}
          >
            {(settings.back
              ? [10, 11, 12, 13]
              : [14, 16, 18, 20, 22, 24, 26]
            ).map((n) => (
              <option key={n} value={n}>
                {n} pt
              </option>
            ))}
          </TextField>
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

          <FormControlLabel
            label="用紙端を使う"
            control={
              <Checkbox
                checked={settings.edge}
                onChange={(_, edge) => {
                  change();
                  setSettings({ ...settings, edge });
                }}
              />
            }
          />
        </Paper>
        <Box
          component="details"
          open={invalid || undefined}
          sx={{ "&[open]": { maxHeight: 300, overflow: "auto" } }}
        >
          <Box
            component="summary"
            sx={{ cursor: "pointer", minHeight: 44, py: 1 }}
          >
            出力対象を選ぶ（{selected.length} / {rows.length}件）
          </Box>
          <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
            <Button
              onClick={() => {
                change();
                setExcluded(
                  new Set([...excluded].filter((r) => !rows.includes(r))),
                );
              }}
            >
              全選択
            </Button>
            <Button
              onClick={() => {
                change();
                setExcluded(new Set([...excluded, ...rows]));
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

        {selected.some(hasHonorific) && (
          <Alert severity="warning">
            氏名・法人名・部署名に敬称が含まれる行があります。敬称を別の列に入力すると、裏面で付与されません。
          </Alert>
        )}
        {alert ||
          (invalid ? (
            <Alert severity="error">
              エラーの行を除外するか、CSVを修正して再読み込みしてください。
            </Alert>
          ) : !selected.length ? (
            <Typography>対象を選んでください。</Typography>
          ) : output ? (
            <Preview
              output={output}
              rows={selected}
              selectedRow={previewRow}
              selectRow={setPreviewRow}
              view={view}
              setView={setView}
              setEdge={(edge) => {
                change();
                setSettings({ ...settings, edge });
              }}
            />
          ) : (
            <Typography role="status">PDFを生成しています…</Typography>
          ))}
      </Stack>
    </>
  );
}
