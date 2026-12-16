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
import Preview from "./Preview";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { useState, useEffect, useRef, useMemo } from "react";
import { readCsv, errors, lineOf, type Row } from "./csv";
import { generate, type Output } from "./pdf";
import { defaults, papers, envelopes, sheetFor, type Settings } from "./sheet";
export default function Print() {
  const [rows, setRows] = useState<Row[]>([]),
    [excluded, setExcluded] = useState(new Set<Row>()),
    [settings, setSettings] = useState(defaults),
    [copies, setCopies] = useState(1),
    [repeatSender, setRepeatSender] = useState(false);
  const sheet = sheetFor(settings);
  const [error, setError] = useState(""),
    [output, setOutput] = useState<Output>(),
    [file, setFile] = useState(""),
    [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    version = useRef(0);
  const issues = useMemo(() => rows.map(errors), [rows]);
  const recipients = rows.filter((r) => r.種別 !== "差出人");
  const senderCount = rows.length - recipients.length;
  const activeRows = useMemo(
    () => rows.filter((r) => (r.種別 === "差出人") === settings.back),
    [rows, settings.back],
  );
  const selected = useMemo(
    () => activeRows.filter((r) => !excluded.has(r)),
    [activeRows, excluded],
  );
  const recipientCount = recipients.filter(
    (r) => !excluded.has(r) && !errors(r).length,
  ).length;
  const canRepeat =
    settings.back && selected.length === 1 && recipientCount > 0;
  const matching = canRepeat && repeatSender;
  const quantity = matching ? recipientCount : copies;
  const invalid = rows.some(
    (r, i) =>
      !excluded.has(r) &&
      issues[i].length &&
      (r.種別 === "差出人") === settings.back,
  );
  function switchSide(back: boolean) {
    change();
    setSettings((prev) => ({ ...prev, back, size: back ? 12 : 20 }));
    setCopies(1);
    setRepeatSender(false);
  }
  function reset() {
    version.current++;
    setFile("");
    setRows([]);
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
        switchSide(data.every((row) => row.種別 === "差出人"));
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
        const result = await generate(
          Array.from({ length: quantity }, () => selected).flat(),
          settings,
        );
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
  }, [selected, settings, quantity, invalid, matching]);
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
            宛名 {recipients.length}件・差出人 {senderCount}件
          </Typography>
          <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
            <Button onClick={() => input.current?.click()}>変更</Button>
            <Button onClick={reset}>クリア</Button>
          </Stack>
          <Typography variant="h6" component="h2">
            貼り付け先
          </Typography>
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
          <ToggleButtonGroup
            color="primary"
            exclusive
            fullWidth
            aria-label="印刷する面"
            value={settings.back ? "back" : "front"}
            onChange={(_, v) => {
              if (v) switchSide(v === "back");
            }}
          >
            <ToggleButton value="front" disabled={!recipients.length}>
              表面・宛名
            </ToggleButton>
            <ToggleButton value="back" disabled={!senderCount}>
              裏面・差出人
            </ToggleButton>
          </ToggleButtonGroup>
          {rows.some(
            (r, i) =>
              issues[i].length &&
              !excluded.has(r) &&
              (r.種別 === "差出人") !== settings.back,
          ) && (
            <Alert severity="warning">
              もう一方の面に入力エラーがあります。切り替えて確認してください。
            </Alert>
          )}
          {!settings.back && sheet.envelopeWidth < sheet.envelopeHeight && (
            <FormControlLabel
              label="既存の郵便番号枠をガイド表示"
              control={
                <Checkbox
                  checked={settings.zipFrame}
                  onChange={() => {
                    change();
                    setSettings({ ...settings, zipFrame: !settings.zipFrame });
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
          <Typography variant="h6" component="h2">
            印刷用紙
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
          {canRepeat && (
            <FormControlLabel
              label={`選択中の有効な宛名と同じ枚数（${recipientCount}枚）`}
              control={
                <Checkbox
                  checked={matching}
                  onChange={() => {
                    change();
                    setRepeatSender(!repeatSender);
                  }}
                />
              }
            />
          )}
          <TextField
            id="print-copies"
            disabled={matching}
            label="部数"
            type="number"
            slotProps={{ htmlInput: { min: 1, max: 100 } }}
            value={quantity}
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
              印刷対象を選ぶ（{selected.length} / {activeRows.length}件）
            </Box>
            <Stack direction="row" flexWrap="wrap" useFlexGap gap={1}>
              <Button
                onClick={() => {
                  change();
                  setExcluded(
                    new Set(
                      [...excluded].filter((r) => !activeRows.includes(r)),
                    ),
                  );
                }}
              >
                全選択
              </Button>
              <Button
                onClick={() => {
                  change();
                  setExcluded(new Set([...excluded, ...activeRows]));
                }}
              >
                全解除
              </Button>
            </Stack>
            {rows.map(
              (r, i) =>
                (r.種別 === "差出人") === settings.back && (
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
                ),
            )}
          </Box>
        </Stack>
        <Stack
          component={Paper}
          variant="outlined"
          spacing={2}
          sx={{ p: { xs: 1.5, sm: 2 } }}
        >
          <Typography component="strong" fontWeight={700}>
            {settings.envelope}・{settings.back ? "裏面の差出人" : "表面の宛名"}
            　{sheet.labelWidth} × {sheet.labelHeight} mm
          </Typography>
          <Typography color="text.secondary">
            {sheet.faces > 0 && (
              <>
                <span>
                  {settings.paper}用紙{" "}
                  {Math.ceil((selected.length * quantity) / sheet.faces)}枚
                </span>
                （自動{sheet.faces}
                面）・実際のサイズ（100%）で印刷してください。
              </>
            )}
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
