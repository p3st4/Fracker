// A food.js-ben használt Font Awesome Free rajzokat kigyűjti a glyphs.js fájlba.
//   npm pack @fortawesome/fontawesome-free && tar xzf fortawesome-*.tgz
//   node tools/font-awesome.mjs package
import { readFileSync, writeFileSync } from "node:fs";
import { ICONS } from "../food.js";

const dir = process.argv[2];
const { version } = JSON.parse(readFileSync(`${dir}/package.json`, "utf8"));
const names = [...new Set(Object.values(ICONS).map(([, glyph]) => glyph))].sort();
const lines = names.map((name) => {
  const svg = readFileSync(`${dir}/svgs/solid/${name}.svg`, "utf8");
  const [, box] = svg.match(/viewBox="([\d. -]+)"/);
  const paths = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
  if (paths.length !== 1) throw new Error(`${name}: ${paths.length} path`);
  return `  "${name}": ["${box}", "${paths[0]}"],`;
});
writeFileSync(new URL("../glyphs.js", import.meta.url), `// Generált fájl, lásd tools/font-awesome.mjs
/*! Font Awesome Free ${version} by @fontawesome - https://fontawesome.com
 *  License - https://fontawesome.com/license/free (Icons: CC BY 4.0) Copyright Fonticons, Inc. */
export const GLYPHS = {
${lines.join("\n")}
};
`);
console.log(`${names.length} rajz, Font Awesome Free ${version}`);
