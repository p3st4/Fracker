// A food.js-ben használt rajzokat kigyűjti a glyphs.js fájlba.
//   npm i --prefix /tmp/ikonok @fortawesome/fontawesome-free @iconify-json/game-icons \
//     @iconify-json/fluent-emoji-high-contrast @iconify-json/mdi @iconify-json/griddy-icons @iconify-json/mingcute
// A saját rajzok az own-icons.json fájlban vannak („own:” előtag).
//   node tools/glyphs.mjs /tmp/ikonok
import { readFileSync, writeFileSync } from "node:fs";
import { ICONS } from "../food.js";

const modules = `${process.argv[2]}/node_modules`;
const json = (path) => JSON.parse(readFileSync(`${modules}/${path}`, "utf8"));
const sets = {};

function load(name) {
  const [set, icon] = name.includes(":") ? name.split(":") : [null, name];
  if (!set) {
    const svg = readFileSync(`${modules}/@fortawesome/fontawesome-free/svgs/solid/${icon}.svg`, "utf8");
    return [svg.match(/viewBox="([\d. -]+)"/)[1], svg];
  }
  const data = sets[set] ??= set === "own"
    ? JSON.parse(readFileSync(new URL("./own-icons.json", import.meta.url), "utf8"))
    : json(`@iconify-json/${set}/icons.json`);
  const found = data.icons[icon];
  if (!found) throw new Error(`Nincs ilyen ikon: ${name}`);
  return [`0 0 ${found.width ?? data.width ?? 16} ${found.height ?? data.height ?? 16}`, found.body];
}

const names = [...new Set(Object.values(ICONS).map(([, glyph]) => glyph))].sort();
const lines = names.map((name) => {
  const [box, svg] = load(name);
  // Csak egyszerű, egyszínű rajz vihető át egyetlen path-ba.
  if (/transform=|evenodd|<(circle|rect|ellipse|polygon|mask)|stroke=/.test(svg)) throw new Error(`${name}: összetett rajz`);
  const paths = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
  return `  "${name}": ["${box}", "${paths.join("")}"],`;
});
writeFileSync(new URL("../glyphs.js", import.meta.url), `// Generált fájl, lásd tools/glyphs.mjs
/*! Font Awesome Free ${json("@fortawesome/fontawesome-free/package.json").version} by @fontawesome - https://fontawesome.com
 *  License - https://fontawesome.com/license/free (Icons: CC BY 4.0) Copyright Fonticons, Inc.
 *  game-icons: https://game-icons.net, Lorc, Delapouite & contributors (CC BY 3.0)
 *  fluent-emoji-high-contrast: Fluent Emoji, Copyright Microsoft Corporation (MIT)
 *  mdi: Material Design Icons, https://pictogrammers.com (Apache 2.0)
 *  griddy-icons (MIT); mingcute: MingCute Icon, https://github.com/Richard9394/MingCute (Apache 2.0) */
export const GLYPHS = {
${lines.join("\n")}
};
`);
console.log(`${names.length} rajz`);
