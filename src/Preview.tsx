import {
  Alert,
  Box,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import { useLayoutEffect, useEffect, useMemo, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { Output } from "./pdf";
import { personName, type Row } from "./csv";
import { labelSize, cutPositions, stamp } from "./sheet";

GlobalWorkerOptions.workerSrc = worker;

const format = (value: number) => Number(value.toFixed(2));
const position = (part: number, whole: number) => `${(part / whole) * 100}%`;

function usePreviewSize(ratio: number, envelope: boolean, failed: boolean) {
  const frame = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0);
  const [requested, setZoom] = useState(100);
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const available = window.innerHeight - (rect.top + window.scrollY);
      // When the toolbar wraps, scrolling the page exposes the entire preview.
      const height =
        (available >= window.innerHeight * 0.55
          ? available
          : window.innerHeight * 0.75) -
        2 * parseFloat(style.paddingTop);
      setFit(
        Math.floor(
          Math.min(
            rect.width - 2 * parseFloat(style.paddingLeft),
            height * ratio,
          ),
        ),
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    const main = el.closest("main");
    if (main) observer.observe(main);
    const header = document.querySelector("header");
    if (header) observer.observe(header);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ratio, failed, envelope]);
  const shortSide = fit / Math.max(1, ratio);
  const minZoom = Math.min(
    100,
    Math.max(50, Math.ceil(((envelope ? 240 : 320) / shortSide) * 4) * 25),
  );
  const zoom = Math.max(minZoom, requested);
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const target = el.querySelector("canvas");
    if (!target || zoom <= 100) {
      el.scrollTo(0, 0);
      return;
    }
    const box = el.getBoundingClientRect(),
      label = target.getBoundingClientRect();
    el.scrollBy(
      label.x + label.width / 2 - box.x - el.clientWidth / 2,
      label.y + label.height / 2 - box.y - el.clientHeight / 2,
    );
  }, [zoom, fit, envelope]);
  return { frame, fit, zoom, minZoom, setZoom };
}

export default function Preview({
  output,
  rows,
  selectedRow,
  selectRow,
  view,
  setView,
  setEdge,
}: {
  output: Output;
  rows: Row[];
  selectedRow?: Row;
  selectRow: (row: Row) => void;
  view: "envelope" | "paper";
  setView: (view: "envelope" | "paper") => void;
  setEdge: (edge: boolean) => void;
}) {
  const { sheet, labels } = output;

  const [raster, setRaster] = useState<{
    output: Output;
    page: number;
    canvas?: HTMLCanvasElement;
  }>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const envelope = sheet.direct || view === "envelope";
  const cropped = envelope && !sheet.direct;
  const pageCount = Math.ceil(labels.length / sheet.faces);
  const index = Math.max(0, selectedRow ? rows.indexOf(selectedRow) : 0);
  const current = envelope ? index : Math.floor(index / sheet.faces);
  const page = Math.floor(index / sheet.faces);
  const count = envelope ? labels.length : pageCount;
  const cuts = envelope
    ? undefined
    : cutPositions(
        sheet,
        Math.min(sheet.faces, labels.length - page * sheet.faces),
      );
  const currentRaster =
    raster && raster.output === output && raster.page === page
      ? raster
      : undefined;
  const adjustments = labels[index];
  const changed = useMemo(
    () =>
      labels
        .map((fields, i) => ({
          fields: fields.filter(
            (field) => format(field.size) !== format(field.base),
          ),
          i,
        }))
        .filter(({ fields }) => fields.length),
    [labels],
  );

  useEffect(() => {
    let active = true;
    const task = getDocument({ data: output.bytes.slice() });
    task.promise
      .then(async (document) => {
        if (!active) return;
        const pdfPage = await document.getPage(page + 1);
        if (!active) return;
        const buffer = window.document.createElement("canvas");
        const viewport = pdfPage.getViewport({ scale: 1.6 });
        buffer.width = Math.ceil(viewport.width);
        buffer.height = Math.ceil(viewport.height);
        await pdfPage.render({ canvas: buffer, viewport }).promise;
        if (active) setRaster({ output, page, canvas: buffer });
      })
      .catch(() => {
        if (active) setRaster({ output, page });
      });
    return () => {
      active = false;
      void task.destroy();
    };
  }, [output, page]);

  useEffect(() => {
    const source = currentRaster?.canvas;
    const target = canvas.current;
    if (!source || !target) return;
    const scale = (1.6 * 72) / 25.4;
    const { x, y, width, height, rotated } = sheet.slots[index % sheet.faces];
    target.width = cropped ? Math.ceil(sheet.labelWidth * scale) : source.width;
    target.height = cropped
      ? Math.ceil(sheet.labelHeight * scale)
      : source.height;
    const context = target.getContext("2d");
    if (cropped) {
      if (rotated) context?.setTransform(0, -1, 1, 0, 0, target.height);
      context?.drawImage(
        source,
        x * scale,
        y * scale,
        width * scale,
        height * scale,
        0,
        0,
        rotated ? target.height : target.width,
        rotated ? target.width : target.height,
      );
    } else {
      if (sheet.rotate)
        context?.setTransform(-1, 0, 0, -1, target.width, target.height);
      context?.drawImage(source, 0, 0);
    }
  }, [currentRaster, cropped, index, sheet]);

  const landscape = sheet.envelopeWidth > sheet.envelopeHeight;
  const ratio = envelope
    ? sheet.envelopeWidth / sheet.envelopeHeight
    : sheet.paperWidth / sheet.paperHeight;
  const { frame, fit, zoom, minZoom, setZoom } = usePreviewSize(
    ratio,
    envelope,
    !!currentRaster && !currentRaster.canvas,
  );
  const stampInset = position(stamp.inset, sheet.envelopeWidth);
  const stampPosition = landscape
    ? { right: stampInset }
    : { left: stampInset };
  const visit = (next: number) => {
    selectRow(rows[envelope ? next : next * sheet.faces]);
  };

  return (
    <>
      <Stack
        direction={{ xs: "column", md: "row" }}
        sx={{ justifyContent: "space-between", alignItems: { md: "center" } }}
      >
        <Tabs
          value={envelope ? "envelope" : "paper"}
          onChange={(_, next: typeof view) => {
            setZoom(100);
            setView(next);
          }}
          aria-label="プレビューの種類"
          sx={{ borderBottom: 1, borderColor: "divider" }}
        >
          <Tab
            id="envelope-tab"
            aria-controls="print-preview-panel"
            value="envelope"
            label="封筒プレビュー"
          />
          {!sheet.direct && (
            <Tab
              id="paper-tab"
              aria-controls="print-preview-panel"
              value="paper"
              label="用紙配置"
            />
          )}
        </Tabs>
        <Stack
          direction="row"
          useFlexGap
          sx={{
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Stack direction="row" sx={{ alignItems: "center" }}>
            <Button
              aria-label={cropped ? "前のラベル" : undefined}
              disabled={current <= 0}
              onClick={() => visit(current - 1)}
            >
              前へ
            </Button>
            <Typography variant="body2" aria-live="polite">
              {current + 1} / {count} {envelope ? "枚目" : "ページ"}
            </Typography>
            <Button
              aria-label={cropped ? "次のラベル" : undefined}
              disabled={current >= count - 1}
              onClick={() => visit(current + 1)}
            >
              次へ
            </Button>
          </Stack>
          <Stack direction="row" sx={{ alignItems: "center" }}>
            <Button
              aria-label="プレビューを縮小"
              disabled={zoom <= minZoom}
              onClick={() => setZoom(zoom - 25)}
            >
              −
            </Button>
            <Typography variant="body2" aria-live="polite">
              {zoom}%
            </Typography>
            <Button
              aria-label="プレビューを拡大"
              disabled={zoom >= 300}
              onClick={() => setZoom(zoom + 25)}
            >
              ＋
            </Button>
            <Button
              onClick={() => {
                setZoom(100);
                frame.current?.scrollTo(0, 0);
              }}
            >
              全体表示
            </Button>
          </Stack>
        </Stack>
      </Stack>
      <Stack
        id="print-preview-panel"
        role="tabpanel"
        aria-labelledby={envelope ? "envelope-tab" : "paper-tab"}
        spacing={2}
      >
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: {
              xs: "minmax(0, 1fr)",
              md: envelope ? "minmax(0, 1fr)" : "minmax(0, 1fr) 256px",
            },
          }}
        >
          {currentRaster && !currentRaster.canvas ? (
            <Alert severity="error">
              プレビューを表示できません。PDFを保存して確認してください。
            </Alert>
          ) : (
            <Box
              ref={frame}
              role="region"
              aria-label="プレビュー表示領域"
              tabIndex={0}
              aria-busy={!currentRaster}
              sx={(theme) => ({
                bgcolor: "grey.200",
                p: 1.5,
                borderRadius: 1,
                overflow: "auto",
                alignSelf: "start",
                height: fit
                  ? `calc(${fit / ratio}px + ${theme.spacing(3)})`
                  : undefined,
                ...theme.applyStyles("dark", { bgcolor: "grey.900" }),
              })}
            >
              <Box
                sx={{
                  width: `${(fit * zoom) / 100}px`,
                  top: zoom < 100 ? `${(100 - zoom) / 2}%` : 0,
                  mx: "auto",
                  position: "relative",
                  bgcolor: "common.white",
                  aspectRatio: envelope
                    ? `${sheet.envelopeWidth} / ${sheet.envelopeHeight}`
                    : `${sheet.paperWidth} / ${sheet.paperHeight}`,
                  boxShadow: 2,
                }}
              >
                {envelope && (
                  <Box aria-hidden="true">
                    {sheet.postcode?.frame?.lefts.map((left) => (
                      <Box
                        key={left}
                        data-postcode-box
                        sx={{
                          position: "absolute",
                          left: position(left, sheet.envelopeWidth),
                          top: position(
                            sheet.postcode!.frame!.top,
                            sheet.envelopeHeight,
                          ),
                          width: position(
                            sheet.postcode!.frame!.width,
                            sheet.envelopeWidth,
                          ),
                          height: position(
                            sheet.postcode!.frame!.height,
                            sheet.envelopeHeight,
                          ),
                          outline: "1px solid #e5533d",
                        }}
                      />
                    ))}
                    {sheet.back ? (
                      !sheet.upright && (
                        <Box
                          sx={{
                            position: "absolute",
                            inset: "0 0 auto",
                            height: landscape ? "27%" : "16%",
                            bgcolor: "#c6cbcf",
                            clipPath:
                              "polygon(0 0, 100% 0, 77% 100%, 23% 100%)",
                            "&::after": {
                              content: '""',
                              position: "absolute",
                              inset: "0 0 1px",
                              bgcolor: "#f4f6f8",
                              clipPath: "inherit",
                            },
                          }}
                        />
                      )
                    ) : (
                      <Box
                        sx={{
                          position: "absolute",
                          top: position(stamp.inset, sheet.envelopeHeight),
                          ...stampPosition,
                          zIndex: 1,
                          pointerEvents: "none",
                          width: position(stamp.width, sheet.envelopeWidth),
                          height: position(stamp.height, sheet.envelopeHeight),
                          border: "1px dashed #b6bfc4",
                        }}
                      />
                    )}
                  </Box>
                )}
                <Box
                  component="canvas"
                  ref={canvas}
                  aria-label={envelope ? "封筒プレビュー" : "用紙配置"}
                  sx={{
                    position: "absolute",
                    display: "block",
                    width: cropped
                      ? position(sheet.labelWidth, sheet.envelopeWidth)
                      : "100%",
                    height: cropped
                      ? position(sheet.labelHeight, sheet.envelopeHeight)
                      : "100%",
                    left: cropped
                      ? position(sheet.left, sheet.envelopeWidth)
                      : 0,
                    top: cropped
                      ? position(sheet.top, sheet.envelopeHeight)
                      : 0,
                    // Keep the envelope guides visible under a full-page print.
                    ...(sheet.direct
                      ? { mixBlendMode: "multiply" }
                      : { bgcolor: "common.white" }),
                    visibility: currentRaster?.canvas ? "visible" : "hidden",
                    ...(cropped && { outline: "1px dashed #b6bfc4" }),
                  }}
                />
              </Box>
            </Box>
          )}
          {!envelope && (
            <Stack
              spacing={2}
              sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 1 }}
            >
              <Typography variant="h6" component="h2">
                裁断ガイド
              </Typography>
              <ToggleButtonGroup
                exclusive
                orientation="vertical"
                value={sheet.edge ? "edge" : "center"}
                aria-label="ラベルの配置"
                onChange={(_, value) => {
                  if (value) setEdge(value === "edge");
                }}
              >
                <ToggleButton value="edge">用紙端を使う</ToggleButton>
                <ToggleButton value="center">通常配置</ToggleButton>
              </ToggleButtonGroup>
              <Typography variant="body2">
                ラベル　{labelSize(sheet)}
              </Typography>
              <Typography variant="body2">
                1枚あたり最大 {sheet.faces} 面
              </Typography>
              {cuts && (
                <Typography variant="body2">
                  {cuts.x.length || cuts.y.length
                    ? `このページの裁断位置　縦 ${cuts.x.length} 本・横 ${cuts.y.length} 本`
                    : "裁断不要"}
                </Typography>
              )}
              <Typography variant="body2">
                印刷設定　片面・実際のサイズ（100%）
              </Typography>
            </Stack>
          )}
        </Box>
        {envelope && (
          <Stack
            component="nav"
            aria-label="プレビューする住所"
            direction="row"
            spacing={1.5}
            sx={{ overflowX: "auto", p: 0.5, justifyContent: "safe center" }}
          >
            {rows.map((row, i) => (
              <Button
                key={i}
                variant="outlined"
                aria-pressed={i === index}
                onClick={(e) => {
                  selectRow(row);
                  e.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
                sx={{
                  flex: "0 0 auto",
                  width: { xs: 175, md: 240 },
                  overflowWrap: "anywhere",
                  minWidth: 150,
                  minHeight: 60,
                  textAlign: "left",
                  textTransform: "none",
                  borderColor: i === index ? "primary.main" : "divider",
                  bgcolor: i === index ? "action.selected" : "background.paper",
                }}
              >
                <Stack sx={{ alignItems: "center" }}>
                  {row.法人名 && (
                    <Typography variant="body2">{row.法人名}</Typography>
                  )}
                  <strong>{personName(row) || row.部署名}</strong>
                </Stack>
              </Button>
            ))}
          </Stack>
        )}
        <Box component="details">
          <Box
            component="summary"
            sx={{ cursor: "pointer", minHeight: 44, py: 1 }}
          >
            寸法と文字サイズ
          </Box>
          <Stack spacing={0.5}>
            <Typography variant="body2">
              {sheet.envelope} {sheet.back ? "裏面" : "表面"}（
              {sheet.envelopeWidth} × {sheet.envelopeHeight} mm）・
              {sheet.vertical ? "縦書き" : "横書き"}
            </Typography>
            {sheet.direct ? (
              <Typography variant="body2" color="text.secondary">
                封筒に直接印刷・{pageCount} 枚・実際のサイズ（100%）
              </Typography>
            ) : (
              <>
                <Typography variant="body2" color="text.secondary">
                  {sheet.back
                    ? `ラベル ${labelSize(sheet)}（左から ${format(sheet.left)} mm、下から ${format(sheet.envelopeHeight - sheet.top - sheet.labelHeight)} mm）`
                    : `ラベル ${labelSize(sheet)}（表面中央）`}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  用紙 {sheet.paperWidth} × {sheet.paperHeight} mm・
                  {sheet.faces} 面・{pageCount} 枚
                </Typography>
              </>
            )}
            {envelope && adjustments && (
              <Typography variant="body2" color="text.secondary">
                文字サイズ　
                {adjustments
                  .map(
                    ({ field, base, size }) =>
                      `${field} ${format(size) === format(base) ? format(size) : `${format(base)} → ${format(size)}`} pt`,
                  )
                  .join("、")}
              </Typography>
            )}
          </Stack>
        </Box>
        {changed.length > 0 && (
          <Box component="details">
            <Box
              component="summary"
              sx={{ cursor: "pointer", minHeight: 44, py: 1 }}
            >
              文字サイズを調整した{sheet.direct ? "封筒" : "ラベル"}（
              {changed.length} 枚）
            </Box>
            <Stack
              sx={{
                alignItems: "flex-start",
                maxHeight: 220,
                overflow: "auto",
              }}
            >
              {changed.map(({ fields, i }) => (
                <Button
                  key={i}
                  onClick={() => {
                    selectRow(rows[i]);
                    setZoom(100);
                    setView("envelope");
                  }}
                  sx={{ textAlign: "left" }}
                >
                  {i + 1} 枚目　
                  {fields
                    .map(
                      ({ field, base, size }) =>
                        `${field} ${format(base)} → ${format(size)} pt（${Math.round((100 * size) / base)}%）`,
                    )
                    .join("、")}
                </Button>
              ))}
            </Stack>
          </Box>
        )}
      </Stack>
    </>
  );
}
