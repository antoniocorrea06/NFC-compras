import { supabase } from "./supabase-client.js";

const SHOPPING_TABLE = "shopping_list_items";
const CATEGORIAS_TABLE = "categorias";
const HISTORIAL_TABLE = "historial_compras";
const INVENTARIO_TABLE = "inventario";

const DIAS_AVISO_CADUCIDAD = 2;

// Cada producto habitual lleva ya asignada su categoría (debe coincidir
// exactamente con el "nombre" de la tabla `categorias` en Supabase, que es
// la que da la caducidad por defecto).
const COMMON_ITEMS = [
  // Lácteos y huevos
  { name: "Queso Philadelphia", emoji: "🧀", categoria: "Lácteos frescos" },
  { name: "Leche", emoji: "🥛", categoria: "Lácteos frescos" },
  { name: "Yogures", emoji: "🥣", categoria: "Lácteos frescos" },
  { name: "Cuajada", emoji: "🍮", categoria: "Lácteos frescos" },
  { name: "Mantequilla", emoji: "🧈", categoria: "Lácteos frescos" },
  { name: "Queso rallado", emoji: "🧀", categoria: "Lácteos frescos" },
  { name: "Queso en lonchas", emoji: "🧀", categoria: "Lácteos frescos" },
  { name: "Nata", emoji: "🥛", categoria: "Lácteos frescos" },
  { name: "Huevos", emoji: "🥚", categoria: "Huevos" },

  // Carne y pescado
  { name: "Pechuga de pollo", emoji: "🍗", categoria: "Carnes y pescado frescos" },
  { name: "Carne picada", emoji: "🥩", categoria: "Carnes y pescado frescos" },
  { name: "Filetes de ternera", emoji: "🥩", categoria: "Carnes y pescado frescos" },
  { name: "Hamburguesas", emoji: "🍔", categoria: "Carnes y pescado frescos" },
  { name: "Salchichas", emoji: "🌭", categoria: "Carnes y pescado frescos" },
  { name: "Salmón", emoji: "🐟", categoria: "Carnes y pescado frescos" },
  { name: "Merluza", emoji: "🐟", categoria: "Carnes y pescado frescos" },

  // Embutidos
  { name: "Jamón cocido", emoji: "🍖", categoria: "Embutidos" },
  { name: "Jamón serrano", emoji: "🍖", categoria: "Embutidos" },
  { name: "Bacon", emoji: "🥓", categoria: "Embutidos" },

  // Fruta y verdura
  { name: "Plátano", emoji: "🍌", categoria: "Frutas y verduras" },
  { name: "Manzana", emoji: "🍎", categoria: "Frutas y verduras" },
  { name: "Naranja", emoji: "🍊", categoria: "Frutas y verduras" },
  { name: "Fresas", emoji: "🍓", categoria: "Frutas y verduras" },
  { name: "Uvas", emoji: "🍇", categoria: "Frutas y verduras" },
  { name: "Limón", emoji: "🍋", categoria: "Frutas y verduras" },
  { name: "Sandía", emoji: "🍉", categoria: "Frutas y verduras" },
  { name: "Aguacate", emoji: "🥑", categoria: "Frutas y verduras" },
  { name: "Tomate", emoji: "🍅", categoria: "Frutas y verduras" },
  { name: "Lechuga", emoji: "🥬", categoria: "Frutas y verduras" },
  { name: "Cebolla", emoji: "🧅", categoria: "Frutas y verduras" },
  { name: "Patata", emoji: "🥔", categoria: "Frutas y verduras" },
  { name: "Zanahoria", emoji: "🥕", categoria: "Frutas y verduras" },
  { name: "Pimiento", emoji: "🫑", categoria: "Frutas y verduras" },
  { name: "Pepino", emoji: "🥒", categoria: "Frutas y verduras" },
  { name: "Ajo", emoji: "🧄", categoria: "Frutas y verduras" },
  { name: "Calabacín", emoji: "🥒", categoria: "Frutas y verduras" },
  { name: "Champiñones", emoji: "🍄", categoria: "Frutas y verduras" },

  // Congelados
  { name: "Pizza", emoji: "🍕", categoria: "Congelados" },
  { name: "Patatas fritas congeladas", emoji: "🍟", categoria: "Congelados" },
  { name: "Croquetas", emoji: "🧆", categoria: "Congelados" },
  { name: "Varitas de merluza", emoji: "🐟", categoria: "Congelados" },
  { name: "Helado", emoji: "🍨", categoria: "Congelados" },

  // Despensa
  { name: "Pasta", emoji: "🍝", categoria: "Conservas y no perecederos" },
  { name: "Arroz", emoji: "🍚", categoria: "Conservas y no perecederos" },
  { name: "Harina", emoji: "🌾", categoria: "Conservas y no perecederos" },
  { name: "Legumbres", emoji: "🫘", categoria: "Conservas y no perecederos" },
  { name: "Aceite de oliva", emoji: "🫒", categoria: "Conservas y no perecederos" },
  { name: "Aceite de girasol", emoji: "🌻", categoria: "Conservas y no perecederos" },
  { name: "Vinagre", emoji: "🍶", categoria: "Conservas y no perecederos" },
  { name: "Sal", emoji: "🧂", categoria: "Conservas y no perecederos" },
  { name: "Azúcar", emoji: "🍬", categoria: "Conservas y no perecederos" },
  { name: "Especias", emoji: "🌶️", categoria: "Conservas y no perecederos" },
  { name: "Caldo", emoji: "🍲", categoria: "Conservas y no perecederos" },
  { name: "Atún", emoji: "🐟", categoria: "Conservas y no perecederos" },
  { name: "Tomate frito", emoji: "🥫", categoria: "Conservas y no perecederos" },
  { name: "Conservas de pescado", emoji: "🥫", categoria: "Conservas y no perecederos" },
  { name: "Maíz en lata", emoji: "🌽", categoria: "Conservas y no perecederos" },
  { name: "Aceitunas", emoji: "🫒", categoria: "Conservas y no perecederos" },
  { name: "Colacao", emoji: "🍫", categoria: "Conservas y no perecederos" },
  { name: "Mermelada", emoji: "🍓", categoria: "Conservas y no perecederos" },
  { name: "Patatas fritas", emoji: "🥔", categoria: "Conservas y no perecederos" },
  { name: "Frutos secos", emoji: "🥜", categoria: "Conservas y no perecederos" },

  // Pan y bebidas
  { name: "Pan", emoji: "🥖", categoria: "Otros" },
  { name: "Tostadas", emoji: "🍞", categoria: "Otros" },
  { name: "Agua", emoji: "💧", categoria: "Otros" },
  { name: "Café", emoji: "☕", categoria: "Otros" },
  { name: "Zumo", emoji: "🧃", categoria: "Otros" },
  { name: "Refrescos", emoji: "🥤", categoria: "Otros" },
  { name: "Vino", emoji: "🍷", categoria: "Otros" },
  { name: "Cerveza", emoji: "🍺", categoria: "Otros" },

  // Limpieza e higiene
  { name: "Papel higiénico", emoji: "🧻", categoria: "Sin caducidad" },
  { name: "Papel de cocina", emoji: "🧻", categoria: "Sin caducidad" },
  { name: "Servilletas", emoji: "🧻", categoria: "Sin caducidad" },
  { name: "Pañuelos", emoji: "🤧", categoria: "Sin caducidad" },
  { name: "Detergente", emoji: "🧴", categoria: "Sin caducidad" },
  { name: "Suavizante", emoji: "🧴", categoria: "Sin caducidad" },
  { name: "Lavavajillas", emoji: "🧽", categoria: "Sin caducidad" },
  { name: "Lejía", emoji: "🧴", categoria: "Sin caducidad" },
  { name: "Friegasuelos", emoji: "🪣", categoria: "Sin caducidad" },
  { name: "Estropajos", emoji: "🧽", categoria: "Sin caducidad" },
  { name: "Bolsas de basura", emoji: "🗑️", categoria: "Sin caducidad" },
  { name: "Papel de aluminio y film", emoji: "📦", categoria: "Sin caducidad" },
  { name: "Gel de ducha", emoji: "🧴", categoria: "Sin caducidad" },
  { name: "Champú", emoji: "🧴", categoria: "Sin caducidad" },
  { name: "Desodorante", emoji: "🧴", categoria: "Sin caducidad" },
  { name: "Pasta de dientes", emoji: "🪥", categoria: "Sin caducidad" },
  { name: "Cepillo de dientes", emoji: "🪥", categoria: "Sin caducidad" },
  { name: "Compresas y tampones", emoji: "🩹", categoria: "Sin caducidad" },
];

// Aspecto de cada categoría en el selector (mismo nombre que en COMMON_ITEMS)
// "Huevos" se muestra dentro de Lácteos, pero conserva su propia caducidad.
const DISPLAY_GROUP = { Huevos: "Lácteos frescos" };
const TAPER_PREFIX = "Taper: ";

const CATEGORY_META = {
  "Lácteos frescos": { label: "Lácteos y huevos", emoji: "🥛", color: "#E3EFFB" },
  "Frutas y verduras": { label: "Fruta y verdura", emoji: "🥦", color: "#E3F3D8" },
  "Carnes y pescado frescos": { label: "Carne y pescado", emoji: "🥩", color: "#FBE2DD" },
  "Embutidos": { label: "Embutidos", emoji: "🥓", color: "#F9E0D3" },
  "Congelados": { label: "Congelados", emoji: "🧊", color: "#DDF1F6" },
  "Conservas y no perecederos": { label: "Despensa", emoji: "🥫", color: "#F8EBCF" },
  "Otros": { label: "Pan y bebidas", emoji: "🥖", color: "#F6E6D6" },
  "Sin caducidad": { label: "Limpieza e higiene", emoji: "🧴", color: "#E6E9F8" },
};


const elements = {
  form: document.querySelector("#item-form"),
  input: document.querySelector("#item-input"),
  list: document.querySelector("#shopping-list"),
  quickPicks: document.querySelector("#quick-picks-list"),
  status: document.querySelector("#status"),
  clearButton: document.querySelector("#clear-button"),
  weekLabel: document.querySelector("#week-label"),
  expiryBanner: document.querySelector("#expiry-banner"),
  inventoryList: document.querySelector("#inventory-list"),
  taperList: document.querySelector("#taper-list"),
  inventoryTitle: document.querySelector("#inventory-title"),
  neveraButtons: {
    casa: document.querySelector("#nevera-casa"),
    pablo: document.querySelector("#nevera-pablo"),
  },
  neveraCounts: {
    casa: document.querySelector("#nevera-casa-count"),
    pablo: document.querySelector("#nevera-pablo-count"),
  },
  taperForm: document.querySelector("#taper-form"),
  taperInput: document.querySelector("#taper-input"),
  taperDate: document.querySelector("#taper-date"),
  checkoutModal: document.querySelector("#checkout-modal"),
  checkoutList: document.querySelector("#checkout-list"),
  checkoutConfirm: document.querySelector("#checkout-confirm"),
  checkoutCancel: document.querySelector("#checkout-cancel"),
  tabCompra: document.querySelector("#tab-compra"),
  tabNevera: document.querySelector("#tab-nevera"),
  tabMenu: document.querySelector("#tab-menu"),
  viewMenu: document.querySelector("#view-menu"),
  viewCompra: document.querySelector("#view-compra"),
  viewNevera: document.querySelector("#view-nevera"),
};

const nextWeekStart = getNextWeekStart();

// Estado en memoria
let categoriasMap = new Map(); // nombre -> { id, dias }
let latestGroupedItems = [];
let selectedCategory = null; // categoría abierta en el selector
let latestInventory = [];

// Neveras disponibles (deben coincidir con la columna `nevera` de `inventario`)
const NEVERAS = {
  casa: { label: "Nevera casa", short: "Casa", emoji: "🏠" },
  pablo: { label: "Nevera Pablo", short: "Pablo", emoji: "👤" },
};
const NEVERA_KEY = "compra-nevera";
let currentNevera = NEVERAS[localStorage.getItem(NEVERA_KEY)] ? localStorage.getItem(NEVERA_KEY) : "casa";

elements.weekLabel.textContent = formatWeekLabel(nextWeekStart);

elements.form.addEventListener("submit", handleAddItem);
elements.taperForm.addEventListener("submit", handleAddTaper);
for (const [nevera, button] of Object.entries(elements.neveraButtons)) {
  button.addEventListener("click", () => switchNevera(nevera));
}
elements.clearButton.addEventListener("click", handleCheckoutOpen);
elements.checkoutCancel.addEventListener("click", closeCheckoutModal);
elements.checkoutConfirm.addEventListener("click", handleCheckoutConfirm);
elements.tabCompra.addEventListener("click", () => switchTab("compra"));
elements.tabNevera.addEventListener("click", () => switchTab("nevera"));
elements.tabMenu.addEventListener("click", () => switchTab("menu"));

renderQuickPicks();
init();

function switchTab(tab) {
  const tabs = {
    compra: [elements.tabCompra, elements.viewCompra],
    menu: [elements.tabMenu, elements.viewMenu],
    nevera: [elements.tabNevera, elements.viewNevera],
  };

  for (const [name, [button, view]] of Object.entries(tabs)) {
    const isActive = name === tab;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", String(isActive));
    view.classList.toggle("hidden", !isActive);
  }

  elements.clearButton.classList.toggle("hidden", tab !== "compra");
  window.scrollTo({ top: 0 });
}

async function init() {
  await loadCategorias();
  await loadItems();
  await refreshInventory();
}

async function loadCategorias() {
  const { data, error } = await supabase
    .from(CATEGORIAS_TABLE)
    .select("id, nombre, dias_caducidad_default");

  if (error) {
    console.error(error);
    return;
  }

  categoriasMap = new Map(
    (data ?? []).map((c) => [c.nombre, { id: c.id, dias: c.dias_caducidad_default }])
  );
}

async function loadItems() {
  const { data, error } = await supabase
    .from(SHOPPING_TABLE)
    .select("id, name")
    .eq("week_start", nextWeekStart)
    .order("created_at", { ascending: true });

  if (error) {
    renderError(error);
    return;
  }

  latestGroupedItems = groupItems(data ?? []);
  renderList(latestGroupedItems);
  renderQuickPicks();
  setStatus("");
}

async function handleAddItem(event) {
  event.preventDefault();
  await addItem(elements.input.value.trim());
  elements.input.value = "";
}

async function addItem(name) {
  if (!name) {
    return;
  }

  setControlsDisabled(true);

  const { error } = await supabase.from(SHOPPING_TABLE).insert({
    name,
    week_start: nextWeekStart,
  });

  if (error) {
    setControlsDisabled(false);
    renderError(error);
    return;
  }

  setControlsDisabled(false);
  await loadItems();
}

async function handleDeleteItem(id) {
  const ids = Array.isArray(id) ? id : [id];

  const { error } = await supabase.from(SHOPPING_TABLE).delete().in("id", ids);

  if (error) {
    renderError(error);
    return;
  }

  await loadItems();
}

async function handleDecreaseItem(id) {
  const { error } = await supabase.from(SHOPPING_TABLE).delete().eq("id", id);

  if (error) {
    renderError(error);
    return;
  }

  await loadItems();
}

function renderList(groupedItems) {
  elements.list.innerHTML = "";

  if (groupedItems.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent = "La lista está vacía. Añade lo primero nada más entrar.";
    elements.list.append(emptyState);
    return;
  }

  for (const item of groupedItems) {
    const listItem = document.createElement("li");
    listItem.className = "shopping-item";

    const label = document.createElement("div");
    label.className = "shopping-item-label";
    label.textContent = `${getItemEmoji(item.name)} ${item.name}`;

    const actions = document.createElement("div");
    actions.className = "shopping-item-actions";

    const decreaseButton = document.createElement("button");
    decreaseButton.className = "item-stepper";
    decreaseButton.type = "button";
    decreaseButton.setAttribute("aria-label", `Quitar una unidad de ${item.name}`);
    decreaseButton.textContent = "−";
    decreaseButton.addEventListener("click", () =>
      handleDecreaseItem(item.ids[item.ids.length - 1])
    );

    const increaseButton = document.createElement("button");
    increaseButton.className = "item-stepper item-stepper-add";
    increaseButton.type = "button";
    increaseButton.setAttribute("aria-label", `Añadir una unidad de ${item.name}`);
    increaseButton.textContent = "+";
    increaseButton.addEventListener("click", () => addItem(item.name));

    const quantityBadge = document.createElement("span");
    quantityBadge.className = "item-quantity";
    quantityBadge.textContent = item.quantity;
    quantityBadge.setAttribute("aria-label", `Cantidad: ${item.quantity}`);

    actions.append(decreaseButton, quantityBadge, increaseButton);

    const deleteButton = document.createElement("button");
    deleteButton.className = "item-delete";
    deleteButton.type = "button";
    deleteButton.textContent = "Eliminar";
    deleteButton.addEventListener("click", () => handleDeleteItem(item.ids));

    actions.append(deleteButton);
    listItem.append(label, actions);
    elements.list.append(listItem);
  }
}

function renderQuickPicks() {
  elements.quickPicks.innerHTML = "";
  elements.quickPicks.classList.toggle("is-products", selectedCategory !== null);

  if (selectedCategory === null) {
    renderCategoryGrid();
  } else {
    renderCategoryProducts(selectedCategory);
  }
}

function getDisplayGroup(item) {
  return DISPLAY_GROUP[item.categoria] ?? item.categoria;
}

function getQuantityInList(name) {
  const key = normalizeItemName(name);
  return latestGroupedItems.find((item) => normalizeItemName(item.name) === key)?.quantity ?? 0;
}

function renderCategoryGrid() {
  const categorias = [...new Set(COMMON_ITEMS.map(getDisplayGroup))];

  for (const categoria of categorias) {
    const meta = CATEGORY_META[categoria] ?? { label: categoria, emoji: "🛒", color: "#F3EDE4" };
    const productos = COMMON_ITEMS.filter((item) => getDisplayGroup(item) === categoria);
    const enLista = productos.reduce((total, item) => total + getQuantityInList(item.name), 0);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "category-tile";
    button.style.background = meta.color;

    const emoji = document.createElement("span");
    emoji.className = "category-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = meta.emoji;

    const name = document.createElement("span");
    name.className = "category-name";
    name.textContent = meta.label;

    const count = document.createElement("span");
    count.className = "category-count";
    count.textContent = `${productos.length} producto${productos.length === 1 ? "" : "s"}`;

    button.append(emoji, name, count);

    if (enLista > 0) {
      const badge = document.createElement("span");
      badge.className = "tile-badge";
      badge.textContent = enLista;
      badge.setAttribute("aria-label", `${enLista} en la lista`);
      button.append(badge);
    }

    button.addEventListener("click", () => {
      selectedCategory = categoria;
      renderQuickPicks();
      elements.quickPicks.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    elements.quickPicks.append(button);
  }
}

function renderCategoryProducts(categoria) {
  const meta = CATEGORY_META[categoria] ?? { label: categoria, emoji: "🛒", color: "#F3EDE4" };

  const header = document.createElement("div");
  header.className = "category-header";

  const back = document.createElement("button");
  back.type = "button";
  back.className = "category-back";
  back.setAttribute("aria-label", "Volver a las categorías");
  back.textContent = "←";
  back.addEventListener("click", () => {
    selectedCategory = null;
    renderQuickPicks();
  });

  const title = document.createElement("h3");
  title.className = "category-title";
  title.textContent = `${meta.emoji} ${meta.label}`;

  header.append(back, title);
  elements.quickPicks.append(header);

  for (const item of COMMON_ITEMS.filter((product) => getDisplayGroup(product) === categoria)) {
    const quantity = getQuantityInList(item.name);

    const button = document.createElement("button");
    button.className = "product-tile";
    button.type = "button";
    button.style.background = meta.color;
    button.setAttribute("aria-label", `Añadir ${item.name}`);

    const emoji = document.createElement("span");
    emoji.className = "product-emoji";
    emoji.setAttribute("aria-hidden", "true");
    emoji.textContent = item.emoji;

    const name = document.createElement("span");
    name.className = "product-name";
    name.textContent = item.name;

    const badge = document.createElement("span");
    badge.className = quantity > 0 ? "tile-badge" : "tile-badge is-empty";
    badge.textContent = quantity > 0 ? quantity : "+";

    button.append(emoji, name, badge);
    button.addEventListener("click", () => addItem(item.name));
    elements.quickPicks.append(button);
  }
}

function setControlsDisabled(disabled) {
  elements.input.disabled = disabled;
  elements.form.querySelector("button").disabled = disabled;
  for (const button of elements.quickPicks.querySelectorAll("button")) {
    button.disabled = disabled;
  }
}

function setStatus(message) {
  elements.status.textContent = message;
}

function renderError(error) {
  console.error(error);
  setStatus("No se pudo conectar con Supabase. Revisa la tabla y las políticas del proyecto.");
}

function getNextWeekStart() {
  const today = new Date();
  const day = today.getDay();
  const mondayOffset = day === 0 ? 1 : 8 - day;

  const nextMonday = new Date(today);
  nextMonday.setDate(today.getDate() + mondayOffset);
  nextMonday.setHours(0, 0, 0, 0);

  const year = nextMonday.getFullYear();
  const month = String(nextMonday.getMonth() + 1).padStart(2, "0");
  const date = String(nextMonday.getDate()).padStart(2, "0");

  return `${year}-${month}-${date}`;
}

function formatWeekLabel(weekStart) {
  const [year, month, day] = weekStart.split("-").map(Number);
  const start = new Date(year, month - 1, day, 12);
  const end = new Date(year, month - 1, day + 6, 12);

  const formatter = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
  });

  return `Semana del ${formatter.format(start)} al ${formatter.format(end)}`;
}

function groupItems(items) {
  const grouped = new Map();

  for (const item of items) {
    const key = normalizeItemName(item.name);

    if (!grouped.has(key)) {
      grouped.set(key, {
        name: item.name,
        ids: [item.id],
        quantity: 1,
      });
      continue;
    }

    const existing = grouped.get(key);
    existing.ids.push(item.id);
    existing.quantity += 1;
  }

  return Array.from(grouped.values());
}

function normalizeItemName(name) {
  return name.trim().toLowerCase();
}

function getItemEmoji(name) {
  if (name.startsWith(TAPER_PREFIX)) {
    return "🍱";
  }
  const key = normalizeItemName(name);
  const found = COMMON_ITEMS.find((item) => normalizeItemName(item.name) === key);
  return found?.emoji ?? "🛒";
}

function getItemCategoria(name) {
  const key = normalizeItemName(name);
  const found = COMMON_ITEMS.find((item) => normalizeItemName(item.name) === key);
  return found?.categoria ?? "Otros";
}

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/* ------------------------- Checkout (Compra hecha) ------------------------- */

function handleCheckoutOpen() {
  if (latestGroupedItems.length === 0) {
    window.alert("La lista está vacía, no hay nada que confirmar todavía.");
    return;
  }

  renderCheckoutModal(latestGroupedItems);
  elements.checkoutModal.classList.remove("hidden");
}

function closeCheckoutModal() {
  elements.checkoutModal.classList.add("hidden");
  elements.checkoutList.innerHTML = "";
}

function renderCheckoutModal(groupedItems) {
  elements.checkoutList.innerHTML = "";

  const bulk = document.createElement("li");
  bulk.className = "checkout-bulk";
  const bulkLabel = document.createElement("span");
  bulkLabel.textContent = "¿A qué nevera va?";
  bulk.append(bulkLabel);
  for (const [nevera, info] of Object.entries(NEVERAS)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "checkout-bulk-button";
    button.textContent = `Todo a ${info.short}`;
    button.addEventListener("click", () => {
      for (const row of elements.checkoutList.querySelectorAll(".checkout-row")) {
        setRowNevera(row, nevera);
      }
    });
    bulk.append(button);
  }
  elements.checkoutList.append(bulk);

  const categoriaNombres =
    categoriasMap.size > 0 ? Array.from(categoriasMap.keys()) : ["Otros"];

  for (const item of groupedItems) {
    const row = document.createElement("li");
    row.className = "checkout-row";
    row.dataset.name = item.name;

    const name = document.createElement("div");
    name.className = "checkout-row-name";
    name.textContent = `${getItemEmoji(item.name)} ${item.name}`;

    const fields = document.createElement("div");
    fields.className = "checkout-row-fields";

    const categoriaSelect = document.createElement("select");
    categoriaSelect.className = "checkout-categoria";
    const categoriaSugerida = getItemCategoria(item.name);

    for (const nombreCategoria of categoriaNombres) {
      const option = document.createElement("option");
      option.value = nombreCategoria;
      option.textContent = nombreCategoria;
      if (nombreCategoria === categoriaSugerida) {
        option.selected = true;
      }
      categoriaSelect.append(option);
    }

    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.className = "checkout-fecha";

    function updateSuggestedDate() {
      const dias = categoriasMap.get(categoriaSelect.value)?.dias;

      if (dias === null || dias === undefined) {
        dateInput.value = "";
        dateInput.disabled = true;
        return;
      }

      dateInput.disabled = false;
      dateInput.value = toDateInputValue(addDays(new Date(), dias));
    }

    categoriaSelect.addEventListener("change", updateSuggestedDate);
    updateSuggestedDate();

    const neveraToggle = document.createElement("div");
    neveraToggle.className = "checkout-nevera";
    neveraToggle.setAttribute("role", "group");
    neveraToggle.setAttribute("aria-label", `Nevera para ${item.name}`);
    for (const [nevera, info] of Object.entries(NEVERAS)) {
      const option = document.createElement("button");
      option.type = "button";
      option.dataset.nevera = nevera;
      option.textContent = `${info.emoji} ${info.short}`;
      option.addEventListener("click", () => setRowNevera(row, nevera));
      neveraToggle.append(option);
    }

    fields.append(categoriaSelect, dateInput);
    row.append(name, fields, neveraToggle);
    setRowNevera(row, "casa");
    elements.checkoutList.append(row);
  }
}

function setRowNevera(row, nevera) {
  row.dataset.nevera = nevera;
  for (const option of row.querySelectorAll(".checkout-nevera button")) {
    const isActive = option.dataset.nevera === nevera;
    option.classList.toggle("is-active", isActive);
    option.setAttribute("aria-pressed", String(isActive));
  }
}

async function handleCheckoutConfirm() {
  elements.checkoutConfirm.disabled = true;

  const rows = elements.checkoutList.querySelectorAll(".checkout-row");
  const hoy = toDateInputValue(new Date());

  const historialRows = [];
  const inventarioRows = [];

  for (const row of rows) {
    const nombre = row.dataset.name;
    const categoriaNombre = row.querySelector(".checkout-categoria").value;
    const dateInput = row.querySelector(".checkout-fecha");
    const fechaCaducidad = dateInput.disabled ? null : dateInput.value;
    const categoriaId = categoriasMap.get(categoriaNombre)?.id ?? null;

    historialRows.push({ nombre, fecha_compra: hoy });
    inventarioRows.push({
      nombre,
      categoria_id: categoriaId,
      fecha_caducidad: fechaCaducidad,
      consumido: false,
      nevera: row.dataset.nevera ?? "casa",
    });
  }

  const { error: historialError } = await supabase
    .from(HISTORIAL_TABLE)
    .insert(historialRows);

  if (historialError) {
    elements.checkoutConfirm.disabled = false;
    renderError(historialError);
    return;
  }

  const { error: inventarioError } = await supabase
    .from(INVENTARIO_TABLE)
    .insert(inventarioRows);

  if (inventarioError) {
    elements.checkoutConfirm.disabled = false;
    renderError(inventarioError);
    return;
  }

  const { error: deleteError } = await supabase
    .from(SHOPPING_TABLE)
    .delete()
    .eq("week_start", nextWeekStart);

  elements.checkoutConfirm.disabled = false;

  if (deleteError) {
    renderError(deleteError);
    return;
  }

  closeCheckoutModal();
  await loadItems();
  await refreshInventory();
}

/* ------------------------------ Inventario ------------------------------ */

async function refreshInventory() {
  const { data, error } = await supabase
    .from(INVENTARIO_TABLE)
    .select("id, nombre, fecha_caducidad, consumido, nevera")
    .eq("consumido", false)
    .order("fecha_caducidad", { ascending: true });

  if (error) {
    console.error(error);
    return;
  }

  const items = (data ?? []).map((item) => ({
    ...item,
    diasRestantes: item.fecha_caducidad ? diasHastaCaducidad(item.fecha_caducidad) : null,
  }));

  latestInventory = items;
  renderNevera();
  resetTaperDate();
  renderExpiryBanner(
    items.filter((item) => item.diasRestantes !== null && item.diasRestantes <= DIAS_AVISO_CADUCIDAD)
  );
}

function switchNevera(nevera) {
  currentNevera = nevera;
  localStorage.setItem(NEVERA_KEY, nevera);
  renderNevera();
}

function renderNevera() {
  for (const [nevera, button] of Object.entries(elements.neveraButtons)) {
    const isActive = nevera === currentNevera;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
    const total = latestInventory.filter((item) => (item.nevera ?? "casa") === nevera).length;
    elements.neveraCounts[nevera].textContent = total > 0 ? total : "";
  }

  const items = latestInventory.filter((item) => (item.nevera ?? "casa") === currentNevera);
  elements.inventoryTitle.textContent = `${NEVERAS[currentNevera].label}`;

  renderInventoryList(
    elements.taperList,
    items.filter((item) => item.nombre.startsWith(TAPER_PREFIX)),
    "No hay tápers en esta nevera."
  );
  renderInventoryList(
    elements.inventoryList,
    items.filter((item) => !item.nombre.startsWith(TAPER_PREFIX)),
    "No hay nada guardado en esta nevera."
  );
}

function diasHastaCaducidad(fechaCaducidad) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const caducidad = new Date(fechaCaducidad);
  caducidad.setHours(0, 0, 0, 0);
  return Math.ceil((caducidad - hoy) / (1000 * 60 * 60 * 24));
}

function renderInventoryList(listElement, items, emptyText) {
  listElement.innerHTML = "";

  if (items.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent = emptyText;
    listElement.append(emptyState);
    return;
  }

  for (const item of items) {
    const row = document.createElement("li");
    row.className = "inventory-item";
    if (item.diasRestantes !== null && item.diasRestantes <= DIAS_AVISO_CADUCIDAD) {
      row.classList.add("is-urgent");
    }

    const info = document.createElement("div");
    info.className = "inventory-item-info";

    const name = document.createElement("span");
    name.className = "inventory-item-name";
    const isTaper = item.nombre.startsWith(TAPER_PREFIX);
    const nombreVisible = isTaper ? item.nombre.slice(TAPER_PREFIX.length) : item.nombre;
    name.textContent = `${getItemEmoji(item.nombre)} ${nombreVisible}`;

    const meta = document.createElement("span");
    meta.className = "inventory-item-meta";
    meta.textContent = formatDiasRestantes(item.diasRestantes);

    info.append(name, meta);

    const consumeButton = document.createElement("button");
    consumeButton.className = "inventory-consume";
    consumeButton.type = "button";
    consumeButton.textContent = isTaper ? "Comido" : "Consumido";
    consumeButton.addEventListener("click", () => handleMarkConsumed(item.id));

    row.append(info, consumeButton);
    listElement.append(row);
  }
}

/* -------------------------------- Tápers -------------------------------- */

function getTaperDias() {
  return categoriasMap.get("Tapers")?.dias ?? 4;
}

function resetTaperDate() {
  if (!elements.taperDate.value) {
    elements.taperDate.value = toDateInputValue(addDays(new Date(), getTaperDias()));
  }
}

async function handleAddTaper(event) {
  event.preventDefault();
  const contenido = elements.taperInput.value.trim();
  if (!contenido) {
    return;
  }

  const button = elements.taperForm.querySelector("button");
  button.disabled = true;

  const { error } = await supabase.from(INVENTARIO_TABLE).insert({
    nombre: `${TAPER_PREFIX}${contenido}`,
    categoria_id: categoriasMap.get("Tapers")?.id ?? null,
    fecha_caducidad: elements.taperDate.value || null,
    consumido: false,
    nevera: currentNevera,
  });

  button.disabled = false;

  if (error) {
    console.error(error);
    return;
  }

  elements.taperInput.value = "";
  elements.taperDate.value = "";
  await refreshInventory();
}

function formatDiasRestantes(dias) {
  if (dias === null) {
    return "Sin caducidad";
  }
  if (dias < 0) {
    return `Caducó hace ${Math.abs(dias)} día${Math.abs(dias) === 1 ? "" : "s"}`;
  }
  if (dias === 0) {
    return "Caduca hoy";
  }
  if (dias === 1) {
    return "Caduca mañana";
  }
  return `Caduca en ${dias} días`;
}

function renderExpiryBanner(urgentItems) {
  if (urgentItems.length === 0) {
    elements.expiryBanner.classList.add("hidden");
    elements.expiryBanner.innerHTML = "";
    return;
  }

  const nombres = urgentItems
    .map((item) => {
      const nombre = item.nombre.replace(TAPER_PREFIX, "Taper de ");
      return item.nevera === "pablo" ? `${nombre} (Pablo)` : nombre;
    })
    .join(", ");
  elements.expiryBanner.innerHTML = `<strong>Caducan pronto</strong>${nombres}`;
  elements.expiryBanner.classList.remove("hidden");
}

async function handleMarkConsumed(id) {
  const { error } = await supabase
    .from(INVENTARIO_TABLE)
    .update({ consumido: true })
    .eq("id", id);

  if (error) {
    console.error(error);
    return;
  }

  await refreshInventory();
}