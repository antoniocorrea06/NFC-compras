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

## Autor

Antonio (Paco) Correa Rodríguez — [@antoniocorrea06](https://github.com/antoniocorrea06)

## Licencia

Sin licencia especificada por el momento.
