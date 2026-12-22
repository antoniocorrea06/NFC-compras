# Lista de la compra (NFC-compras)

App web muy simple para gestionar la lista de la compra de la semana, pensada para abrirse rápidamente acercando una etiqueta NFC al móvil.

## Qué hace

- Al abrir la app puedes escribir y añadir productos directamente.
- Cada producto se puede eliminar de forma individual.
- El botón `Compra hecha` vacía toda la lista para empezar la semana siguiente.
- Los datos se guardan en [Supabase](https://supabase.com/), así que la lista se mantiene sincronizada entre dispositivos.

## Tecnologías

- HTML / CSS / JavaScript vanilla (sin frameworks)
- [Supabase](https://supabase.com/) como backend (base de datos)

## Estructura del repositorio

```
NFC-compras/
├── index.html            # Interfaz de la app
├── styles.css             # Estilos
├── app.js                  # Lógica de la app (añadir/eliminar productos, conexión a Supabase)
├── pin.js                  # Pantalla de bloqueo con PIN familiar
├── supabase-client.js      # Conexión a Supabase compartida
├── menu.js                 # Menú semanal (lunes a viernes)
├── install.js              # Botón de instalar + registro del service worker
├── sw.js                   # Service worker (PWA)
├── manifest.json           # Manifiesto de la app instalable
├── pwa.css                 # Estilos del PIN y la instalación
├── icons/                  # Iconos de la app
├── supabase-setup.sql    # Script SQL para crear la tabla/estructura en Supabase
└── README.md
```

## Configuración en Supabase

1. Crea un proyecto en [Supabase](https://supabase.com/).
2. Abre el **SQL Editor** de tu proyecto.
3. Ejecuta el contenido de [`supabase-setup.sql`](supabase-setup.sql) para crear la tabla necesaria.
4. Actualiza en `app.js` la URL y la clave (API key) de tu proyecto de Supabase.

## Cómo usarla

**Opción rápida:** abre [`index.html`](index.html) directamente en el navegador.

**Con etiqueta NFC (uso previsto):**
1. Aloja los archivos en un hosting estático (GitHub Pages, Vercel, Netlify...) para tener una URL pública.
2. Graba esa URL en una etiqueta NFC con cualquier app de escritura NFC.
3. Coloca la etiqueta en un sitio accesible (ej. la nevera) y acércale el móvil para abrir la lista al instante.

## Instalar en el móvil (PWA)

- **Android (Chrome):** botón `📲 Instalar app` → Instalar.
- **iPhone (Safari):** el botón `📲 Instalar app` muestra los pasos: Compartir → Añadir a pantalla de inicio.

Si cambias archivos de la app, sube `CACHE_VERSION` en `sw.js` (p. ej. `compra-v2`) para que los móviles cojan la versión nueva.

## PIN familiar

- Un único PIN de 4 cifras para toda la familia, guardado como hash en la tabla `ajustes` de Supabase (`clave = 'pin_hash'`).
- Si no existe, el primero que abre la app lo crea. Desde la app no se puede cambiar ni borrar.
- **Cambiar u olvidar el PIN:** borra la fila `pin_hash` de `ajustes` en el panel de Supabase; el siguiente que abra la app creará uno nuevo.
- Se pide al abrir la app y al volver a ella tras 5 min en segundo plano. 5 fallos → bloqueo de 30 s.
- Ajustes en `pin.js`: `PIN_LENGTH`, `RELOCK_MINUTES`, `MAX_ATTEMPTS`, `LOCKOUT_SECONDS`.

> El PIN protege el acceso desde la app, pero la clave pública de Supabase está en `app.js` y las políticas RLS están abiertas: no es seguridad real frente a alguien con conocimientos técnicos.

## Neveras

- Dos neveras: **casa** y **Pablo** (columna `inventario.nevera`).
- Al pulsar *Compra hecha* se elige a qué nevera va cada producto (o *Todo a Casa* / *Todo a Pablo*).
- Los tápers se guardan en la nevera que esté seleccionada.

## Menú semanal

- Pestaña **Menú**: un recuadro por día de lunes a viernes con lo que se come (tabla `menu_semanal`).
- Se escribe a mano o con **💡 Ideas** (platos agrupados por tipo y los tápers que haya en las neveras).
- **✨ Rellenar los días vacíos** propone platos sin repetir; flechas para ver otras semanas.

## Autor

Antonio Abad Correa Rodríguez — [@antoniocorrea06](https://github.com/antoniocorrea06)
