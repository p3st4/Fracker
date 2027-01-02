import { openStore, NOW, Inc } from "./store.js";
import { UNITS, parseQty, formatQty, round, isoDate, daysSince, ageText, matches, urgentFirst, addMonths, expiryState, expiryText, fold } from "./model.js";
import { ICONS, resolveIcon } from "./food.js";
import { GLYPHS } from "./glyphs.js";

const root = document.getElementById("app");
const OLD_DAYS = 180; // ennyi nap után kap kiemelést egy tétel, ha nincs megadva lejárata

const DEFAULT_MONTHS = 12; // új tételnél ennyi hónap a felajánlott lejárat

const state = {
  user: null, denied: false, view: "stock", freezer: "all", query: "", expiring: false,
  freezers: null, items: null, log: null, members: null,
};
let store, stopWatching = () => {}, toastTimer;

// --- Segédek ---------------------------------------------------------------

/** Elem létrehozása; a szöveg mindig textként kerül be, sosem HTML-ként. */
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "value") el.value = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...children.flat().filter((c) => c != null && c !== false));
  return el;
}

/** Font Awesome ikon; díszítés, a jelentését mindig szöveg is hordozza. */
function foodIcon(id) {
  const [, glyph, color] = ICONS[id];
  const [viewBox, d] = GLYPHS[glyph];
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  for (const [k, v] of Object.entries({ viewBox, class: `food ${color}`, "aria-hidden": "true" })) svg.setAttribute(k, v);
  const path = document.createElementNS(NS, "path");
  path.setAttribute("d", d);
  svg.append(path);
  return svg;
}

function toast(text) {
  const el = document.getElementById("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3500);
}

/** Offline a commit csak később teljesül, ezért nem várunk rá: a felület azonnal frissül. */
function save(ops, message) {
  store.commit(ops).catch((e) => {
    console.error(e);
    toast("Nem sikerült menteni. Lehet, hogy közben más módosította.");
  });
  if (message) toast(message);
}

const freezerName = (id) => state.freezers.find((f) => f.id === id)?.name ?? "Ismeretlen fagyasztó";
const sortedFreezers = () => [...state.freezers].sort((a, b) => a.name.localeCompare(b.name, "hu", { numeric: true }));
const qtyText = (x) => `${formatQty(x.qty)} ${x.unit}`;
const logOp = (type, item, qty, freezerId) => ({
  op: "set", col: "log", id: store.newId(),
  data: {
    type, item: item.name, qty: round(qty), unit: item.unit, freezer: freezerName(freezerId),
    by: state.user.email, byName: state.user.name, at: NOW,
  },
});

// --- Párbeszédablakok ------------------------------------------------------

/** submit(form, button) igazat ad vissza, ha az ablak bezárható. */
function openDialog(title, body, buttons, submit) {
  const form = h("form", { novalidate: true, onsubmit: (e) => {
    e.preventDefault();
    if (submit(form, e.submitter?.value)) dialog.close();
  } },
    h("h2", {}, title), body, h("p", { class: "error", role: "alert" }),
    h("div", { class: "actions" },
      h("button", { type: "button", class: "quiet", onclick: () => dialog.close() }, "Mégse"), buttons));
  const dialog = h("dialog", { onclose: () => dialog.remove(), "aria-label": title }, form);
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

function fail(form, text, field) {
  form.querySelector(".error").textContent = text;
  form.elements[field]?.focus();
  return false;
}

const field = (label, control) => h("label", { class: "field" }, h("span", {}, label), control);
const options = (pairs, selected) =>
  pairs.map(([value, text]) => h("option", { value, selected: value === selected }, text));

function itemDialog(item) {
  const known = new Map();
  for (const x of [...state.log].reverse()) known.set(fold(x.item), { name: x.item, unit: x.unit });
  const start = item ?? {
    name: "", qty: "", unit: "db", note: "", frozenAt: isoDate(), expiresAt: addMonths(isoDate(), DEFAULT_MONTHS),
    freezerId: state.freezer === "all" ? sortedFreezers()[0].id : state.freezer,
  };
  const unit = h("select", { name: "unit" }, options(UNITS.map((u) => [u, u]), start.unit));
  const name = h("input", {
    name: "name", value: start.name, maxlength: 80, list: "known", autocomplete: "off",
    placeholder: "pl. csirkemell", autofocus: !item,
    oninput: () => showIcon(),
    onchange: () => {
      showIcon();
      const k = known.get(fold(name.value.trim()));
      if (!item && k) unit.value = k.unit;
    },
  });
  // Üres ikon = automatikus, a név alapján; csak a kézzel választottat tároljuk.
  let icon = start.icon ?? "";
  const iconButton = h("button", {
    type: "button", class: "icon-button", "aria-expanded": "false",
    onclick: () => togglePicker(picker.hidden),
  });
  const choose = (value) => { icon = value; showIcon(); togglePicker(false); iconButton.focus(); };
  const picker = h("div", { class: "picker", hidden: true, role: "group", "aria-label": "Ikon választása" },
    h("button", { type: "button", class: "auto", onclick: () => choose("") }, "Automatikus, a név alapján"),
    Object.entries(ICONS).map(([id, [label]]) =>
      h("button", { type: "button", "data-icon": id, onclick: () => choose(id) }, foodIcon(id), h("span", {}, label))));
  function togglePicker(open) {
    picker.hidden = !open;
    iconButton.setAttribute("aria-expanded", String(open));
  }
  function showIcon() {
    const current = resolveIcon(icon, name.value);
    iconButton.replaceChildren(foodIcon(current));
    iconButton.setAttribute("aria-label", `Ikon: ${ICONS[current][0]}. Módosítás`);
    for (const b of picker.children) b.setAttribute("aria-pressed", String((b.dataset.icon ?? "") === (icon && current)));
  }
  showIcon();
  // A gyorsgomb a betétel napjától számol, és követi, ha azt utólag átírják.
  let months = item ? null : DEFAULT_MONTHS;
  const frozenAt = h("input", {
    name: "frozenAt", type: "date", value: start.frozenAt, max: isoDate(),
    onchange: () => { if (months) setMonths(months); },
  });
  const expiresAt = h("input", { name: "expiresAt", type: "date", value: start.expiresAt ?? "", onchange: () => { months = null; } });
  const setMonths = (n) => {
    months = n;
    expiresAt.value = n ? addMonths(frozenAt.value || isoDate(), n) : "";
  };
  const quick = (n, text, label) => h("button", { type: "button", "aria-label": label, onclick: () => setMonths(n) }, text);
  const body = h("div", { class: "fields" },
    h("div", { class: "name-row" }, iconButton, field("Mi ez?", name)),
    picker,
    h("datalist", { id: "known" }, [...known.values()].map((k) => h("option", { value: k.name }))),
    h("div", { class: "pair" },
      field("Mennyiség", h("input", { name: "qty", inputmode: "decimal", autocomplete: "off", value: item ? formatQty(item.qty).replace(/\s/g, "") : "" })),
      field("Egység", unit)),
    field("Melyik fagyasztóba?", h("select", { name: "freezerId" },
      options(sortedFreezers().map((f) => [f.id, f.name]), start.freezerId))),
    field("Mikor került be?", frozenAt),
    h("div", { class: "field" }, field("Meddig jó? (nem kötelező)", expiresAt),
      h("div", { class: "quick" }, [3, 6, 12].map((n) => quick(n, `${n} hó`, `${n} hónapig jó`)),
        quick(0, "Nincs", "Nincs lejárat"))),
    field("Megjegyzés (nem kötelező)", h("input", { name: "note", value: start.note, maxlength: 200, autocomplete: "off" })));

  openDialog(item ? "Tétel szerkesztése" : "Új tétel", body, h("button", { class: "primary" }, item ? "Mentés" : "Betettem"), (form) => {
    const v = Object.fromEntries(new FormData(form));
    const data = {
      name: v.name.trim(), qty: parseQty(v.qty), unit: v.unit,
      freezerId: v.freezerId, frozenAt: v.frozenAt, note: v.note.trim(),
    };
    if (!data.name) return fail(form, "Írd be, mi került a fagyasztóba.", "name");
    if (!data.qty) return fail(form, "A mennyiség nullánál nagyobb szám legyen, például 2 vagy 0,5.", "qty");
    if (!data.frozenAt || daysSince(data.frozenAt) < 0) return fail(form, "Adj meg egy mai vagy korábbi dátumot.", "frozenAt");
    if (v.expiresAt && v.expiresAt < v.frozenAt) return fail(form, "A lejárat nem lehet korábbi a betétel napjánál.", "expiresAt");
    if (v.expiresAt || item?.expiresAt) data.expiresAt = v.expiresAt;
    if (icon || item?.icon) data.icon = icon;
    if (!item) {
      save([
        { op: "set", col: "items", id: store.newId(), data: { ...data, by: state.user.email, byName: state.user.name } },
        logOp("in", data, data.qty, data.freezerId),
      ], `Betéve: ${data.name}`);
      return true;
    }
    // Csak a tényleg átírt mezők mennek, hogy más egyidejű módosítását ne írjuk felül.
    const changes = Object.fromEntries(Object.entries(data).filter(([k, x]) => x !== item[k]));
    if (Object.keys(changes).length) {
      const moved = "freezerId" in changes && Object.keys(changes).length === 1;
      save([
        { op: "update", col: "items", id: item.id, data: changes },
        logOp(moved ? "move" : "edit", data, data.qty, data.freezerId),
      ], "Mentve");
    }
    return true;
  });
}

function takeDialog(item) {
  const pieces = !["kg", "g", "l"].includes(item.unit);
  const input = h("input", {
    name: "qty", inputmode: "decimal", autocomplete: "off",
    value: formatQty(pieces ? Math.min(1, item.qty) : item.qty).replace(/\s/g, ""),
  });
  const step = (by) => h("button", {
    type: "button", class: "step", "aria-label": by > 0 ? "Több" : "Kevesebb",
    onclick: () => {
      const next = round((parseQty(input.value) ?? 0) + by);
      if (next > 0 && next <= item.qty) input.value = formatQty(next).replace(/\s/g, "");
    },
  }, by > 0 ? "+" : "−");
  const body = h("div", { class: "fields" },
    h("p", {}, `${item.name} – bent van: ${qtyText(item)} (${freezerName(item.freezerId)})`),
    h("div", { class: "field" }, h("span", { id: "take-label" }, `Mennyit veszel ki? (${item.unit})`),
      h("div", { class: "stepper" }, pieces && step(-1), input, pieces && step(1))));
  input.setAttribute("aria-labelledby", "take-label");

  openDialog("Kivétel", body, [
    h("button", { class: "primary", value: "some" }, "Kiveszem"),
    h("button", { type: "submit", value: "all" }, "Mindet"),
  ], (form, button) => {
    const current = state.items.find((x) => x.id === item.id);
    if (!current) return fail(form, "Ezt a tételt közben valaki már kivette.");
    const qty = button === "all" ? current.qty : parseQty(input.value);
    if (!qty) return fail(form, "Adj meg egy nullánál nagyobb számot.", "qty");
    if (qty > current.qty + 1e-9) return fail(form, `Ennyi nincs bent, legfeljebb ${qtyText(current)} vehető ki.`, "qty");
    const empty = round(current.qty - qty) <= 0;
    save([
      empty ? { op: "delete", col: "items", id: item.id }
        : { op: "update", col: "items", id: item.id, data: { qty: new Inc(-qty) } },
      logOp("out", current, qty, current.freezerId),
    ], `Kivéve: ${formatQty(qty)} ${item.unit} ${item.name}`);
    return true;
  });
}

function freezerDialog(freezer) {
  const body = field("A fagyasztó neve", h("input", {
    name: "name", value: freezer?.name ?? "", maxlength: 40, autocomplete: "off", placeholder: "pl. Konyha vagy Pince",
  }));
  openDialog(freezer ? "Fagyasztó átnevezése" : "Új fagyasztó", body, h("button", { class: "primary" }, "Mentés"), (form) => {
    const name = form.elements.name.value.trim();
    if (!name) return fail(form, "Adj nevet a fagyasztónak.", "name");
    if (state.freezers.some((f) => f.id !== freezer?.id && fold(f.name) === fold(name))) {
      return fail(form, "Ilyen nevű fagyasztó már van.", "name");
    }
    save([{ op: "set", col: "freezers", id: freezer?.id ?? store.newId(), data: { name } }], "Mentve");
    return true;
  });
}

function memberDialog() {
  const body = field("Google-fiók e-mail-címe", h("input", { name: "email", type: "email", autocomplete: "off", maxlength: 200 }));
  openDialog("Családtag hozzáadása", body, h("button", { class: "primary" }, "Hozzáadás"), (form) => {
    const email = form.elements.email.value.trim().toLowerCase();
    if (!/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(email)) return fail(form, "Ez nem tűnik érvényes e-mail-címnek.", "email");
    save([{ op: "set", col: "members", id: email, data: { by: state.user.email } }], `Hozzáadva: ${email}`);
    return true;
  });
}

function confirmDialog(title, text, label, action) {
  openDialog(title, h("p", {}, text), h("button", { class: "danger" }, label), () => { action(); return true; });
}

// --- Nézetek ---------------------------------------------------------------

function itemRow(item) {
  const expiry = expiryState(item.expiresAt);
  const old = !expiry && daysSince(item.frozenAt) >= OLD_DAYS;
  return h("li", { class: "item" },
    h("button", { class: "item-main", "aria-label": `${item.name} szerkesztése`, onclick: () => itemDialog(item) },
      h("span", { class: "item-icon" }, foodIcon(resolveIcon(item.icon, item.name))),
      h("span", { class: "item-name" }, item.name),
      h("span", { class: "item-qty" }, qtyText(item)),
      h("span", { class: "item-meta" },
        h("span", { class: old ? "old" : null }, `${item.frozenAt.replaceAll("-", ". ")}. · ${ageText(item.frozenAt)}`),
        item.note && ` · ${item.note}`),
      expiry && h("span", { class: `expiry ${expiry}` }, expiryText(item.expiresAt))),
    h("button", { class: "take", "aria-label": `${item.name} kivétele`, onclick: () => takeDialog(item) }, "Kivesz"));
}

const needsAttention = (item) => ["expired", "soon"].includes(expiryState(item.expiresAt));

function expiryBanner() {
  const count = (wanted) => state.items.filter((i) => expiryState(i.expiresAt) === wanted).length;
  const expired = count("expired"), soon = count("soon");
  if (!expired && !soon) { state.expiring = false; return null; }
  const text = [expired && `${expired} tétel lejárt`, soon && `${soon} tétel hamarosan lejár`].filter(Boolean).join(", ");
  return h("button", {
    class: `alert ${expired ? "expired" : "soon"}`, "aria-pressed": String(state.expiring),
    onclick: () => {
      state.expiring = !state.expiring;
      if (state.expiring) { state.freezer = "all"; state.query = ""; }
      render();
    },
  }, h("span", {}, text), h("span", { class: "alert-action" }, state.expiring ? "Összes tétel" : "Mutasd"));
}

function board() {
  const shown = state.items
    .filter((i) => matches(i, state.query) && (!state.expiring || needsAttention(i))).sort(urgentFirst);
  const all = sortedFreezers();
  // Ha egy fagyasztót épp akkor töröltek, amikor más beletett valamit, a tétel akkor se tűnjön el.
  const orphans = new Set(state.items.map((i) => i.freezerId).filter((id) => !all.some((f) => f.id === id)));
  const groups = [...all, ...[...orphans].map((id) => ({ id, name: freezerName(id) }))]
    .filter((f) => state.freezer === "all" || f.id === state.freezer)
    .map((f) => ({ ...f, items: shown.filter((i) => i.freezerId === f.id) }))
    .filter((g) => g.items.length || !(state.query || state.expiring));
  if (!groups.length) {
    return h("p", { class: "empty" }, state.query ? `Nincs találat erre: „${state.query}”.` : "Ebben a fagyasztóban nincs lejáró tétel.");
  }
  return h("div", { class: "board" }, groups.map((g) => h("section", { class: "freezer" },
    h("h2", {}, g.name, h("small", {}, `${g.items.length} tétel`)),
    g.items.length ? h("ul", {}, g.items.map(itemRow)) : h("p", { class: "empty" }, "Üres."))));
}

function stockView() {
  if (!state.freezers.length) {
    return h("div", { class: "welcome" }, h("h2", {}, "Melyik fagyasztóval kezdjük?"),
      h("p", {}, "Vedd fel az elsőt, utána már rögzítheted is, mi van benne."),
      h("button", { class: "primary", onclick: () => freezerDialog() }, "Fagyasztó hozzáadása"));
  }
  const banner = expiryBanner();
  const list = h("div", {}, board());
  const tab = (id, name, count) => h("button", {
    class: "chip", "aria-pressed": String(state.freezer === id),
    onclick: () => { state.freezer = id; render(); },
  }, name, h("small", {}, String(count)));
  return h("div", {}, banner,
    h("div", { class: "filters" },
      h("input", {
        type: "search", id: "search", value: state.query, placeholder: "Keresés", "aria-label": "Keresés a készletben",
        oninput: (e) => { state.query = e.target.value.trim(); list.replaceChildren(board()); },
      }),
      h("div", { class: "chips" }, tab("all", "Mind", state.items.length),
        sortedFreezers().map((f) => tab(f.id, f.name, state.items.filter((i) => i.freezerId === f.id).length)))),
    list,
    h("button", { class: "primary add", onclick: () => itemDialog() }, "+ Új tétel"));
}

const LOG_TEXT = { in: "Betéve", out: "Kivéve", edit: "Módosítva", move: "Áthelyezve" };

function logView() {
  if (!state.log.length) return h("p", { class: "empty" }, "Még nem történt semmi. Itt látod majd, mi került be és ki.");
  const days = new Map();
  for (const x of state.log) {
    const day = isoDate(new Date(x.at));
    days.set(day, [...(days.get(day) ?? []), x]);
  }
  return h("div", { class: "log" }, [...days].map(([day, rows]) => h("section", {},
    h("h2", {}, new Date(`${day}T12:00`).toLocaleDateString("hu-HU", { year: "numeric", month: "long", day: "numeric", weekday: "long" })),
    h("ul", {}, rows.map((x) => h("li", {},
      h("span", { class: `tag ${x.type}` }, LOG_TEXT[x.type]),
      h("span", { class: "log-what" }, h("strong", {}, x.item), ` ${qtyText(x)}`,
        h("small", {}, [x.freezer, !store.demo && x.byName, new Date(x.at).toLocaleTimeString("hu-HU", { hour: "2-digit", minute: "2-digit" })]
          .filter(Boolean).join(" · ")))))))));
}

function settingsView() {
  const freezerRow = (f) => {
    const used = state.items.some((i) => i.freezerId === f.id);
    return h("li", {}, h("span", {}, f.name),
      h("button", { class: "quiet", "aria-label": `${f.name} átnevezése`, onclick: () => freezerDialog(f) }, "Átnevezés"),
      h("button", { class: "quiet", "aria-label": `${f.name} törlése`, onclick: () => {
        if (used) return toast("Előbb ürítsd ki, vagy helyezd át a benne lévő tételeket.");
        confirmDialog("Fagyasztó törlése", `Biztosan törlöd ezt: „${f.name}”?`, "Törlés", () => {
          if (state.freezer === f.id) state.freezer = "all";
          save([{ op: "delete", col: "freezers", id: f.id }], "Törölve");
        });
      } }, "Törlés"));
  };
  const memberRow = (m) => h("li", {}, h("span", {}, m.id),
    m.id === state.user.email ? h("small", {}, "te")
      : h("button", { class: "quiet", "aria-label": `${m.id} eltávolítása`, onclick: () =>
        confirmDialog("Hozzáférés elvétele", `${m.id} ezután nem látja az adatokat.`, "Eltávolítás",
          () => save([{ op: "delete", col: "members", id: m.id }], "Eltávolítva")) }, "Eltávolítás"));
  const theme = (value, text) => h("button", {
    "aria-pressed": String(frackerTheme.get() === value),
    onclick: () => { frackerTheme.set(value); render(); },
  }, text);
  return h("div", { class: "settings" },
    h("section", {}, h("h2", {}, "Fagyasztók"), h("ul", {}, sortedFreezers().map(freezerRow)),
      h("button", { onclick: () => freezerDialog() }, "Fagyasztó hozzáadása")),
    !store.demo && h("section", {}, h("h2", {}, "Kik férnek hozzá?"),
      h("ul", {}, [...state.members].sort((a, b) => a.id.localeCompare(b.id)).map(memberRow)),
      h("button", { onclick: memberDialog }, "Családtag hozzáadása")),
    h("section", {}, h("h2", {}, "Téma"),
      h("div", { class: "themes", role: "group", "aria-label": "Téma" },
        theme("auto", "Automatikus"), theme("light", "Világos"), theme("dark", "Sötét")),
      h("p", { class: "hint" }, "Az automatikus az eszköz beállítását követi. A választás csak ezen az eszközön érvényes.")),
    !store.demo && h("section", {}, h("h2", {}, "Fiók"), h("p", {}, `${state.user.name} (${state.user.email})`),
      h("button", { onclick: () => store.signOut() }, "Kijelentkezés")));
}

function message(title, text, ...buttons) {
  root.replaceChildren(h("main", { class: "welcome" }, h("img", { src: "icons/icon-192.png", alt: "", width: 72, height: 72 }),
    h("h1", {}, title), h("p", {}, text), ...buttons));
}

function render() {
  if (!state.user) {
    return message("Fracker", "Lépj be, hogy lásd, mi van a fagyasztókban.",
      h("button", { class: "primary", onclick: () => store.signIn().catch((e) => {
        console.error(e);
        if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(e.code)) {
          toast(e.code === "auth/popup-blocked" ? "A böngésző letiltotta a belépési ablakot. Engedélyezd, majd próbáld újra." : "A belépés nem sikerült. Próbáld újra.");
        }
      }) }, "Belépés Google-fiókkal"));
  }
  if (state.denied) {
    return message("Nincs hozzáférésed", `Ezzel a fiókkal léptél be: ${state.user.email}. Kérd meg valamelyik családtagot, hogy a Beállításokban vegyen fel.`,
      h("button", { class: "primary", onclick: () => location.reload() }, "Újrapróbálom"),
      h("button", { onclick: () => store.signOut() }, "Másik fiók"));
  }
  if (!state.freezers || !state.items || !state.log || !state.members) {
    return root.replaceChildren(h("p", { class: "loading" }, "Betöltés…"));
  }
  if (state.freezer !== "all" && !state.freezers.some((f) => f.id === state.freezer)) state.freezer = "all";

  // Ha más eszközről jön adat gépelés közben, a keresőmező fókusza megmarad.
  const search = document.activeElement?.id === "search" ? document.activeElement : null;
  const caret = search?.selectionStart;
  const chipScroll = document.querySelector(".chips")?.scrollLeft;
  const nav = (view, text) => h("button", {
    "aria-current": state.view === view ? "page" : null,
    onclick: () => { state.view = view; render(); scrollTo(0, 0); },
  }, text);
  root.replaceChildren(
    h("header", {}, h("h1", {}, "Fracker"),
      h("nav", {}, nav("stock", "Készlet"), nav("log", "Napló"), nav("settings", "Beállítások"))),
    store.demo ? h("p", { class: "banner" }, "Próbamód: az adatok csak ezen az eszközön vannak meg.") : "",
    h("main", {}, { stock: stockView, log: logView, settings: settingsView }[state.view]()));
  if (chipScroll) document.querySelector(".chips")?.scrollTo(chipScroll, 0);
  if (search) {
    const next = document.getElementById("search");
    next?.focus();
    next?.setSelectionRange(caret, caret);
  }
}

// --- Indulás ---------------------------------------------------------------

try {
  store = await openStore();
  store.onUser((user) => {
    stopWatching();
    Object.assign(state, { user, denied: false, freezers: null, items: null, log: null, members: null });
    render();
    if (!user) return;
    stopWatching = store.watch((col, rows) => { state[col] = rows; render(); }, (e) => {
      console.error(e);
      if (e.code === "permission-denied") { state.denied = true; render(); }
      else toast("Nem érem el az adatbázist. Töltsd újra az oldalt.");
    });
  });
} catch (e) {
  console.error(e);
  message("Nem sikerült elindulni", "Ellenőrizd az internetkapcsolatot, majd töltsd újra az oldalt.",
    h("button", { class: "primary", onclick: () => location.reload() }, "Újratöltés"));
}

// Ha az app napokig nyitva marad a háttérben, a „ma” és a lejáratok frissüljenek.
let shownDay = isoDate();
document.addEventListener("visibilitychange", () => {
  if (document.hidden || shownDay === isoDate() || !state.user) return;
  shownDay = isoDate();
  render();
});

if ("serviceWorker" in navigator && location.hostname !== "localhost") navigator.serviceWorker.register("sw.js");
