import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { loadPrinter, savePrinter } from "./printer";
import { defaults } from "./sheet";

let store: Map<string, string>;
beforeEach(() => {
  store = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  });
});
afterEach(() => vi.unstubAllGlobals());
const none = { rotate: false, offsetX: 0, offsetY: 0 };

test("keeps only the printer adjustments and nothing at their defaults", () => {
  savePrinter({
    ...defaults,
    direct: true,
    envelope: "洋形4号",
    rotate: true,
    offsetX: 1.5,
    offsetY: -2,
  });
  expect([...store.values()].map((v) => JSON.parse(v))).toEqual([
    { rotate: true, offsetX: 1.5, offsetY: -2 },
  ]);
  expect(loadPrinter()).toEqual({ rotate: true, offsetX: 1.5, offsetY: -2 });
  savePrinter(defaults);
  expect(store.size).toBe(0);
  expect(loadPrinter()).toEqual(none);
});

test.each([
  "broken",
  "null",
  "[]",
  '{"rotate":"yes","offsetX":99,"offsetY":0.3}',
  '{"offsetX":"1"}',
])("ignores unusable stored values %s", (value) => {
  savePrinter({ ...defaults, rotate: true });
  store.set([...store.keys()][0], value);
  expect(loadPrinter()).toEqual(none);
});

test("printing still works when storage is blocked", () => {
  vi.stubGlobal("localStorage", {
    getItem() {
      throw Error("blocked");
    },
    setItem() {
      throw Error("blocked");
    },
    removeItem() {
      throw Error("blocked");
    },
  });
  expect(() => savePrinter({ ...defaults, rotate: true })).not.toThrow();
  expect(loadPrinter()).toEqual(none);
});
