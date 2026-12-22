// Menú semanal: qué se come cada día de lunes a viernes (compartido en Supabase).
import { supabase } from "./supabase-client.js";

const MENU_TABLE = "menu_semanal";
const DIAS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
const TAPER_PREFIX = "Taper: ";

// Ideas para rellenar el menú, agrupadas por tipo de plato.
const IDEAS = {
  "🥄 Cuchara": [
    "Lentejas", "Garbanzos con espinacas", "Puchero", "Potaje de habichuelas",
    "Crema de calabacín", "Sopa de picadillo", "Cocido",
  ],
  "🍝 Pasta y arroz": [
    "Macarrones con tomate", "Espaguetis carbonara", "Lasaña", "Arroz con pollo",
    "Paella", "Arroz a la cubana", "Ensalada de pasta",
  ],
  "🍗 Carne": [
    "Pollo al horno con patatas", "Filetes con ensalada", "Albóndigas en salsa",
    "Hamburguesas caseras", "Lomo con pimientos", "Pollo al curry",
  ],
  "🐟 Pescado": [
    "Merluza a la plancha", "Salmón al horno", "Varitas de merluza con ensalada",
    "Atún con tomate", "Merluza en salsa verde",
  ],
  "🥚 Huevos y ligero": [
    "Tortilla de patatas", "Huevos rotos", "Revuelto de champiñones", "Ensaladilla rusa",
    "Salmorejo", "Pizza casera", "Croquetas con ensalada",
  ],
};

const el = {
  weekLabel: document.querySelector("#menu-week-label"),
  prev: document.querySelector("#menu-prev"),
  next: document.querySelector("#menu-next"),
  fill: document.querySelector("#menu-fill"),
  days: document.querySelector("#menu-days"),
  modal: document.querySelector("#ideas-modal"),
  modalTitle: document.querySelector("#ideas-title"),
  modalBody: document.querySelector("#ideas-body"),
  modalClose: document.querySelector("#ideas-close"),
  random: document.querySelector("#ideas-random"),
};

let weekOffset = 0;
let menu = {}; // dia (1-5) -> comida
let tapers = [];
let ideasForDay = null;

el.prev.addEventListener("click", () => changeWeek(-1));
el.next.addEventListener("click", () => changeWeek(1));
el.fill.addEventListener("click", fillEmptyDays);
el.modalClose.addEventListener("click", closeIdeas);
el.modal.addEventListener("click", (event) => {
  if (event.target === el.modal) closeIdeas();
});
el.random.addEventListener("click", () => {
  if (ideasForDay) {
    saveDay(ideasForDay, pickRandomIdea());
    closeIdeas();
  }
});
document.querySelector("#tab-menu").addEventListener("click", loadMenu);

loadMenu();

/* ------------------------------- Fechas ------------------------------- */

// Lunes de la semana actual; el sábado y el domingo ya se muestra la siguiente.
function getWeekStart(offset) {
  const today = new Date();
  const day = today.getDay();
  const diff = day === 0 ? 1 : day === 6 ? 2 : 1 - day;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diff + offset * 7);
  monday.setHours(12, 0, 0, 0);
  return monday;
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/* ------------------------------- Datos ------------------------------- */

async function loadMenu() {
  const weekStart = toISODate(getWeekStart(weekOffset));

  const [menuResult, taperResult] = await Promise.all([
    supabase.from(MENU_TABLE).select("dia, comida").eq("week_start", weekStart),
    supabase
      .from("inventario")
      .select("nombre, nevera")
      .eq("consumido", false)
      .like("nombre", `${TAPER_PREFIX}%`),
  ]);

  if (menuResult.error) {
    console.error(menuResult.error);
  }

  menu = Object.fromEntries((menuResult.data ?? []).map((row) => [row.dia, row.comida]));
  tapers = (taperResult.data ?? []).map((row) => ({
    nombre: row.nombre.slice(TAPER_PREFIX.length),
    nevera: row.nevera,
  }));

  render();
}

async function saveDay(dia, comida) {
  const texto = comida.trim();
  const weekStart = toISODate(getWeekStart(weekOffset));

  if (texto) {
    menu[dia] = texto;
    render();
    const { error } = await supabase
      .from(MENU_TABLE)
      .upsert({ week_start: weekStart, dia, comida: texto, updated_at: new Date().toISOString() });
    if (error) console.error(error);
  } else {
    delete menu[dia];
    render();
    const { error } = await supabase
      .from(MENU_TABLE)
      .delete()
      .eq("week_start", weekStart)
      .eq("dia", dia);
    if (error) console.error(error);
  }
}

function changeWeek(delta) {
  weekOffset += delta;
  loadMenu();
}

function pickRandomIdea(exclude = []) {
  const all = Object.values(IDEAS).flat().filter((idea) => !exclude.includes(idea));
  return all[Math.floor(Math.random() * all.length)];
}

async function fillEmptyDays() {
  const used = Object.values(menu);
  for (let dia = 1; dia <= 5; dia++) {
    if (!menu[dia]) {
      const idea = pickRandomIdea(used);
      used.push(idea);
      await saveDay(dia, idea);
    }
  }
}

/* ------------------------------- Pintar ------------------------------- */

function render() {
  const monday = getWeekStart(weekOffset);
  const friday = addDays(monday, 4);
  const fmt = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" });
  el.weekLabel.textContent =
    weekOffset === 0
      ? `Esta semana · ${fmt.format(monday)} – ${fmt.format(friday)}`
      : `${fmt.format(monday)} – ${fmt.format(friday)}`;

  const todayISO = toISODate(new Date());
  const emptyDays = DIAS.filter((_, i) => !menu[i + 1]).length;
  el.fill.classList.toggle("hidden", emptyDays === 0);

  el.days.innerHTML = "";

  DIAS.forEach((nombreDia, index) => {
    const dia = index + 1;
    const date = addDays(monday, index);
    const comida = menu[dia] ?? "";

    const card = document.createElement("li");
    card.className = "menu-day";
    if (toISODate(date) === todayISO) card.classList.add("is-today");
    if (comida) card.classList.add("has-meal");

    const head = document.createElement("div");
    head.className = "menu-day-head";
    const title = document.createElement("span");
    title.className = "menu-day-name";
    title.textContent = nombreDia;
    const sub = document.createElement("span");
    sub.className = "menu-day-date";
    sub.textContent = toISODate(date) === todayISO ? "Hoy" : fmt.format(date);
    head.append(title, sub);

    const row = document.createElement("div");
    row.className = "menu-day-row";

    const input = document.createElement("input");
    input.type = "text";
    input.className = "menu-day-input";
    input.placeholder = "¿Qué se come?";
    input.value = comida;
    input.maxLength = 80;
    input.setAttribute("aria-label", `Comida del ${nombreDia.toLowerCase()}`);
    input.addEventListener("change", () => saveDay(dia, input.value));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") input.blur();
    });

    const ideasButton = document.createElement("button");
    ideasButton.type = "button";
    ideasButton.className = "menu-day-ideas";
    ideasButton.textContent = "💡 Ideas";
    ideasButton.addEventListener("click", () => openIdeas(dia));

    row.append(input, ideasButton);

    if (comida) {
      const clear = document.createElement("button");
      clear.type = "button";
      clear.className = "menu-day-clear";
      clear.setAttribute("aria-label", `Borrar la comida del ${nombreDia.toLowerCase()}`);
      clear.textContent = "✕";
      clear.addEventListener("click", () => saveDay(dia, ""));
      row.append(clear);
    }

    card.append(head, row);
    el.days.append(card);
  });
}

function openIdeas(dia) {
  ideasForDay = dia;
  el.modalTitle.textContent = `Ideas para el ${DIAS[dia - 1].toLowerCase()}`;
  el.modalBody.innerHTML = "";

  const groups = { ...IDEAS };
  if (tapers.length > 0) {
    el.modalBody.append(
      buildGroup(
        "🍱 Tápers que tenéis en la nevera",
        tapers.map((t) => (t.nevera === "pablo" ? `${t.nombre} (táper de Pablo)` : `${t.nombre} (táper)`)),
        dia,
        true
      )
    );
  }

  for (const [group, ideas] of Object.entries(groups)) {
    el.modalBody.append(buildGroup(group, ideas, dia, false));
  }

  el.modal.classList.remove("hidden");
}

function buildGroup(title, ideas, dia, highlight) {
  const section = document.createElement("section");
  section.className = "ideas-group";
  if (highlight) section.classList.add("is-highlight");

  const h = document.createElement("h3");
  h.textContent = title;

  const list = document.createElement("div");
  list.className = "ideas-chips";

  for (const idea of ideas) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "idea-chip";
    chip.textContent = idea;
    chip.addEventListener("click", () => {
      saveDay(dia, idea);
      closeIdeas();
    });
    list.append(chip);
  }

  section.append(h, list);
  return section;
}

function closeIdeas() {
  ideasForDay = null;
  el.modal.classList.add("hidden");
}
