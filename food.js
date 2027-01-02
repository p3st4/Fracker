// A tételek ikonjai és az ikon kiválasztása a tétel nevéből.
// Új szót a megfelelő sor végére kell írni, ékezet nélkül, kisbetűvel; a + szóközt jelent.
// Új rajzhoz futtasd újra a tools/font-awesome.mjs szkriptet.
import { fold } from "./model.js";

// azonosító (ez kerül az adatbázisba, legfeljebb 16 karakter): [felirat, Font Awesome rajz, szín, szavak]
export const ICONS = {
  leves: ["Leves", "bowl-food", "orange", "leves halaszle gulyas fozelek"],
  ragu: ["Ragu, pörkölt", "bowl-food", "red", "porkolt paprikas tokany ragu lecso rakott toltott+kaposzta toltott+paprika"],
  szarnyas: ["Csirke, pulyka", "drumstick-bite", "orange", "csirke pulyka tyuk szarnyas"],
  kacsa: ["Kacsa, liba", "feather", "blue", "kacsa liba"],
  sertes: ["Sertés", "bacon", "pink", "sertes diszno malac karaj tarja oldalas csulok"],
  marha: ["Marha, hús", "cow", "brown", "marha borju barany birka steak vadhus szarvas ozhus nyul maj"],
  fasirt: ["Fasírt, burger", "burger", "brown", "fasirt huspogacsa burger"],
  virsli: ["Virsli, kolbász", "hotdog", "red", "virsli kolbasz hurka"],
  szalonna: ["Szalonna, sonka", "bacon", "red", "szalonna bacon sonka teperto"],
  hal: ["Hal", "fish", "blue", "hal lazac pisztrang harcsa ponty tokehal"],
  rak: ["Rák", "shrimp", "pink", "garnela rak"],
  teszta: ["Tészta", "plate-wheat", "yellow", "teszta spagetti makaroni lasagne bolognai tarhonya"],
  gomboc: ["Gombóc, nudli", "plate-wheat", "brown", "gomboc derelye nudli pelmenyi ravioli galuska nokedli"],
  pizza: ["Pizza", "pizza-slice", "orange", "pizza"],
  rizs: ["Rizs", "bowl-rice", "gray", "rizs"],
  kenyer: ["Kenyér", "bread-slice", "brown", "kenyer bagett zsemle toast"],
  pekseg: ["Péksütemény", "wheat-awn", "brown", "kifli croissant pogacsa kalacs leveles"],
  palacsinta: ["Palacsinta", "stroopwafel", "yellow", "palacsinta gofri"],
  suti: ["Süti, torta", "cake-candles", "pink", "torta suti sutemeny piskota pite retes bejgli"],
  fank: ["Fánk, lángos", "stroopwafel", "brown", "fank langos"],
  jegkrem: ["Jégkrém", "ice-cream", "pink", "jegkrem fagylalt fagyi sorbet"],
  csoki: ["Csoki, keksz", "cookie-bite", "brown", "csoki csokolade keksz"],
  sajt: ["Sajt", "cheese", "yellow", "sajt mozzarella"],
  tej: ["Tej, túró", "glass-water", "gray", "tej tejszin tejfol turo"],
  vaj: ["Vaj", "cube", "yellow", "vaj margarin"],
  tojas: ["Tojás", "egg", "orange", "tojas"],
  borso: ["Borsó", "seedling", "green", "borso"],
  bab: ["Bab, lencse", "seedling", "brown", "bab lencse csicseriborso"],
  kukorica: ["Kukorica", "wheat-awn", "yellow", "kukorica"],
  repa: ["Répa, zöldség", "carrot", "orange", "repa"],
  krumpli: ["Krumpli", "cookie", "yellow", "krumpli burgonya"],
  brokkoli: ["Brokkoli, karfiol", "tree", "green", "brokkoli karfiol"],
  kaposzta: ["Káposzta, spenót", "leaf", "green", "kaposzta spenot soska kelbimbo salata"],
  paprika: ["Paprika", "pepper-hot", "red", "paprika"],
  paradicsom: ["Paradicsom", "apple-whole", "red", "paradicsom"],
  hagyma: ["Hagyma", "droplet", "brown", "hagyma"],
  fokhagyma: ["Fokhagyma", "droplet", "gray", "fokhagyma"],
  padlizsan: ["Padlizsán", "pepper-hot", "purple", "padlizsan vinetta vineta vinete"],
  cukkini: ["Cukkini, uborka", "pepper-hot", "green", "cukkini uborka"],
  tok: ["Tök", "apple-whole", "orange", "tok"],
  gomba: ["Gomba", "umbrella", "brown", "gomba"],
  fuszer: ["Fűszernövény", "mortar-pestle", "green", "petrezselyem kapor bazsalikom fuszer zoldfuszer medvehagyma"],
  eper: ["Eper, málna", "holly-berry", "pink", "eper malna ribizli"],
  afonya: ["Áfonya, szeder", "holly-berry", "blue", "afonya szeder"],
  meggy: ["Meggy, cseresznye", "holly-berry", "red", "meggy cseresznye"],
  szolo: ["Szőlő, szilva", "holly-berry", "purple", "szolo szilva"],
  barack: ["Barack", "apple-whole", "pink", "barack"],
  alma: ["Alma, körte", "apple-whole", "green", "alma korte"],
  banan: ["Banán", "moon", "yellow", "banan"],
  citrom: ["Citrom", "lemon", "yellow", "citrom lime"],
  narancs: ["Narancs, mangó", "lemon", "orange", "narancs mandarin mango ananasz"],
  dio: ["Dió, gesztenye", "jar-wheat", "brown", "gesztenye dio mandula mogyoro"],
  lekvar: ["Lekvár, befőtt", "jar", "red", "lekvar befott kompot"],
  jeg: ["Jég", "icicles", "blue", "jeg jegkocka"],
  etel: ["Egyéb étel", "utensils", "gray", ""],
  alap: ["Általános", "snowflake", "blue", ""],
};
export const DEFAULT_ICON = "alap";

// Csak akkor döntenek, ha pontosabb szó nincs a névben (pl. „csirkehús” → csirke).
const WEAK = { marha: "hus daralt", szarnyas: "comb szarny", repa: "zoldseg", eper: "gyumolcs", etel: "maradek etel" };

// A korábbi változatban kézzel választott emojik megfelelői.
const LEGACY = {
  "🍲": "leves", "🥘": "ragu", "🍗": "szarnyas", "🦆": "kacsa", "🐷": "sertes", "🥩": "marha", "🍖": "fasirt",
  "🍔": "fasirt", "🌭": "virsli", "🥓": "szalonna", "🐟": "hal", "🦐": "rak", "🍝": "teszta", "🥟": "gomboc",
  "🍕": "pizza", "🍚": "rizs", "🍞": "kenyer", "🥐": "pekseg", "🥞": "palacsinta", "🥧": "suti", "🍰": "suti",
  "🍩": "fank", "🍨": "jegkrem", "🍫": "csoki", "🧀": "sajt", "🥛": "tej", "🧈": "vaj", "🥚": "tojas", "🌱": "borso",
  "🫘": "bab", "🌽": "kukorica", "🥕": "repa", "🥔": "krumpli", "🍟": "krumpli", "🥦": "brokkoli", "🥬": "kaposzta",
  "🫑": "paprika", "🍅": "paradicsom", "🧅": "hagyma", "🧄": "fokhagyma", "🍆": "padlizsan", "🥒": "cukkini",
  "🎃": "tok", "🍄": "gomba", "🌿": "fuszer", "🍓": "eper", "🫐": "afonya", "🍒": "meggy", "🍑": "barack",
  "🍎": "alma", "🍐": "alma", "🍌": "banan", "🍋": "citrom", "🍊": "narancs", "🥭": "narancs", "🍍": "narancs",
  "🍇": "szolo", "🌰": "dio", "🧊": "jeg", "🍱": "etel", "❄️": "alap",
};

const compile = (pairs) => pairs.flatMap(([icon, words]) =>
  words.split(" ").filter(Boolean).map((w) => ({ icon, word: w.replace("+", " ") })));
const strong = compile(Object.entries(ICONS).map(([id, [, , , words]]) => [id, words]));
const weak = compile(Object.entries(WEAK));

/** Magyarul az összetétel utolsó tagja a lényeg („csirkeleves” leves), ezért a leghátrébb végződő találat nyer. */
function best(list, text) {
  let hit = null;
  for (const { icon, word } of list) {
    const at = text.lastIndexOf(word);
    if (at < 0) continue;
    const end = at + word.length;
    if (!hit || end > hit.end || (end === hit.end && word.length > hit.length)) hit = { icon, end, length: word.length };
  }
  return hit?.icon;
}

export function iconFor(name) {
  // A „sajttal”, „csirkével” csak kiegészítő, ne az döntsön.
  const words = fold(name).split(/[^a-z0-9]+/).filter((w) => w && (/level$/.test(w) || !/(v|([b-z])\2)[ae]l$/.test(w)));
  const text = words.join(" ");
  return best(strong, text) ?? best(weak, text) ?? DEFAULT_ICON;
}

/** A kézzel választott ikon, ha van és ismert, különben a név alapján talált. */
export function resolveIcon(chosen, name) {
  if (chosen && Object.hasOwn(ICONS, chosen)) return chosen;
  if (chosen && Object.hasOwn(LEGACY, chosen)) return LEGACY[chosen];
  return iconFor(name);
}
