import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const assets = readdirSync("dist/assets").map((f) => "/assets/" + f);
const common = [
  "/",
  "/sample.csv",
  "/third-party-licenses.txt",
  "/fonts/OFL-Sans.txt",
  "/fonts/OFL-Serif.txt",
  ...assets.filter((f) => !/^\/assets\/(Builder-|Print-|pdf\.worker)/.test(f)),
];
const print = [
  ...assets.filter((f) => !common.includes(f) && !f.includes("/Builder-")),
  ...readdirSync("dist/fonts")
    .filter((f) => f.endsWith(".ttf"))
    .map((f) => "/fonts/" + f),
];
const builder = [
  "/postal.json",
  ...assets.filter((f) => f.includes("/Builder-")),
];
const worker = readFileSync("scripts/sw.js", "utf8");
const hash = createHash("sha256").update(worker);
for (const file of [...common, ...print, ...builder])
  hash
    .update(file)
    .update(readFileSync(file === "/" ? "dist/index.html" : "dist" + file));
writeFileSync(
  "dist/sw.js",
  'const version="atena-' +
    hash.digest("hex").slice(0, 16) +
    '";const groups=' +
    JSON.stringify({ common, print, builder }) +
    ";\n" +
    worker,
);
