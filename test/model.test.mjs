import test from "node:test";
import assert from "node:assert/strict";
import { parseQty, ageText, matches, isoDate, oldestFirst } from "../model.js";

test("parseQty tizedesvesszővel is működik, a hibás értéket elutasítja", () => {
  assert.equal(parseQty("1,5"), 1.5);
  assert.equal(parseQty(" 2 "), 2);
  for (const bad of ["", "0", "-1", "abc", "1,2,3", "1e3", "999999"]) assert.equal(parseQty(bad), null, bad);
});

test("ageText", () => {
  const today = "2026-12-30";
  assert.equal(ageText("2026-12-30", today), "ma");
  assert.equal(ageText("2026-12-29", today), "tegnap");
  assert.equal(ageText("2026-12-20", today), "10 napja");
  assert.equal(ageText("2026-12-01", today), "4 hete");
  assert.equal(ageText("2026-06-01", today), "6 hónapja");
  assert.equal(ageText("2024-01-01", today), "2 éve");
});

test("a keresés ékezet nélkül is talál, a megjegyzésben is", () => {
  const item = { name: "Őszibarack", note: "nagyi kertje" };
  assert.ok(matches(item, "oszi"));
  assert.ok(matches(item, "NAGYI barack"));
  assert.ok(!matches(item, "alma"));
});

test("isoDate helyi napot ad, a rendezés a legrégebbivel kezd", () => {
  assert.equal(isoDate(new Date(2026, 0, 5, 0, 30)), "2026-01-05");
  const rows = [{ name: "b", frozenAt: "2026-02-01" }, { name: "a", frozenAt: "2025-02-01" }];
  assert.equal(rows.sort(oldestFirst)[0].name, "a");
});
