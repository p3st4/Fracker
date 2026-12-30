// Tiszta függvények: nincs bennük se DOM, se adatbázis, így külön tesztelhetők.

export const UNITS = ["db", "csomag", "adag", "doboz", "kg", "g", "l"];

/** "1,5" → 1.5; érvénytelen, nulla vagy negatív érték → null */
export function parseQty(text) {
  const s = String(text).trim().replace(",", ".");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = round(Number(s));
  return n > 0 && n <= 100000 ? n : null;
}

export const round = (n) => Math.round(n * 1000) / 1000;

export const formatQty = (n) => round(n).toLocaleString("hu-HU", { maximumFractionDigits: 3 });

/** Helyi idő szerinti dátum ÉÉÉÉ-HH-NN alakban (a toISOString UTC-t adna). */
export function isoDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function daysSince(iso, today = isoDate()) {
  return Math.round((Date.parse(today) - Date.parse(iso)) / 86400000);
}

export function ageText(iso, today) {
  const d = daysSince(iso, today);
  if (d <= 0) return "ma";
  if (d === 1) return "tegnap";
  if (d < 14) return `${d} napja`;
  if (d < 60) return `${Math.floor(d / 7)} hete`;
  if (d < 730) return `${Math.floor(d / 30.44)} hónapja`;
  return `${Math.floor(d / 365.25)} éve`;
}

/** Ékezet- és kisbetűfüggetlen alak kereséshez. */
export const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export const matches = (item, query) => {
  const text = fold(`${item.name} ${item.note || ""}`);
  return fold(query).split(/\s+/).every((word) => text.includes(word));
};

export const oldestFirst = (a, b) =>
  a.frozenAt.localeCompare(b.frozenAt) || a.name.localeCompare(b.name, "hu");
