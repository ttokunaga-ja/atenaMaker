import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

const site = "https://atena.takumi-tokunaga.com";
const root = ".cloudflare/output/v1/workers/default/assets";
const types = {
  html: /^text\/html/,
  js: /^(application|text)\/javascript/,
  mjs: /^(application|text)\/javascript/,
  json: /^application\/json/,
  csv: /^text\/csv/,
  txt: /^text\/plain/,
  ttf: /^font\/ttf/,
  webp: /^image\/webp/,
};
async function verify(path, file) {
  const response = await fetch(site + path, {
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, 200, path);
  assert.match(
    response.headers.get("content-type") ?? "",
    types[file.split(".").pop()],
    path,
  );
  const body = Buffer.from(await response.arrayBuffer());
  assert.ok(body.equals(await readFile(root + "/" + file)), path);
}
for (const route of ["/", "/csv", "/guide", "/terms", "/privacy"]) {
  await verify(route, "index.html");
}
for (const file of await readdir(root, {
  recursive: true,
  withFileTypes: true,
})) {
  if (!file.isFile() || file.name.startsWith("_") || file.name === "index.html")
    continue;
  const path = file.parentPath.slice(root.length) + "/" + file.name;
  await verify(path, path.slice(1));
}
