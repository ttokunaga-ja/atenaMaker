import { expect, test } from "vitest";
import { verticalAddress } from "./address";

test.each([
  ["港区１０丁目１２－３０", "港区十丁目一二―三〇"],
  ["丸の内1丁目2番3号", "丸の内一丁目二番三号"],
  ["11丁目101番地の5", "十一丁目一〇一番地の五"],
  ["20丁目0番10号", "二十丁目〇番一〇号"],
  ["1-2-30", "一―二―三〇"],
  ["一丁目二番三号", "一丁目二番三号"],
  ["町1-2-3 見本ビル103号室", "町一―二―三 見本ビル一〇三号室"],
  ["北1条西2丁目", "北一条西二丁目"],
])("street numbers %s", (text, expected) =>
  expect(verticalAddress(text)).toBe(expected),
);
test.each([
  ["第2ビル103号室", "第2ビル一〇三号室"],
  ["コーポＡ棟１０１", "コーポＡ棟一〇一"],
  ["タワー12階1005号室", "タワー一二階一〇〇五号室"],
  ["ABC123ビル 12F", "ABC123ビル 12F"],
  ["B-102", "B-102"],
  ["A101号室", "A101号室"],
  ["グラン2020", "グラン2020"],
  ["サンプルタワー007", "サンプルタワー〇〇七"],
  ["101", "一〇一"],
  ["オフィス21 3階", "オフィス21 三階"],
])("preserves building identifiers in %s", (text, expected) =>
  expect(verticalAddress(text, true)).toBe(expected),
);
