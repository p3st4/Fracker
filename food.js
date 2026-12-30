// Ikon választása a tétel nevéből. Új szót a megfelelő sorhoz kell írni, ékezet nélkül, kisbetűvel.
import { fold } from "./model.js";

export const DEFAULT_ICON = "❄️";

const WORDS = {
  "🍲": "leves halaszle gulyas fozelek",
  "🥘": "porkolt paprikas tokany ragu lecso rakott toltott+kaposzta toltott+paprika",
  "🍗": "csirke pulyka tyuk szarnyas",
  "🦆": "kacsa liba",
  "🐷": "sertes diszno malac karaj tarja oldalas csulok",
  "🥩": "marha borju barany birka steak vadhus szarvas ozhus nyul maj",
  "🍖": "fasirt huspogacsa",
  "🍔": "burger",
  "🌭": "virsli kolbasz hurka",
  "🥓": "szalonna bacon sonka teperto",
  "🐟": "hal lazac pisztrang harcsa ponty tokehal",
  "🦐": "garnela rak",
  "🍝": "teszta spagetti makaroni lasagne bolognai tarhonya",
  "🥟": "gomboc derelye nudli pelmenyi ravioli galuska nokedli",
  "🍕": "pizza",
  "🍚": "rizs",
  "🍞": "kenyer bagett zsemle toast",
  "🥐": "kifli croissant pogacsa kalacs leveles",
  "🥞": "palacsinta",
  "🥧": "pite retes",
  "🍰": "torta suti sutemeny piskota",
  "🍩": "fank langos",
  "🍨": "jegkrem fagylalt fagyi sorbet",
  "🍫": "csoki csokolade",
  "🧀": "sajt mozzarella",
  "🥛": "tej tejszin tejfol turo",
  "🧈": "vaj margarin",
  "🥚": "tojas",
  "🌱": "borso",
  "🫘": "bab lencse csicseriborso",
  "🌽": "kukorica",
  "🥕": "repa",
  "🥔": "krumpli burgonya",
  "🍟": "hasabburgonya sultkrumpli sult+krumpli",
  "🥦": "brokkoli karfiol",
  "🥬": "kaposzta spenot soska kelbimbo salata",
  "🫑": "paprika",
  "🍅": "paradicsom",
  "🧅": "hagyma",
  "🧄": "fokhagyma",
  "🍆": "padlizsan",
  "🥒": "cukkini uborka",
  "🎃": "tok",
  "🍄": "gomba",
  "🌿": "petrezselyem kapor bazsalikom fuszer zoldfuszer medvehagyma",
  "🍓": "eper malna ribizli",
  "🫐": "afonya szeder szilva",
  "🍒": "meggy cseresznye",
  "🍑": "barack",
  "🍎": "alma",
  "🍐": "korte",
  "🍌": "banan",
  "🍋": "citrom lime",
  "🍊": "narancs mandarin",
  "🥭": "mango",
  "🍍": "ananasz",
  "🍇": "szolo",
  "🌰": "gesztenye dio mandula mogyoro",
  "🧊": "jeg jegkocka",
};

// Csak akkor döntenek, ha pontosabb szó nincs a névben (pl. „csirkehús” → csirke).
const WEAK = { "🥩": "hus daralt", "🍗": "comb szarny", "🥕": "zoldseg", "🍓": "gyumolcs", "🍱": "maradek etel" };

const compile = (map) => Object.entries(map).flatMap(([icon, words]) =>
  words.split(" ").map((w) => ({ icon, word: fold(w).replace("+", " ") })));
const strong = compile(WORDS), weak = compile(WEAK);

export const ICONS = [...new Set([...Object.keys(WORDS), ...Object.keys(WEAK), DEFAULT_ICON])];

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
