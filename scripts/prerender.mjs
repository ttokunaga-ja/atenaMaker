import { readFileSync, writeFileSync } from "node:fs";
import { pages, site } from "./site-pages.mjs";

const template = readFileSync("dist/index.html", "utf8");
const escape = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const links = pages
  .map(({ path, heading }) => `<a href="${path}">${heading}</a>`)
  .join(" · ");

for (const { path, file, heading, description } of pages) {
  const title = `${heading} | atenaMaker`;
  const url = site + path;
  const data =
    path === "/" || path === "/csv"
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
  const metadata = [
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}">`,
    `<link rel="canonical" href="${url}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="atenaMaker">',
    '<meta property="og:locale" content="ja_JP">',
    `<meta property="og:title" content="${escape(title)}">`,
    `<meta property="og:description" content="${escape(description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<script type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>`,
  ].join("\n    ");
  const html = template
    .replace(/<meta\s+name="description"[^>]*>/, "")
    .replace(/<title>[^<]*<\/title>/, metadata)
    .replace(
      '<div id="root"></div>',
      `<div id="root"><main><h1>${escape(heading)}</h1><p>${escape(description)}</p><nav aria-label="ページ">${links}</nav></main></div>`,
    );
  writeFileSync("dist/" + file, html);
}

writeFileSync(
  "dist/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`,
);
writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages
      .map(({ path }) => `  <url><loc>${site + path}</loc></url>`)
      .join("\n") +
    "\n</urlset>\n",
);
writeFileSync(
  "dist/404.html",
  `<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>ページが見つかりません | atenaMaker</title><main><h1>ページが見つかりません</h1><nav aria-label="ページ">${links}</nav></main></html>\n`,
);
