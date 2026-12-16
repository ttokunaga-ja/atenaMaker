import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
const Print = lazy(() => import("./Print"));
const Builder = lazy(() => import("./Builder"));
const path = location.pathname.replace(/\/$/, "") || "/";
const pages = {
  "/": "宛名印刷",
  "/csv": "CSV作成",
  "/guide": "使い方",
  "/privacy": "プライバシー",
};
function Info() {
  return (
    <article className="card prose">
      {path === "/privacy" ? (
        <>
          <h1>プライバシー</h1>
          <p>
            CSV、郵便番号、住所、氏名、生成したPDFはブラウザ内で処理します。サイトに送信せず、ブラウザの保存領域にも記録しません。解析サービスは使用しません。
          </p>
          <p>
            アプリ本体、フォント、CSV作成用の郵便番号辞書などの静的ファイルのみ、オフライン利用のためにキャッシュします。配信元には通常のアクセス情報が届きます。
          </p>
          <p>
            ページを離れる前に必要なファイルを保存してください。保存したファイル、ブラウザの入力履歴、印刷先や共有プリンターの履歴はご自身で管理してください。
          </p>
        </>
      ) : (
        <>
          <h1>使い方</h1>
          <h2>1　宛名を用意する</h2>
          <p>
            <a href="/csv">CSV作成</a>で宛名を追加して保存するか、
            <a href="/sample.csv" download>
              サンプルCSV
            </a>
            を参考に表計算ソフトで用意します。郵便番号は先頭の0が消えないよう文字列で扱います。
          </p>
          <p>
            先頭行に「郵便番号」「住所1」と「氏名」または「法人名」が必要です。任意列は「種別」「住所2」「部署名」「役職名」「敬称」。種別は宛名または差出人です。宛名は氏名があれば様、法人のみなら御中、差出人には敬称を付けません。
          </p>
          <p>
            UTF-8・Shift_JIS
            に対応。列順は自由です。未定義の列は読み込まれず、CSVを再出力しても残りません。出力はUTF-8
            BOM付きです。
          </p>
          <h2>2　印刷内容を確認する</h2>
          <p>
            <a href="/">宛名印刷</a>
            にCSVを読み込み、対象と面数を選びます。長い住所には4面や6面がおすすめです。修正するときはCSV作成でファイルを開き直してください。
          </p>
          <h2>3　実際のサイズで印刷する</h2>
          <p>
            プレビューと同じ用紙（A3・A4・A5・JIS
            B5）、倍率100%、片面を選び、試し刷りしてから切り取り線に沿って裁断してください。印刷画面が開かない場合はPDFを保存して開いてください。
          </p>
        </>
      )}
    </article>
  );
}
const root = createRoot(document.getElementById("root")!);
root.render(
  <>
    <header>
      <div>
        <a className="brand" href="/">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="9" fill="#116456" />
            <path
              d="M6 9h20v14H6z M6 9l10 8L26 9"
              stroke="white"
              strokeWidth="1.7"
              fill="none"
            />
          </svg>
          atenaMaker
        </a>
        <nav>
          {Object.entries(pages).map(([url, title]) => (
            <a
              key={url}
              href={url}
              aria-current={path === url ? "page" : undefined}
            >
              {title}
            </a>
          ))}
        </nav>
      </div>
    </header>
    <main>
      <Suspense fallback="読み込み中…">
        {path === "/csv" ? <Builder /> : path === "/" ? <Print /> : <Info />}
      </Suspense>
    </main>
    <footer>
      <span id="offline"></span>　個人情報はこの端末内で処理されます。　
      <a href="/privacy">詳しく見る</a>
    </footer>
  </>,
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
