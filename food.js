// A tételek ikonjai és az ikon kiválasztása a tétel nevéből.
// Új szót a megfelelő sor végére kell írni, ékezet nélkül, kisbetűvel; a + szóközt jelent.
// Új rajzhoz futtasd újra a tools/glyphs.mjs szkriptet.
import { fold } from "./model.js";

// azonosító (ez kerül az adatbázisba, legfeljebb 16 karakter): [felirat, rajz, szín, szavak]
// A rajz neve előtag nélkül Font Awesome, különben „készlet:név” (lásd tools/glyphs.mjs).
export const ICONS = {
  leves: ["Leves", "mdi:pot-steam", "orange", "leves halaszle gulyas csorba ciorba"],
  fozelek: ["Főzelék", "mdi:pot-mix", "green", "fozelek"],
  ragu: ["Ragu, pörkölt", "mdi:pot-mix", "red", "porkolt paprikas tokany ragu lecso rakott szarma sarmale toltott+kaposzta toltott+paprika"],
  fott: ["Főtt étel", "game-icons:cooking-pot", "gray", "fott"],
  szarnyas: ["Csirke, pulyka", "drumstick-bite", "orange", "csirke pulyka tyuk szarnyas"],
  kacsa: ["Kacsa, liba", "feather", "blue", "kacsa liba"],
  sertes: ["Disznóhús", "mdi:pig", "pink", "sertes diszno malac"],
  karaj: ["Karaj", "griddy-icons:steak-filled", "pink", "karaj"],
  flekken: ["Flekken, tarja", "griddy-icons:steak-grilled-filled", "orange", "flekken flekkennekvalo tarja"],
  comb: ["Disznócomb", "mingcute:ham-fill", "pink", "disznocomb sertescomb diszno+comb sertes+comb"],
  csulok: ["Csülök", "game-icons:ham-shank", "pink", "csulok csulk"],
  borda: ["Disznóborda", "own:ribs", "pink", "borda oldalas"],
  csont: ["Csont", "bone", "gray", "csont csontok"],
  kutya: ["Kutyának való", "game-icons:dog-bowl", "brown", ""],
  sonka: ["Sonka", "fluent-emoji-high-contrast:cut-of-meat", "pink", "sonka"],
  marha: ["Marha, hús", "cow", "brown", "marha borju barany birka steak vadhus szarvas ozhus nyul maj"],
  fasirt: ["Fasírt, burger", "burger", "brown", "fasirt huspogacsa burger"],
  kolbasz: ["Kolbász", "game-icons:sausage", "red", "kolbasz"],
  hurka: ["Véreshurka", "game-icons:sausage", "black", "hurka veres"],
  majas: ["Májas", "game-icons:sausage", "gray", "majas majashurka majas+hurka"],
  virsli: ["Virsli", "hotdog", "orange", "virsli"],
  szalonna: ["Szalonna", "bacon", "red", "szalonna bacon"],
  pastetom: ["Pástétom", "jar", "gray", "pastetom majkrem"],
  olvasztani: ["Olvasztani való", "square", "white", ""],
  zsir: ["Zsír", "jar", "white", "zsir"],
  teperto: ["Tepertő", "jar", "brown", "teperto tepertyu toportyu"],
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
  krumpli: ["Krumpli", "game-icons:potato", "yellow", "krumpli burgonya"],
  szalmakrumpli: ["Szalmakrumpli", "game-icons:french-fries", "yellow", "szalmakrumpli szalmaburgonya hasabkrumpli hasabburgonya sultkrumpli sult+krumpli sult+burgonya"],
  brokkoli: ["Brokkoli", "game-icons:broccoli", "green", "brokkoli"],
  karfiol: ["Karfiol", "game-icons:broccoli", "gray", "karfiol"],
  kaposzta: ["Káposzta", "game-icons:cabbage", "green", "kaposzta kelbimbo"],
  salata: ["Saláta", "fluent-emoji-high-contrast:leafy-green", "green", "salata"],
  spenot: ["Spenót, sóska", "game-icons:linden-leaf", "green", "spenot soska"],
  paprika: ["Paprika", "game-icons:bell-pepper", "red", "paprika"],
  chili: ["Csípős paprika", "pepper-hot", "red", "chili csili csipos+paprika"],
  paradicsom: ["Paradicsom", "game-icons:tomato", "red", "paradicsom"],
  hagyma: ["Hagyma", "droplet", "brown", "hagyma"],
  fokhagyma: ["Fokhagyma", "droplet", "gray", "fokhagyma"],
  padlizsan: ["Padlizsán", "fluent-emoji-high-contrast:eggplant", "purple", "padlizsan vinetta vineta vinete"],
  cukkini: ["Cukkini, uborka", "pepper-hot", "green", "cukkini uborka"],
  tok: ["Tök", "apple-whole", "orange", "tok"],
  gomba: ["Gomba", "game-icons:mushroom", "brown", "gomba"],
  fuszer: ["Fűszernövény", "mortar-pestle", "green", "petrezselyem kapor bazsalikom fuszer zoldfuszer medvehagyma"],
  eper: ["Eper", "game-icons:strawberry", "red", "eper"],
  malna: ["Málna", "game-icons:raspberry", "pink", "malna"],
  afonya: ["Áfonya", "fluent-emoji-high-contrast:blueberries", "blue", "afonya"],
  szeder: ["Szeder", "game-icons:raspberry", "purple", "szeder"],
  ribizli: ["Ribizli", "game-icons:elderberry", "red", "ribizli"],
  meggy: ["Meggy, cseresznye", "holly-berry", "red", "meggy cseresznye"],
  szilva: ["Szilva", "game-icons:plum", "purple", "szilva"],
  szolo: ["Szőlő", "game-icons:grapes", "purple", "szolo"],
  gyumolcs: ["Vegyes gyümölcs", "game-icons:berries-bowl", "pink", ""],
  barack: ["Barack", "apple-whole", "pink", "barack"],
  alma: ["Alma, körte", "apple-whole", "green", "alma korte"],
  banan: ["Banán", "game-icons:banana", "yellow", "banan"],
  citrom: ["Citrom", "lemon", "yellow", "citrom lime"],
  narancs: ["Narancs, mangó", "lemon", "orange", "narancs mandarin mango ananasz"],
  dio: ["Dió, gesztenye", "jar-wheat", "brown", "gesztenye dio mandula mogyoro"],
  lekvar: ["Lekvár, befőtt", "jar", "red", "lekvar befott kompot"],
  jeg: ["Jég", "icicles", "blue", "jeg jegkocka"],
  etel: ["Egyéb étel", "utensils", "gray", ""],
  alap: ["Általános", "snowflake", "blue", ""],
};
export const DEFAULT_ICON = "alap";

// Ezek minden más szónál erősebbek (pl. „olvasztani való szalonna”).
const FIRST = { olvasztani: "olvasztani", kutya: "kutya kutyanak" };

// Csak akkor döntenek, ha pontosabb szó nincs a névben (pl. „csirkehús” → csirke).
const WEAK = { marha: "hus daralt", comb: "comb", szarnyas: "szarny", repa: "zoldseg", gyumolcs: "gyumolcs", fott: "maradek etel" };

// A korábbi változatban kézzel választott emojik megfelelői.
const LEGACY = {
  "🍲": "leves", "🥘": "ragu", "🍗": "szarnyas", "🦆": "kacsa", "🐷": "sertes", "🥩": "marha", "🍖": "fasirt",
  "🍔": "fasirt", "🌭": "virsli", "🥓": "szalonna", "🐟": "hal", "🦐": "rak", "🍝": "teszta", "🥟": "gomboc",
  "🍕": "pizza", "🍚": "rizs", "🍞": "kenyer", "🥐": "pekseg", "🥞": "palacsinta", "🥧": "suti", "🍰": "suti",
  "🍩": "fank", "🍨": "jegkrem", "🍫": "csoki", "🧀": "sajt", "🥛": "tej", "🧈": "vaj", "🥚": "tojas", "🌱": "borso",
  "🫘": "bab", "🌽": "kukorica", "🥕": "repa", "🥔": "krumpli", "🍟": "szalmakrumpli", "🥦": "brokkoli", "🥬": "kaposzta",
  "🫑": "paprika", "🍅": "paradicsom", "🧅": "hagyma", "🧄": "fokhagyma", "🍆": "padlizsan", "🥒": "cukkini",
  "🎃": "tok", "🍄": "gomba", "🌿": "fuszer", "🍓": "eper", "🫐": "afonya", "🍒": "meggy", "🍑": "barack",
  "🍎": "alma", "🍐": "alma", "🍌": "banan", "🍋": "citrom", "🍊": "narancs", "🥭": "narancs", "🍍": "narancs",
  "🍇": "szolo", "🌰": "dio", "🧊": "jeg", "🍱": "etel", "❄️": "alap",
};

const compile = (pairs) => pairs.flatMap(([icon, words]) =>
  words.split(" ").filter(Boolean).map((w) => ({ icon, word: w.replace("+", " ") })));
const strong = compile(Object.entries(ICONS).map(([id, [, , , words]]) => [id, words]));
const weak = compile(Object.entries(WEAK)), first = compile(Object.entries(FIRST));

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
  // „csont nélkül”, „csontos”, „kicsontozott”: itt a csont csak jelző.
  const text = words.join(" ").replace(/csont nelkul\w*|\w*csonto[sz]\w*/g, "");
  return best(first, text) ?? best(strong, text) ?? best(weak, text) ?? DEFAULT_ICON;
}

/** A kézzel választott ikon, ha van és ismert, különben a név alapján talált. */
export function resolveIcon(chosen, name) {
  if (chosen && Object.hasOwn(ICONS, chosen)) return chosen;
  if (chosen && Object.hasOwn(LEGACY, chosen)) return LEGACY[chosen];
  return iconFor(name);
}
