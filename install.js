// Botón "Instalar app" + registro del service worker.
// - Android / Chrome / Edge: abre el diálogo nativo de instalación.
// - iPhone / iPad (Safari): muestra los pasos para "Añadir a pantalla de inicio".

const installButton = document.querySelector("#install-button");
const installModal = document.querySelector("#install-modal");
const installSteps = document.querySelector("#install-steps");
const installClose = document.querySelector("#install-close");

let deferredPrompt = null;

const isStandalone =
  window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIOS =
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

if ("serviceWorker" in navigator) {
  // Si ya había una versión controlando la app y llega una nueva, se recarga
  // sola una vez para usarla (sin tener que cerrar la app instalada).
  const hadController = Boolean(navigator.serviceWorker.controller);
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloaded) {
      reloaded = true;
      window.location.reload();
    }
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .then((registration) => {
        // Buscar actualizaciones también al volver a la app desde segundo plano.
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") registration.update();
        });
      })
      .catch((error) => console.error(error));
  });
}

// Si ya está instalada y abierta como app, no mostramos el botón.
if (!isStandalone) {
  installButton.classList.remove("hidden");
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredPrompt = event;
  installButton.classList.remove("hidden");
});

window.addEventListener("appinstalled", () => {
  deferredPrompt = null;
  installButton.classList.add("hidden");
});

installButton.addEventListener("click", async () => {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    return;
  }
  showInstructions();
});

installClose.addEventListener("click", () => installModal.classList.add("hidden"));
installModal.addEventListener("click", (event) => {
  if (event.target === installModal) installModal.classList.add("hidden");
});

function showInstructions() {
  const steps = isIOS
    ? [
        "Abre esta página en <strong>Safari</strong>.",
        "Pulsa el botón <strong>Compartir</strong> (el cuadrado con la flecha hacia arriba).",
        "Elige <strong>Añadir a pantalla de inicio</strong>.",
        "Pulsa <strong>Añadir</strong>. Ya tendrás el icono como una app más.",
      ]
    : [
        "Abre esta página en <strong>Chrome</strong>.",
        "Pulsa el menú <strong>⋮</strong> (arriba a la derecha).",
        "Elige <strong>Instalar aplicación</strong> o <strong>Añadir a pantalla de inicio</strong>.",
        "Confirma. Ya tendrás el icono como una app más.",
      ];

  installSteps.innerHTML = steps.map((step) => `<li>${step}</li>`).join("");
  installModal.classList.remove("hidden");
}
