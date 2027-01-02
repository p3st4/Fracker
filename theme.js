// Világos vagy sötét téma. Szándékosan nem modul: a <head>-ben fut, mielőtt az oldal kirajzolódna,
// így induláskor nem villan fel a másik téma. A választás csak ezen az eszközön érvényes.
(() => {
  const KEY = "fracker-theme";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const valid = (x) => (["light", "dark"].includes(x) ? x : "auto");
  let choice = "auto";
  try { choice = valid(localStorage.getItem(KEY)); } catch { /* letiltott tárhelynél marad az automatikus */ }

  function apply() {
    const theme = choice === "auto" ? (system.matches ? "dark" : "light") : choice;
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#10191e" : "#eef3f5";
  }

  window.frackerTheme = {
    get: () => choice,
    set(next) {
      choice = valid(next);
      try { localStorage.setItem(KEY, choice); } catch { /* erre a megnyitásra akkor is érvényes */ }
      apply();
    },
  };
  system.addEventListener("change", apply);
  // Ha egy másik lapon váltanak témát, ez is kövesse.
  addEventListener("storage", (e) => { if (e.key === KEY) { choice = valid(e.newValue); apply(); } });
  apply();
})();
