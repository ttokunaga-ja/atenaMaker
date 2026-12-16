import {
  Alert,
  Box,
  Button,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";
import PrintIcon from "@mui/icons-material/Print";
import { useEffect, useMemo, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { Output } from "./pdf";

GlobalWorkerOptions.workerSrc = worker;

const format = (value: number) => Number(value.toFixed(2));
const position = (part: number, whole: number) => `${(part / whole) * 100}%`;

export default function Preview({ output }: { output: Output }) {
  const { sheet, labels } = output;
  const [view, setView] = useState<"envelope" | "paper">("envelope");
  const [label, setLabel] = useState(0);

  const [zoom, setZoom] = useState(100);
  const [raster, setRaster] = useState<{
    output: Output;
    page: number;
    canvas?: HTMLCanvasElement;
  }>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const envelope = view === "envelope";
  const pageCount = Math.ceil(labels.length / sheet.faces);
  const index = Math.min(label, labels.length - 1);
  const current = envelope ? index : Math.floor(index / sheet.faces);
  const page = Math.floor(index / sheet.faces);
  const count = envelope ? labels.length : pageCount;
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
    const slot = index % sheet.faces;
    const x = sheet.originX + (slot % sheet.columns) * sheet.labelWidth;
    const y =
      sheet.originY + Math.floor(slot / sheet.columns) * sheet.labelHeight;
    target.width = envelope
      ? Math.ceil(sheet.labelWidth * scale)
      : source.width;
    target.height = envelope
      ? Math.ceil(sheet.labelHeight * scale)
      : source.height;
    const context = target.getContext("2d");
    if (envelope) {
      context?.drawImage(
        source,
        x * scale,
        y * scale,
        sheet.labelWidth * scale,
        sheet.labelHeight * scale,
        0,
        0,
        target.width,
        target.height,
      );
    } else {
      context?.drawImage(source, 0, 0);
    }
  }, [currentRaster, envelope, index, sheet]);

  const landscape = sheet.envelopeWidth > sheet.envelopeHeight;
  const stampInset = position(5, sheet.envelopeWidth);
  const stampPosition = landscape
    ? { right: stampInset }
    : { left: stampInset };
  const visit = (next: number) => {
    setLabel(envelope ? next : next * sheet.faces);
  };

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
      <Tabs
        value={view}
        onChange={(_, next: typeof view) => setView(next)}
        variant="fullWidth"
        aria-label="プレビューの種類"
        sx={{ borderBottom: 1, borderColor: "divider" }}
      >
        <Tab
          id="envelope-tab"
          aria-controls="print-preview-panel"
          value="envelope"
          label="封筒プレビュー"
        />
        <Tab
          id="paper-tab"
          aria-controls="print-preview-panel"
          value="paper"
          label="印刷プレビュー"
        />
      </Tabs>
      <Stack
        id="print-preview-panel"
        role="tabpanel"
        aria-labelledby={`${view}-tab`}
        spacing={2}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          useFlexGap
          gap={1}
        >
          <Stack direction="row" alignItems="center">
            <Button
              aria-label={envelope ? "前のラベル" : undefined}
              disabled={current <= 0}
              onClick={() => visit(current - 1)}
            >
              前へ
            </Button>
            <Typography variant="body2" aria-live="polite">
              {current + 1} / {count} {envelope ? "枚目" : "ページ"}
            </Typography>
            <Button
              aria-label={envelope ? "次のラベル" : undefined}
              disabled={current >= count - 1}
              onClick={() => visit(current + 1)}
            >
              次へ
            </Button>
          </Stack>
          <Stack direction="row" alignItems="center">
            <Button
              aria-label="プレビューを縮小"
              disabled={zoom <= 50}
              onClick={() => setZoom(zoom - 25)}
            >
              −
            </Button>
            <Typography variant="body2" aria-live="polite">
              {zoom}%
            </Typography>
            <Button
              aria-label="プレビューを拡大"
              disabled={zoom >= 200}
              onClick={() => setZoom(zoom + 25)}
            >
              ＋
            </Button>
          </Stack>
        </Stack>
        {currentRaster && !currentRaster.canvas ? (
          <Alert severity="error">
            プレビューを表示できません。PDFを保存して確認してください。
          </Alert>
        ) : (
          <Box
            aria-busy={!currentRaster}
            sx={(theme) => ({
              bgcolor: "grey.200",
              p: { xs: 1.5, sm: 3 },
              borderRadius: 1,
              overflow: "auto",
              ...theme.applyStyles("dark", { bgcolor: "grey.900" }),
            })}
          >
            <Box
              sx={{
                width: `${zoom}%`,
                maxWidth:
                  ((envelope ? (landscape ? 580 : 280) : 580) * zoom) / 100,
                mx: "auto",
                position: "relative",
                bgcolor: envelope ? "#fff9ef" : "common.white",
                aspectRatio: envelope
                  ? `${sheet.envelopeWidth} / ${sheet.envelopeHeight}`
                  : `${sheet.paperWidth} / ${sheet.paperHeight}`,
                boxShadow: 2,
              }}
            >
              {envelope && (
                <Box aria-hidden="true">
                  {sheet.back ? (
                    <Box
                      sx={{
                        position: "absolute",
                        inset: "0 0 auto",
                        height: landscape ? "27%" : "16%",
                        bgcolor: "#ac9271",
                        clipPath: "polygon(0 0, 100% 0, 77% 100%, 23% 100%)",
                        "&::after": {
                          content: '""',
                          position: "absolute",
                          inset: "0 0 1px",
                          bgcolor: "#f3e9da",
                          clipPath: "inherit",
                        },
                      }}
                    />
                  ) : (
                    <>
                      <Box
                        sx={{
                          position: "absolute",
                          top: position(5, sheet.envelopeHeight),
                          ...stampPosition,
                          width: position(22, sheet.envelopeWidth),
                          height: position(25, sheet.envelopeHeight),
                          border: "1px dashed #a6947d",
                        }}
                      />
                      {!landscape && sheet.zipFrame && (
                        <Stack
                          direction="row"
                          sx={{
                            position: "absolute",
                            top: position(10, sheet.envelopeHeight),
                            right: stampInset,
                            gap: "3%",
                            width: position(46, sheet.envelopeWidth),
                            height: position(8, sheet.envelopeHeight),
                          }}
                        >
                          {Array.from({ length: 7 }, (_, i) => (
                            <Box
                              key={i}
                              sx={{
                                flex: 1,
                                border: "1px solid #c6877f",
                                ...(i === 3 && { ml: "4%" }),
                              }}
                            />
                          ))}
                        </Stack>
                      )}
                    </>
                  )}
                </Box>
              )}
              <Box
                component="canvas"
                ref={canvas}
                aria-label={envelope ? "封筒プレビュー" : "印刷プレビュー"}
                sx={{
                  position: "absolute",
                  display: "block",
                  width: envelope
                    ? position(sheet.labelWidth, sheet.envelopeWidth)
                    : "100%",
                  height: envelope
                    ? position(sheet.labelHeight, sheet.envelopeHeight)
                    : "100%",
                  left: envelope
                    ? position(sheet.left, sheet.envelopeWidth)
                    : 0,
                  top: envelope ? position(sheet.top, sheet.envelopeHeight) : 0,
                  bgcolor: "common.white",
                  visibility: currentRaster?.canvas ? "visible" : "hidden",
                  ...(envelope && { outline: "1px dashed #a6947d" }),
                }}
              />
            </Box>
          </Box>
        )}
        <Stack spacing={0.5}>
          <Typography variant="body2">
            {sheet.envelope} {sheet.back ? "裏面" : "表面"}（
            {sheet.envelopeWidth} × {sheet.envelopeHeight} mm）・
            {sheet.vertical ? "縦書き" : "横書き"}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            ラベル {sheet.labelWidth} × {sheet.labelHeight} mm（封筒の左から{" "}
            {format(sheet.left)} mm、上から {format(sheet.top)} mm）
          </Typography>
          <Typography variant="body2" color="text.secondary">
            用紙 {sheet.paperWidth} × {sheet.paperHeight} mm・{sheet.faces} 面（
            {sheet.columns} 列 × {sheet.rows} 行）・{pageCount} 枚
          </Typography>
          <Typography variant="body2" color="text.secondary">
            用紙の余白（左右 {format(sheet.originX)} /{" "}
            {format(
              sheet.paperWidth -
                sheet.originX -
                sheet.columns * sheet.labelWidth,
            )}{" "}
            mm、上下 {format(sheet.originY)} /{" "}
            {format(
              sheet.paperHeight -
                sheet.originY -
                sheet.rows * sheet.labelHeight,
            )}{" "}
            mm）
          </Typography>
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
        {changed.length > 0 && (
          <Box component="details">
            <Box
              component="summary"
              sx={{ cursor: "pointer", minHeight: 44, py: 1 }}
            >
              文字サイズを調整したラベル（{changed.length} 枚）
            </Box>
            <Stack
              alignItems="flex-start"
              sx={{ maxHeight: 220, overflow: "auto" }}
            >
              {changed.map(({ fields, i }) => (
                <Button
                  key={i}
                  onClick={() => {
                    setLabel(i);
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
