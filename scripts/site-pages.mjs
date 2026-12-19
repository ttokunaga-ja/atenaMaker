export const site = "https://atena.takumi-tokunaga.com";
export const pages = [
  {
    path: "/",
    file: "index.html",
    heading: "宛名PDF",
    description:
      "住所録CSVから宛名と差出人のラベルをPDFにします。封筒ごとの実寸と用紙配置を確認し、普通紙に印刷できます。",
  },
  {
    path: "/csv",
    file: "csv.html",
    heading: "CSV作成",
    description:
      "郵便番号辞書で住所を補完し、宛名ラベル用のCSVを作成します。既存のCSVを開いて住所を編集できます。",
  },
  {
    path: "/guide",
    file: "guide.html",
    heading: "使い方",
    description:
      "見本CSVの編集、封筒と用紙の選択、長形3号の実寸印刷を試す手順です。",
  },
  {
    path: "/terms",
    file: "terms.html",
    heading: "利用規約",
    description:
      "atenaMakerの利用条件と、同梱ライブラリや日本語フォントのライセンスを確認できます。",
  },
  {
    path: "/privacy",
    file: "privacy.html",
    heading: "プライバシーポリシー",
    description:
      "CSV、郵便番号、住所、氏名、作成したPDFの処理と、オフライン利用のためのキャッシュについて説明します。",
  },
];

/** @param {typeof pages[number]} page */
export function pageData({ path, heading, description }) {
  const title = `${heading} | atenaMaker`;
  const url = site + path;
  return path === "/" || path === "/csv"
    ? {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: path === "/" ? "atenaMaker" : title,
        description,
        url,
        inLanguage: "ja",
        operatingSystem: "Web browser",
        applicationCategory: "UtilitiesApplication",
        isAccessibleForFree: true,
      }
    : {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: title,
        description,
        url,
        inLanguage: "ja",
      };
}
