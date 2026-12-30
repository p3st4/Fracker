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

export const WARN_DAYS = 30; // ennyi nappal a lejárat előtt figyelmeztet

/** iso + n hónap; ha a célhónap rövidebb, annak utolsó napja (jan. 31. + 1 → febr. 28.) */
export function addMonths(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const last = new Date(y, m + n, 0);
  return isoDate(new Date(last.getFullYear(), last.getMonth(), Math.min(d, last.getDate())));
}

/** "expired" | "soon" | "ok", vagy null, ha nincs megadva lejárat. A lejárat napján még jó. */
export function expiryState(iso, today) {
  if (!iso) return null;
  const left = -daysSince(iso, today);
  return left < 0 ? "expired" : left <= WARN_DAYS ? "soon" : "ok";
}

export function expiryText(iso, today) {
  const left = -daysSince(iso, today);
  if (left < -1) return `${-left} napja lejárt`;
  if (left === -1) return "tegnap lejárt";
  if (left === 0) return "ma jár le";
  if (left === 1) return "holnap jár le";
  if (left <= WARN_DAYS) return `${left} nap múlva lejár`;
  return `jó eddig: ${iso.replaceAll("-", ". ")}.`;
}

/** Elöl a lejártak és a hamarosan lejárók, utánuk a többi a legrégebbivel kezdve. */
export const urgentFirst = (a, b) => {
  const key = (x) => ["expired", "soon"].includes(expiryState(x.expiresAt)) ? x.expiresAt : "9999";
  return key(a).localeCompare(key(b)) || oldestFirst(a, b);
};

export const oldestFirst = (a, b) =>
  a.frozenAt.localeCompare(b.frozenAt) || a.name.localeCompare(b.name, "hu");
