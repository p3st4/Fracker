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
  "Csirkemell sajttal": "szarnyas", "Rizs csirkével": "rizs", "Sült krumpli": "szalmakrumpli", "Szalmakrumpli": "szalmakrumpli", "Hasábburgonya": "szalmakrumpli", "Krumpli": "krumpli", "Krumplileves": "leves", "Banán": "banan", "Paradicsom": "paradicsom", "Jégkrém": "jegkrem", "Jégkocka": "jeg",
  "Fagyasztott málna": "malna", "Tejföl": "tej", "Pizza": "pizza", "Valami": DEFAULT_ICON, "": DEFAULT_ICON,
  "Vinetta": "padlizsan", "vineta": "padlizsan", "Vinete krém": "padlizsan", "Sült padlizsán": "padlizsan", "Meggylekvár": "lekvar",
  "Csülök": "csulok", "Füstölt csülök": "csulok", "Csülkös bableves": "leves", "Sonka": "sonka", "Darált disznó hús": "sertes",
  "darált disznóhús": "sertes", "Kolbász": "kolbasz", "Hurka": "hurka", "Véreshurka": "hurka", "véres hurka": "hurka", "Májas": "majas",
  "Májashurka": "majas", "májas hurka": "majas", "Vöröshagyma": "hagyma", "Véreshagyma": "hagyma", "Olvasztani való": "olvasztani",
  "olvasztanivaló": "olvasztani", "Olvasztani való szalonna": "olvasztani", "Zsír olvasztani": "olvasztani", "Olvasztott sajt": "sajt", "Pástétom": "pastetom", "Májpástétom": "pastetom", "Májkrém": "pastetom",
  "Borda": "borda", "Disznóborda": "borda", "Karaj": "karaj", "Sertéskaraj": "karaj", "Flekken": "flekken",
  "Flekkennekvaló": "flekken", "Flekkennek való": "flekken", "Comb": "comb", "Disznócomb": "comb", "disznó comb": "comb",
  "Csirkecomb": "szarnyas", "Csirke felsőcomb": "szarnyas", "Kacsacomb": "kacsa", "Tarja": "flekken", "Sertéstarja": "flekken", "Tarja csont nélkül": "flekken",
  "Kutyának való": "kutya", "Kutyának csont": "kutya", "Marhahús kutyának": "kutya", "kutyakaja": "kutya",
  "Saláta": "salata", "Spenót": "spenot", "Sóska": "spenot", "Spenótfőzelék": "fozelek", "Zöldpaprika": "paprika", "Kápia paprika": "paprika",
  "Csípős paprika": "chili", "Chili": "chili", "Savanyú káposzta": "kaposzta", "Csont": "csont", "Csontok": "csont", "Marhacsont": "csont", "Velőscsont": "csont", "Húsos csont": "csont",
  "Csontleves": "leves", "Karaj csontos": "karaj", "Comb kicsontozva": "comb", "Comb csonttal": "comb", "Sertésborda": "borda", "Oldalas": "borda", "Zsír": "zsir", "Kacsazsír": "zsir", "Tepertő": "teperto",
  "Tepertyű": "teperto", "Tepertős pogácsa": "pekseg", "Brokkoli": "brokkoli", "Szilva": "szilva", "Eper": "eper",
  "Áfonya": "afonya", "Málna": "malna", "Szeder": "szeder", "Tökfőzelék": "fozelek", "Főtt kukorica": "kukorica",
  "Maradék étel": "fott", "Vegyes gyümölcs": "gyumolcs", "Csirkemáj": "marha",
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
  for (const none of ["", undefined, "???", "constructor"]) assert.equal(resolveIcon(none, "Málna"), "malna");
});
