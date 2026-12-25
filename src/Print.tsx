import type { AddressBook } from "./useAddressBook";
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
import inputArt from "./workflow/input.webp";
import printArt from "./workflow/print.webp";
import cutArt from "./workflow/cut.webp";
import pasteArt from "./workflow/paste.webp";
import { useState, useEffectEvent, useEffect, useRef, useMemo } from "react";
import {
  personName,
  readCsv,
  errors,
  hasHonorific,
  lineOf,
  type Row,
} from "./csv";
import { generate, type Output } from "./pdf";
import {
  defaults,
  papers,
  envelopes,
  namePoints,
  sheetFor,
  type Settings,
} from "./sheet";
// Millimeters, in half-millimeter steps from -5 to 5.
const offsets = Array.from({ length: 21 }, (_, i) => i / 2 - 5);
const steps = [
  ["入力", inputArt],
  ["印刷", printArt],
  ["切る", cutArt],
  ["貼る", pasteArt],
] as const;

function Workflow() {
  return (
    <Box
      component="ol"
      aria-label="ご利用の流れ"
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "repeat(2,1fr)", md: "repeat(4,1fr)" },
        rowGap: 3,
        p: 0,
        m: 0,
        width: "100%",
        listStyle: "none",
      }}
    >
      {steps.map(([label, art], i) => (
        <Stack
          key={label}
          component="li"
          sx={{ alignItems: "center", position: "relative", gap: 1 }}
        >
          <Box
            component="img"
            src={art}
            alt=""
            draggable={false}
            width={626}
            height={626}
            sx={{ width: "88%", height: "auto" }}
          />
          <Typography
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              fontWeight: 700,
              fontSize: "clamp(1rem,1.6vw,1.5rem)",
              "&::before": {
                content: '"' + (i + 1) + '"',
                display: "grid",
                placeItems: "center",
                borderRadius: "50%",
                width: "1.6em",
                height: "1.6em",
                fontSize: "0.8em",
                bgcolor: "primary.main",
                color: "primary.contrastText",
              },
            }}
          >
            {label}
          </Typography>
          {i < 3 && (
            <Box
              component="svg"
              viewBox="0 0 60 24"
              aria-hidden="true"
              sx={{
                position: "absolute",
                left: "100%",
                top: "44%",
                transform: "translate(-50%,-50%)",
                width: "17%",
                color: "primary.main",
                display: { xs: i === 1 ? "none" : "block", md: "block" },
              }}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <path d="M3 18 Q20 4 52 11" strokeDasharray="2 6" />
              <path d="M47 3 L56 12 L45 19" strokeLinejoin="round" />
            </Box>
          )}
        </Stack>
      ))}
    </Box>
  );
}

export default function Print({
  book,
  edit,
}: {
  book: AddressBook;
  edit: () => void;
}) {
  const {
    rows,
    file,
    settings,
    setSettings,
    excluded,
    setExcluded,
    previewRow,
    setPreviewRow,
  } = book;
  const sheet = sheetFor(settings);
  const [expanded, setExpanded] = useState(false);

  const [view, setView] = useState<"envelope" | "paper">("envelope");
  const [error, setError] = useState(""),
    [output, setOutput] = useState<Output>(),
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
    return () => {
      controller.abort();
      version.current++;
    };
  }, []);
  const issues = useMemo(() => rows.map(errors), [rows]);
  const selected = useMemo(
    () => rows.filter((r) => !excluded.has(r)),
    [rows, excluded],
  );
  const invalid = rows.some((r, i) => !excluded.has(r) && issues[i].length);
  function switchSide(back: boolean) {
    change();
    setSettings((prev) => ({ ...prev, back, size: back ? 12 : defaults.size }));
  }
  function canDiscard() {
    return (
      !book.dirty ||
      window.confirm("一覧と入力中の未保存の変更を破棄しますか？")
    );
  }
  function reset() {
    if (!canDiscard()) return;
    version.current++;
    book.replace([], "");
    setDropError("");
    setLoading(false);
    setView("envelope");
    switchSide(false);
  }
  async function load(f?: File) {
    if (!f || !canDiscard()) return;
    const id = ++version.current;
    setDropError("");
    setLoading(true);
    try {
      const data = await readCsv(f);
      if (id !== version.current) return;
      book.replace(data, f.name);
      setView("envelope");
      switchSide(false);
    } catch (e) {
      if (id === version.current) setDropError((e as Error).message);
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
        sx={{
          gap: { xs: 3, sm: 5 },
          alignItems: "center",
          maxWidth: 1440,
          mx: "auto",
          py: "clamp(16px,5vh,72px)",
        }}
      >
        {pick}
        <Box
          component="h1"
          sx={{ m: 0, width: "100%", maxWidth: 820, fontSize: "inherit" }}
        >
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
              py: "clamp(12px,2vh,32px)",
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
          useFlexGap
          sx={{ flexWrap: "wrap", alignItems: "center", gap: 1 }}
        >
          <Stack
            direction="row"
            sx={{ flexWrap: "wrap", alignItems: "center", minWidth: 0 }}
          >
            <Button
              variant="outlined"
              onClick={() => input.current?.click()}
              sx={{
                textTransform: "none",
                minWidth: 0,
                overflowWrap: "anywhere",
              }}
            >
              {file || "CSVを開く"}
            </Button>
            <Button onClick={edit}>住所録を編集</Button>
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
            sx={{ width: "14.5em", maxWidth: "100%" }}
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
              });
            }}
          >
            {Object.entries(envelopes).map(([name, [w, h]]) => (
              <option key={name} value={name}>
                {name} {w}×{h} mm
              </option>
            ))}
          </TextField>
          <TextField
            id="print-paper"
            sx={{ width: "12.5em", maxWidth: "100%" }}
            label="用紙サイズ"
            select
            slotProps={{ select: { native: true } }}
            value={settings.direct ? "direct" : settings.paper}
            onChange={(e) => {
              change();
              const { value } = e.target;
              if (value === "direct") {
                setView("envelope");
                setSettings({ ...settings, direct: true });
              } else
                setSettings({
                  ...settings,
                  direct: false,
                  paper: value as Settings["paper"],
                });
            }}
          >
            {Object.entries(papers).map(([key, [w, h]]) => (
              <option key={key} value={key}>
                {key === "B5" ? "JIS B5" : key} {w}×{h} mm
              </option>
            ))}
            <option value="direct">封筒に直接印刷</option>
          </TextField>
          {settings.direct && (
            <FormControlLabel
              label="郵便番号枠つきの封筒"
              control={
                <Checkbox
                  checked={settings.frame}
                  onChange={(_, frame) => {
                    change();
                    setSettings({ ...settings, frame });
                  }}
                />
              }
            />
          )}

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
                {namePoints(n, sheet.sizes)} pt
              </option>
            ))}
          </TextField>
          {settings.direct ? (
            <>
              {(
                [
                  ["offsetX", "左右の補正", "右", "左"],
                  ["offsetY", "上下の補正", "下", "上"],
                ] as const
              ).map(([key, label, plus, minus]) => (
                <TextField
                  key={key}
                  id={`print-${key}`}
                  label={label}
                  select
                  slotProps={{ select: { native: true } }}
                  value={settings[key]}
                  onChange={(e) => {
                    change();
                    setSettings({ ...settings, [key]: +e.target.value });
                  }}
                >
                  {offsets.map((n) => (
                    <option key={n} value={n}>
                      {n
                        ? `${n > 0 ? plus : minus}へ ${Math.abs(n)} mm`
                        : "なし"}
                    </option>
                  ))}
                </TextField>
              ))}
              <FormControlLabel
                label="180度回転"
                control={
                  <Checkbox
                    checked={settings.rotate}
                    onChange={(_, rotate) => {
                      change();
                      setSettings({ ...settings, rotate });
                    }}
                  />
                }
              />
            </>
          ) : (
            <>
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
            </>
          )}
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
          <Stack direction="row" useFlexGap sx={{ flexWrap: "wrap", gap: 1 }}>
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
                  {lineOf(r) ? lineOf(r) + "行目" : i + 1 + "件目"}　
                  {personName(r) || r.法人名}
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
            名前に含まれる敬称は裏面にも表示されます。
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
