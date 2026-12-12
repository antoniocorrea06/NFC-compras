import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://xirwddrlrmwlnrzcooik.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_BZDCjWw7lIQ-bJqUw7759Q_wUH7id3x";

const SHOPPING_TABLE = "shopping_list_items";
const CATEGORIAS_TABLE = "categorias";
const HISTORIAL_TABLE = "historial_compras";
const INVENTARIO_TABLE = "inventario";

const DIAS_AVISO_CADUCIDAD = 2;

// Cada producto habitual lleva ya asignada su categoría (debe coincidir
// exactamente con el "nombre" de la tabla `categorias` en Supabase).
const COMMON_ITEMS = [
  // Lácteos frescos
  { name: "Queso Philadelphia", emoji: "🧀", color: "#f8efe2", categoria: "Lácteos frescos" },
  { name: "Leche", emoji: "🥛", color: "#eef6fb", categoria: "Lácteos frescos" },
  { name: "Yogures", emoji: "🥣", color: "#f3edf8", categoria: "Lácteos frescos" },
  { name: "Mantequilla", emoji: "🧈", color: "#fdf3d9", categoria: "Lácteos frescos" },
  { name: "Queso rallado", emoji: "🧀", color: "#f8efe2", categoria: "Lácteos frescos" },
  { name: "Nata", emoji: "🥛", color: "#eef6fb", categoria: "Lácteos frescos" },

  // Huevos
  { name: "Huevos", emoji: "🥚", color: "#f9f3df", categoria: "Huevos" },

  // Carnes y pescado frescos
  { name: "Pechuga de pollo", emoji: "🍗", color: "#f8e8dd", categoria: "Carnes y pescado frescos" },
  { name: "Carne picada", emoji: "🥩", color: "#f7e2df", categoria: "Carnes y pescado frescos" },
  { name: "Filetes de ternera", emoji: "🥩", color: "#f7e2df", categoria: "Carnes y pescado frescos" },
  { name: "Lomo de cerdo", emoji: "🥩", color: "#f7e2df", categoria: "Carnes y pescado frescos" },
  { name: "Salmón", emoji: "🐟", color: "#e4f0f7", categoria: "Carnes y pescado frescos" },
  { name: "Merluza", emoji: "🐟", color: "#e4f0f7", categoria: "Carnes y pescado frescos" },
  { name: "Gambas", emoji: "🦐", color: "#e4f0f7", categoria: "Carnes y pescado frescos" },

  // Embutidos
  { name: "Chorizo", emoji: "🌭", color: "#f6dfd6", categoria: "Embutidos" },
  { name: "Jamón cocido", emoji: "🍖", color: "#f6dfd6", categoria: "Embutidos" },
  { name: "Jamón serrano", emoji: "🍖", color: "#f6dfd6", categoria: "Embutidos" },

  // Frutas y verduras
  { name: "Platano", emoji: "🍌", color: "#fbf2bf", categoria: "Frutas y verduras" },
  { name: "Manzana", emoji: "🍎", color: "#fde7e2", categoria: "Frutas y verduras" },
  { name: "Naranja", emoji: "🍊", color: "#fbe6d3", categoria: "Frutas y verduras" },
  { name: "Fresas", emoji: "🍓", color: "#fde2e6", categoria: "Frutas y verduras" },
  { name: "Uvas", emoji: "🍇", color: "#ede2f5", categoria: "Frutas y verduras" },
  { name: "Limón", emoji: "🍋", color: "#fbf5cf", categoria: "Frutas y verduras" },
  { name: "Sandía", emoji: "🍉", color: "#fde2e2", categoria: "Frutas y verduras" },
  { name: "Aguacate", emoji: "🥑", color: "#ebf5df", categoria: "Frutas y verduras" },
  { name: "Tomate", emoji: "🍅", color: "#fde7e2", categoria: "Frutas y verduras" },
  { name: "Lechuga", emoji: "🥬", color: "#e7f3de", categoria: "Frutas y verduras" },
  { name: "Cebolla", emoji: "🧅", color: "#f4e9e4", categoria: "Frutas y verduras" },
  { name: "Patata", emoji: "🥔", color: "#f2e8d8", categoria: "Frutas y verduras" },
  { name: "Zanahoria", emoji: "🥕", color: "#fbe6d0", categoria: "Frutas y verduras" },
  { name: "Pimiento", emoji: "🫑", color: "#e7f3de", categoria: "Frutas y verduras" },
  { name: "Pepino", emoji: "🥒", color: "#e7f3de", categoria: "Frutas y verduras" },
  { name: "Ajo", emoji: "🧄", color: "#f2f2ef", categoria: "Frutas y verduras" },
  { name: "Calabacín", emoji: "🥒", color: "#e7f3de", categoria: "Frutas y verduras" },
  { name: "Champiñones", emoji: "🍄", color: "#f2e8de", categoria: "Frutas y verduras" },

  // Congelados
  { name: "Verdura congelada", emoji: "🧊", color: "#e3f2f7", categoria: "Congelados" },
  { name: "Pescado congelado", emoji: "🧊", color: "#e3f2f7", categoria: "Congelados" },
  { name: "Helado", emoji: "🍨", color: "#e3f2f7", categoria: "Congelados" },

  // Conservas y no perecederos
  { name: "Pasta", emoji: "🍝", color: "#f9edcf", categoria: "Conservas y no perecederos" },
  { name: "Arroz", emoji: "🍚", color: "#f5f1e8", categoria: "Conservas y no perecederos" },
  { name: "Harina", emoji: "🌾", color: "#f5f1e8", categoria: "Conservas y no perecederos" },
  { name: "Legumbres", emoji: "🫘", color: "#f2e8de", categoria: "Conservas y no perecederos" },
  { name: "Aceite de oliva", emoji: "🫒", color: "#eef3d8", categoria: "Conservas y no perecederos" },
  { name: "Sal", emoji: "🧂", color: "#f2f2ef", categoria: "Conservas y no perecederos" },
  { name: "Azúcar", emoji: "🍬", color: "#f2f2ef", categoria: "Conservas y no perecederos" },
  { name: "Atun", emoji: "🐟", color: "#e4f0f7", categoria: "Conservas y no perecederos" },
  { name: "Tomate frito", emoji: "🥫", color: "#f2e8de", categoria: "Conservas y no perecederos" },
  { name: "Conservas de pescado", emoji: "🥫", color: "#f2e8de", categoria: "Conservas y no perecederos" },
  { name: "Maíz en lata", emoji: "🥫", color: "#f2e8de", categoria: "Conservas y no perecederos" },

  // Otros (panadería, bebidas...)
  { name: "Pan", emoji: "🍞", color: "#f9ead7", categoria: "Otros" },
  { name: "Pan de molde", emoji: "🍞", color: "#f9ead7", categoria: "Otros" },
  { name: "Bollería", emoji: "🥐", color: "#f9ead7", categoria: "Otros" },
  { name: "Agua", emoji: "💧", color: "#e3f5f8", categoria: "Otros" },
  { name: "Cafe", emoji: "☕", color: "#efe2d8", categoria: "Otros" },
  { name: "Zumo", emoji: "🧃", color: "#fbe6d3", categoria: "Otros" },
  { name: "Vino", emoji: "🍷", color: "#f3e2e6", categoria: "Otros" },
  { name: "Cerveza", emoji: "🍺", color: "#f9edcf", categoria: "Otros" },

  // Sin caducidad (higiene y limpieza)
  { name: "Papel higienico", emoji: "🧻", color: "#f2f2ef", categoria: "Sin caducidad" },
  { name: "Detergente", emoji: "🧴", color: "#e3f2f7", categoria: "Sin caducidad" },
  { name: "Servilletas", emoji: "🧻", color: "#f2f2ef", categoria: "Sin caducidad" },
  { name: "Desodorante", emoji: "🧴", color: "#e3f2f7", categoria: "Sin caducidad" },
  { name: "Champú", emoji: "🧴", color: "#e3f2f7", categoria: "Sin caducidad" },
  { name: "Gel de ducha", emoji: "🧴", color: "#e3f2f7", categoria: "Sin caducidad" },
  { name: "Pasta de dientes", emoji: "🧴", color: "#e3f2f7", categoria: "Sin caducidad" },

  // Tapers
  { name: "Tapers de comida", emoji: "🍱", color: "#e7f3de", categoria: "Tapers" },
];

// Aspecto de cada categoría en el selector (mismo nombre que en COMMON_ITEMS)
const CATEGORY_META = {
  "Lácteos frescos": { label: "Lácteos", emoji: "🥛", color: "#E3EFFB" },
  "Huevos": { label: "Huevos", emoji: "🥚", color: "#FBF1D3" },
  "Frutas y verduras": { label: "Fruta y verdura", emoji: "🥦", color: "#E3F3D8" },
  "Carnes y pescado frescos": { label: "Carne y pescado", emoji: "🥩", color: "#FBE2DD" },
  "Embutidos": { label: "Embutidos", emoji: "🌭", color: "#F9E0D3" },
  "Congelados": { label: "Congelados", emoji: "🧊", color: "#DDF1F6" },
  "Conservas y no perecederos": { label: "Despensa", emoji: "🥫", color: "#F8EBCF" },
  "Otros": { label: "Pan y bebidas", emoji: "🍞", color: "#F6E6D6" },
  "Sin caducidad": { label: "Limpieza e higiene", emoji: "🧴", color: "#E6E9F8" },
  "Tapers": { label: "Tapers", emoji: "🍱", color: "#E3F3D8" },
};

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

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
  checkoutModal: document.querySelector("#checkout-modal"),
  checkoutList: document.querySelector("#checkout-list"),
  checkoutConfirm: document.querySelector("#checkout-confirm"),
  checkoutCancel: document.querySelector("#checkout-cancel"),
  tabCompra: document.querySelector("#tab-compra"),
  tabNevera: document.querySelector("#tab-nevera"),
  viewCompra: document.querySelector("#view-compra"),
  viewNevera: document.querySelector("#view-nevera"),
};

const nextWeekStart = getNextWeekStart();

// Estado en memoria
let categoriasMap = new Map(); // nombre -> { id, dias }
let latestGroupedItems = [];
let selectedCategory = null; // categoría abierta en el selector

elements.weekLabel.textContent = formatWeekLabel(nextWeekStart);

elements.form.addEventListener("submit", handleAddItem);
elements.clearButton.addEventListener("click", handleCheckoutOpen);
elements.checkoutCancel.addEventListener("click", closeCheckoutModal);
elements.checkoutConfirm.addEventListener("click", handleCheckoutConfirm);
elements.tabCompra.addEventListener("click", () => switchTab("compra"));
elements.tabNevera.addEventListener("click", () => switchTab("nevera"));

renderQuickPicks();
init();

function switchTab(tab) {
  const isCompra = tab === "compra";

  elements.tabCompra.classList.toggle("is-active", isCompra);
  elements.tabNevera.classList.toggle("is-active", !isCompra);
  elements.tabCompra.setAttribute("aria-selected", String(isCompra));
  elements.tabNevera.setAttribute("aria-selected", String(!isCompra));

  elements.viewCompra.classList.toggle("hidden", !isCompra);
  elements.viewNevera.classList.toggle("hidden", isCompra);

  elements.clearButton.classList.toggle("hidden", !isCompra);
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

function getQuantityInList(name) {
  const key = normalizeItemName(name);
  return latestGroupedItems.find((item) => normalizeItemName(item.name) === key)?.quantity ?? 0;
}

function renderCategoryGrid() {
  const categorias = [...new Set(COMMON_ITEMS.map((item) => item.categoria))];

  for (const categoria of categorias) {
    const meta = CATEGORY_META[categoria] ?? { label: categoria, emoji: "🛒", color: "#F3EDE4" };
    const productos = COMMON_ITEMS.filter((item) => item.categoria === categoria);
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

  for (const item of COMMON_ITEMS.filter((product) => product.categoria === categoria)) {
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

    fields.append(categoriaSelect, dateInput);
    row.append(name, fields);
    elements.checkoutList.append(row);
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
    .select("id, nombre, fecha_caducidad, consumido")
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

  renderInventoryList(items);
  renderExpiryBanner(
    items.filter((item) => item.diasRestantes !== null && item.diasRestantes <= DIAS_AVISO_CADUCIDAD)
  );
}

function diasHastaCaducidad(fechaCaducidad) {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const caducidad = new Date(fechaCaducidad);
  caducidad.setHours(0, 0, 0, 0);
  return Math.ceil((caducidad - hoy) / (1000 * 60 * 60 * 24));
}

function renderInventoryList(items) {
  elements.inventoryList.innerHTML = "";

  if (items.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "empty-state";
    emptyState.textContent = "Todavía no tienes nada guardado en el inventario.";
    elements.inventoryList.append(emptyState);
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
    name.textContent = `${getItemEmoji(item.nombre)} ${item.nombre}`;

    const meta = document.createElement("span");
    meta.className = "inventory-item-meta";
    meta.textContent = formatDiasRestantes(item.diasRestantes);

    info.append(name, meta);

    const consumeButton = document.createElement("button");
    consumeButton.className = "inventory-consume";
    consumeButton.type = "button";
    consumeButton.textContent = "Consumido";
    consumeButton.addEventListener("click", () => handleMarkConsumed(item.id));

    row.append(info, consumeButton);
    elements.inventoryList.append(row);
  }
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

  const nombres = urgentItems.map((item) => item.nombre).join(", ");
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