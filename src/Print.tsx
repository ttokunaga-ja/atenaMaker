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
      <div className="actions">
        <a className="primary" href={output.url} download="atena.pdf">
          PDFを保存
        </a>
        <button onClick={() => frame.current?.contentWindow?.print()}>
          印刷する
        </button>
      </div>
      <iframe
        className="printer"
        ref={frame}
        title="印刷用PDF"
        src={output.url}
      />
      <div className="actions pager">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          前へ
        </button>
        {page} / {count} ページ
        <button disabled={page >= count} onClick={() => setPage(page + 1)}>
          次へ
        </button>
      </div>
      {failed ? (
        <p className="error">
          プレビューを表示できません。PDFを保存して確認してください。
        </p>
      ) : (
        <canvas aria-label="印刷プレビュー" ref={canvas} />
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
  const alert = error && (
    <p role="alert" className="error">
      {error}
    </p>
  );
  if (!rows.length)
    return (
      <section className="intro">
        {pick}
        <span className="eyebrow">A3・A4・A5・B5 普通紙　 /　 宛名ラベル</span>
        <h1>CSVから宛名ラベルを作成</h1>
        <p className="muted">
          印刷して、切り取って、貼るだけ。専用の用紙は不要です。
        </p>
        <div
          className="drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void load(e.dataTransfer.files[0]);
          }}
        >
          <svg width="68" height="78" viewBox="0 0 68 78" aria-hidden="true">
            <rect
              x="7"
              y="3"
              width="54"
              height="72"
              rx="5"
              fill="white"
              stroke="#116456"
              strokeWidth="2"
            />
            {Array.from({ length: 8 }, (_, i) => (
              <rect
                key={i}
                x={14 + (i % 2) * 22}
                y={11 + Math.floor(i / 2) * 15}
                width="18"
                height="11"
                rx="2"
                fill={i === 0 ? "#167662" : "#c7e5da"}
              />
            ))}
          </svg>
          <h2>{loading ? "読み込み中…" : "CSVをドラッグ＆ドロップ"}</h2>
          <button className="primary" onClick={() => input.current?.click()}>
            CSVを選択する
          </button>
          <p className="muted">UTF-8・Shift_JIS 対応</p>
          {alert}
        </div>
        <div className="links">
          <a href="/sample.csv" download>
            サンプルCSVをダウンロード
          </a>
          <a href="/csv">フォームからCSVを作成する →</a>
        </div>
      </section>
    );
  return (
    <>
      <h1>印刷プレビュー</h1>
      {pick}
      <div className="workspace">
        <aside className="card">
          <strong>{file}</strong>
          <p>
            {rows.length}件中 {selected.length}件を選択
          </p>
          <div className="actions">
            <button onClick={() => input.current?.click()}>変更</button>
            <button onClick={reset}>クリア</button>
          </div>
          <h2>印刷設定</h2>
          <label>
            用紙サイズ
            <select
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
            </select>
          </label>
          <label>
            文字方向
            <select
              value={settings.vertical ? "vertical" : "horizontal"}
              onChange={(e) => {
                change();
                setSettings({
                  ...settings,
                  vertical: e.target.value === "vertical",
                });
              }}
            >
              <option value="horizontal">横書き</option>
              <option value="vertical">縦書き</option>
            </select>
          </label>
          <label>
            面数
            <select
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
            </select>
          </label>
          <label>
            書体
            <select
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
            </select>
          </label>
          <label>
            宛名サイズ
            <select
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
            </select>
          </label>
          <label>
            部数
            <input
              type="number"
              min="1"
              max="100"
              value={copies}
              onChange={(e) => {
                const n = Math.max(
                  1,
                  Math.min(100, Math.floor(+e.target.value)),
                );
                if (n !== copies) {
                  change();
                  setCopies(n);
                }
              }}
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.lines}
              onChange={() => {
                change();
                setSettings({ ...settings, lines: !settings.lines });
              }}
            />{" "}
            切り取り線
          </label>
          <details open={invalid || undefined}>
            <summary>印刷対象を選ぶ</summary>
            <div className="actions">
              <button
                onClick={() => {
                  change();
                  setExcluded(new Set());
                }}
              >
                全選択
              </button>
              <button
                onClick={() => {
                  change();
                  setExcluded(new Set(rows));
                }}
              >
                全解除
              </button>
            </div>
            {rows.map((r, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={!excluded.has(r)}
                  onChange={() => {
                    change();
                    const next = new Set(excluded);
                    if (!next.delete(r)) next.add(r);
                    setExcluded(next);
                  }}
                />{" "}
                {lineOf(r)}行目　{r.氏名 || r.法人名}
                {issues[i].length > 0 && (
                  <span className="error"> {issues[i].join("、")}</span>
                )}
              </label>
            ))}
          </details>
        </aside>
        <section className="preview">
          <strong>
            {settings.paper}用紙{" "}
            {Math.ceil((selected.length * copies) / settings.faces)}枚
          </strong>
          　実際のサイズ（100%）で印刷してください。
          {alert ||
            (invalid ? (
              <p role="alert" className="error">
                エラーの行を除外するか、CSVを修正して再読み込みしてください。
              </p>
            ) : !selected.length ? (
              <p>対象を選んでください。</p>
            ) : output ? (
              <Preview output={output} />
            ) : (
              <p>PDFを生成しています…</p>
            ))}
        </section>
      </div>
    </>
  );
}
