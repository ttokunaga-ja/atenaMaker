import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";

import { pages, site } from "./site-pages.mjs";
const root = ".cloudflare/output/v1/workers/default/assets";
const types = {
  html: /^text\/html/,
  xml: /^(application|text)\/xml/,
  js: /^(application|text)\/javascript/,
  mjs: /^(application|text)\/javascript/,
  json: /^application\/json/,
  csv: /^text\/csv/,
  txt: /^text\/plain/,
  ttf: /^font\/ttf/,
  webp: /^image\/webp/,
};
async function verify(path, file, status = 200) {
  const response = await fetch(site + path, {
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  assert.equal(response.status, status, path);
  assert.match(
    response.headers.get("content-type") ?? "",
    types[file.split(".").pop()],
    path,
  );
  const body = Buffer.from(await response.arrayBuffer());
  assert.ok(body.equals(await readFile(root + "/" + file)), path);
}
for (const { path, file } of pages) {
  await verify(path, file);
}
await verify("/missing-page", "404.html", 404);
const slash = await fetch(site + "/csv/", {
  redirect: "manual",
  signal: AbortSignal.timeout(30000),
});
assert.ok([301, 302, 307, 308].includes(slash.status));
assert.equal(new URL(slash.headers.get("location"), site).href, site + "/csv");
for (const file of await readdir(root, {
  recursive: true,
  withFileTypes: true,
})) {
  if (
    !file.isFile() ||
    file.name.startsWith("_") ||
    file.name.endsWith(".html")
  )
    continue;
  const path = file.parentPath.slice(root.length) + "/" + file.name;
  await verify(path, path.slice(1));
}
