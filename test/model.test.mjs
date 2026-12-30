import test from "node:test";
import assert from "node:assert/strict";
import { parseQty, ageText, matches, isoDate, oldestFirst, urgentFirst, addMonths, expiryState, expiryText } from "../model.js";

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

test("addMonths hónapvégén és évváltáskor", () => {
  assert.equal(addMonths("2026-12-31", 3), "2027-03-31");
  assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(addMonths("2026-08-31", 6), "2027-02-28");
  assert.equal(addMonths("2026-05-15", 12), "2027-05-15");
});

test("lejárat: a napján még jó, 30 nappal előtte már figyelmeztet", () => {
  const today = "2026-12-31";
  assert.equal(expiryState("", today), null);
  assert.equal(expiryState(undefined, today), null);
  assert.equal(expiryState("2026-12-30", today), "expired");
  assert.equal(expiryState("2026-12-31", today), "soon");
  assert.equal(expiryState("2027-01-30", today), "soon");
  assert.equal(expiryState("2027-01-31", today), "ok");
  assert.equal(expiryText("2026-12-30", today), "tegnap lejárt");
  assert.equal(expiryText("2026-12-31", today), "ma jár le");
  assert.equal(expiryText("2027-01-10", today), "10 nap múlva lejár");
});

test("a lejárt tétel előrébb van, mint a régebbi, de még jó", () => {
  const rows = [
    { name: "régi", frozenAt: "2020-01-01" },
    { name: "lejárt", frozenAt: "2024-01-01", expiresAt: "2024-06-01" },
  ];
  assert.deepEqual(rows.sort(urgentFirst).map((r) => r.name), ["lejárt", "régi"]);
});
