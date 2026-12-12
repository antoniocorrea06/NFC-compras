// Pantalla de bloqueo con PIN familiar de 4 cifras.
// - El PIN es el mismo para toda la familia y se guarda (como hash SHA-256,
//   nunca en claro) en la tabla `ajustes` de Supabase.
// - Si aún no existe, el primero que abre la app lo crea (y lo confirma).
// - Desde la app no se puede cambiar ni borrar: solo desde el panel de Supabase.
// - Se pide al abrir la app y al volver a ella tras más de RELOCK_MINUTES
//   en segundo plano. Se guarda una copia en el móvil para poder entrar sin red.
import { supabase } from "./supabase-client.js";

const PIN_LENGTH = 4;
const RELOCK_MINUTES = 5;
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

const PIN_KEY = "compra-pin-familiar";
const AJUSTES_TABLE = "ajustes";
const PIN_SETTING = "pin_hash";
const HIDDEN_AT_KEY = "compra-hidden-at";

const lockScreen = document.querySelector("#lock-screen");
const lockTitle = document.querySelector("#lock-title");
const lockSubtitle = document.querySelector("#lock-subtitle");
const lockDots = document.querySelector("#lock-dots");
const lockError = document.querySelector("#lock-error");
const keypad = document.querySelector("#lock-keypad");

let mode = "unlock"; // "create" | "confirm" | "unlock"
let entered = "";
let firstPin = "";
let attempts = 0;
let lockedUntil = 0;
let resolveUnlock = null;
let familyHash = null; // hash del PIN familiar (de Supabase o de la copia local)

buildDots();
keypad.addEventListener("click", onKeypadClick);
document.addEventListener("keydown", onKeyDown);
document.addEventListener("visibilitychange", onVisibilityChange);

export function waitForUnlock() {
  return new Promise((resolve) => {
    resolveUnlock = resolve;
    showLock();
  });
}

async function loadFamilyHash() {
  const { data, error } = await supabase
    .from(AJUSTES_TABLE)
    .select("valor")
    .eq("clave", PIN_SETTING)
    .maybeSingle();

  if (error) {
    console.error(error);
    return { hash: localStorage.getItem(PIN_KEY), offline: true };
  }

  const hash = data?.valor ?? null;
  if (hash) {
    localStorage.setItem(PIN_KEY, hash);
  } else {
    localStorage.removeItem(PIN_KEY);
  }
  return { hash, offline: false };
}

async function showLock() {
  lockScreen.classList.remove("hidden");
  document.body.classList.add("is-locked");
  lockTitle.textContent = "Cargando…";
  lockSubtitle.textContent = "";
  keypad.classList.add("is-disabled");

  const { hash, offline } = await loadFamilyHash();
  keypad.classList.remove("is-disabled");

  if (!hash && offline) {
    lockTitle.textContent = "Sin conexión";
    lockSubtitle.textContent = "Conéctate a internet para abrir la app por primera vez.";
    keypad.classList.add("is-disabled");
    return;
  }

  familyHash = hash;
  mode = familyHash ? "unlock" : "create";
  entered = "";
  firstPin = "";
  updateTexts();
  renderDots();
  setError("");
  lockScreen.classList.remove("hidden");
  document.body.classList.add("is-locked");
}

function hideLock() {
  lockScreen.classList.add("hidden");
  document.body.classList.remove("is-locked");
  if (resolveUnlock) {
    resolveUnlock();
    resolveUnlock = null;
  }
}

function updateTexts() {
  const texts = {
    create: ["Crea el PIN familiar", `Elige ${PIN_LENGTH} cifras. Será el mismo para todos los móviles de la familia.`],
    confirm: ["Repite el PIN", "Vuelve a escribirlo para confirmarlo."],
    unlock: ["Introduce tu PIN", "Para abrir la lista de la compra."],
  };
  [lockTitle.textContent, lockSubtitle.textContent] = texts[mode];
}

function buildDots() {
  lockDots.innerHTML = "";
  for (let i = 0; i < PIN_LENGTH; i++) {
    lockDots.append(document.createElement("span"));
  }
}

function renderDots() {
  [...lockDots.children].forEach((dot, i) => dot.classList.toggle("is-filled", i < entered.length));
}

function setError(message) {
  lockError.textContent = message;
  if (message) {
    lockDots.classList.remove("shake");
    void lockDots.offsetWidth; // reinicia la animación
    lockDots.classList.add("shake");
  }
}

function onKeypadClick(event) {
  const key = event.target.closest("button")?.dataset.key;
  if (key) handleKey(key);
}

function onKeyDown(event) {
  if (lockScreen.classList.contains("hidden")) return;
  if (/^\d$/.test(event.key)) handleKey(event.key);
  else if (event.key === "Backspace") handleKey("back");
}

function handleKey(key) {
  if (Date.now() < lockedUntil) return;

  if (key === "back") {
    entered = entered.slice(0, -1);
    renderDots();
    return;
  }

  if (entered.length >= PIN_LENGTH) return;
  entered += key;
  setError("");
  renderDots();

  if (entered.length === PIN_LENGTH) {
    setTimeout(submit, 120);
  }
}

async function submit() {
  const pin = entered;
  entered = "";

  if (mode === "create") {
    firstPin = pin;
    mode = "confirm";
    updateTexts();
    renderDots();
    return;
  }

  if (mode === "confirm") {
    if (pin !== firstPin) {
      mode = "create";
      firstPin = "";
      updateTexts();
      renderDots();
      setError("No coinciden. Empieza otra vez.");
      return;
    }
    const newHash = await hashPin(pin);
    const { error } = await supabase
      .from(AJUSTES_TABLE)
      .insert({ clave: PIN_SETTING, valor: newHash });

    if (error) {
      // Otro móvil lo creó a la vez: se pide el que ya existe.
      console.error(error);
      await showLock();
      setError("Ya hay un PIN familiar. Introdúcelo.");
      return;
    }

    familyHash = newHash;
    localStorage.setItem(PIN_KEY, newHash);
    hideLock();
    return;
  }

  // mode === "unlock"
  if ((await hashPin(pin)) === familyHash) {
    attempts = 0;
    hideLock();
    return;
  }

  attempts += 1;
  renderDots();

  if (attempts >= MAX_ATTEMPTS) {
    attempts = 0;
    startLockout();
  } else {
    setError(`PIN incorrecto. Te quedan ${MAX_ATTEMPTS - attempts} intentos.`);
  }
}

function startLockout() {
  lockedUntil = Date.now() + LOCKOUT_SECONDS * 1000;
  keypad.classList.add("is-disabled");

  const tick = () => {
    const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
    if (remaining <= 0) {
      keypad.classList.remove("is-disabled");
      setError("");
      return;
    }
    lockError.textContent = `Demasiados intentos. Espera ${remaining} s.`;
    setTimeout(tick, 500);
  };
  setError(" ");
  tick();
}

function onVisibilityChange() {
  if (document.visibilityState === "hidden") {
    sessionStorage.setItem(HIDDEN_AT_KEY, String(Date.now()));
    return;
  }

  const hiddenAt = Number(sessionStorage.getItem(HIDDEN_AT_KEY) || 0);
  const isUnlocked = lockScreen.classList.contains("hidden");
  if (isUnlocked && hiddenAt && Date.now() - hiddenAt > RELOCK_MINUTES * 60 * 1000) {
    showLock();
  }
}

async function hashPin(pin) {
  const text = `compra:${pin}`;
  if (window.crypto?.subtle) {
    const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Respaldo si se abre como archivo local (sin https)
  let h = 0;
  for (const c of text) h = (Math.imul(31, h) + c.charCodeAt(0)) | 0;
  return `fallback-${h}`;
}
