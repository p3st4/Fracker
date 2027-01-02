import test from "node:test";
import assert from "node:assert/strict";
import { iconFor, resolveIcon, ICONS, DEFAULT_ICON } from "../food.js";
import { GLYPHS } from "../glyphs.js";

const cases = {
  "Csirkemell": "szarnyas", "csirkehús": "szarnyas", "Csirkeleves": "leves", "Húsleves": "leves", "Halászlé": "leves",
  "Marhapörkölt": "ragu", "Csirkepaprikás": "ragu", "Paprika": "paprika", "Töltött káposzta": "ragu", "Káposztalevél": "kaposzta",
  "Darált hús": "marha", "darált marha": "marha", "Pulykacomb": "szarnyas", "Tonhal": "hal", "Lazacfilé": "hal",
  "Őszibarack": "barack", "Almás pite": "suti", "Szilvás gombóc": "gomboc", "Gomba": "gomba", "Zöldborsó": "borso",
  "Zöldbab": "bab", "Babgulyás": "leves", "Sütőtök": "tok", "Fokhagyma": "fokhagyma", "Vegyes zöldség": "repa",
  "Csirkemell sajttal": "szarnyas", "Rizs csirkével": "rizs", "Sült krumpli": "krumpli", "Jégkrém": "jegkrem", "Jégkocka": "jeg",
  "Fagyasztott málna": "eper", "Tejföl": "tej", "Pizza": "pizza", "Valami": DEFAULT_ICON, "": DEFAULT_ICON,
  "Vinetta": "padlizsan", "vineta": "padlizsan", "Vinete krém": "padlizsan", "Sült padlizsán": "padlizsan", "Meggylekvár": "lekvar",
};

test("ikon a tétel nevéből", () => {
  for (const [name, icon] of Object.entries(cases)) assert.equal(iconFor(name), icon, name);
});

test("minden ikonhoz van rajz, elfér az adatbázisban, és megkülönböztethető", () => {
  const looks = new Set();
  for (const [id, [label, glyph, color]] of Object.entries(ICONS)) {
    assert.ok(id.length <= 16 && label && GLYPHS[glyph], id);
    looks.add(`${glyph} ${color}`);
  }
  assert.equal(looks.size, Object.keys(ICONS).length);
});

test("a kézzel választott ikon az erősebb, a régi emoji is érvényes, az ismeretlen nem", () => {
  assert.equal(resolveIcon("pizza", "Málna"), "pizza");
  assert.equal(resolveIcon("🍕", "Málna"), "pizza");
  for (const none of ["", undefined, "???", "constructor"]) assert.equal(resolveIcon(none, "Málna"), "eper");
});
