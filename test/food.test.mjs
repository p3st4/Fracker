import test from "node:test";
import assert from "node:assert/strict";
import { iconFor, ICONS, DEFAULT_ICON } from "../food.js";

const cases = {
  "Csirkemell": "🍗", "csirkehús": "🍗", "Csirkeleves": "🍲", "Húsleves": "🍲", "Halászlé": "🍲",
  "Marhapörkölt": "🥘", "Csirkepaprikás": "🥘", "Paprika": "🫑", "Töltött káposzta": "🥘", "Káposztalevél": "🥬",
  "Darált hús": "🥩", "darált marha": "🥩", "Pulykacomb": "🍗", "Tonhal": "🐟", "Lazacfilé": "🐟",
  "Őszibarack": "🍑", "Almás pite": "🥧", "Szilvás gombóc": "🥟", "Gomba": "🍄", "Zöldborsó": "🌱",
  "Zöldbab": "🫘", "Babgulyás": "🍲", "Sütőtök": "🎃", "Fokhagyma": "🧄", "Vegyes zöldség": "🥕",
  "Csirkemell sajttal": "🍗", "Rizs csirkével": "🍚", "Sült krumpli": "🍟", "Jégkrém": "🍨", "Jégkocka": "🧊",
  "Fagyasztott málna": "🍓", "Tejföl": "🥛", "Pizza": "🍕", "Valami": DEFAULT_ICON, "": DEFAULT_ICON,
};

test("ikon a tétel nevéből", () => {
  for (const [name, icon] of Object.entries(cases)) assert.equal(iconFor(name), icon, name);
});

test("a választható ikonok beleférnek a szabályok 16 karakteres korlátjába", () => {
  for (const icon of ICONS) assert.ok(icon.length <= 16, icon);
});
