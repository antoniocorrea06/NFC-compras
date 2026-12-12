// Pantalla de bloqueo con PIN de 4 cifras.
// - La primera vez en cada dispositivo pide crear el PIN (y confirmarlo).
// - Después lo pide cada vez que se abre la app y al volver a ella
//   tras más de RELOCK_MINUTES en segundo plano.
// - El PIN se guarda cifrado (hash SHA-256) en este dispositivo, nunca en claro.

const PIN_LENGTH = 4;
const RELOCK_MINUTES = 5;
const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

const PIN_KEY = "compra-pin-hash";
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

function showLock() {
  mode = localStorage.getItem(PIN_KEY) ? "unlock" : "create";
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
    create: ["Crea tu PIN", `Elige ${PIN_LENGTH} cifras para proteger la app en este dispositivo.`],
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
    localStorage.setItem(PIN_KEY, await hashPin(pin));
    hideLock();
    return;
  }

  // mode === "unlock"
  if ((await hashPin(pin)) === localStorage.getItem(PIN_KEY)) {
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
