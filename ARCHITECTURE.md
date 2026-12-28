# Reglas de Arquitectura — `interpolat.com`

Este documento define las reglas innegociables de diseño, arquitectura, calidad y flujo de trabajo para todas las sesiones futuras sobre este repositorio.

---

## 1. Visión del Producto

`interpolat.com` es un **hub rápido, sobrio y profesional de calculadoras y herramientas para estudiantes de ingeniería**, diseñado para:

- Responder de forma inmediata con precisión matemática y cero fricción visual.
- Posicionar orgánicamente en buscadores (SEO técnico limpio, rápido y multilingüe).
- Soportar monetización futura mediante anuncios laterales discretos sin degradar la experiencia ni el rendimiento.

---

## 2. Stack Objetivo (a partir del Bloque 1)

- **Framework base:** **Astro** en modo **100% estático (SSG)**.
- **Estilos:** **CSS modular** (variables CSS / tokens propios y hojas enfocadas por responsabilidad).
- **Lógica e interactividad:** **JavaScript / TypeScript Vanilla** para los motores de cálculo (`src/math/`) y la interactividad en cliente (`src/scripts/`).
- **Restricción estricta de dependencias:** **Prohibido** instalar React, Vue, Svelte, Tailwind CSS u otros frameworks/librerías pesadas salvo aprobación explícita del propietario del proyecto.

---

## 3. Arquitectura Modular y Límites de Tamaño

El código fuente debe respetar una separación estricta por responsabilidades:

- `src/math/` — Motores matemáticos y validaciones puras sin dependencias del DOM (`linear.js`: interpolación/extrapolación, normalización de coma decimal, precisión `2/4/6`, sustitución, `detectTargetField`, CSV RFC 4180).
- `src/scripts/` — Controladores modulares de interactividad en navegador:
  - `theme.js` — Tema claro/oscuro (`data-theme="dark"`), persistencia, sincronización ARIA y evento `interpolat:themechange`.
  - `linear-icons.js` — Fábricas SVG seguras con `createElementNS` (cero `innerHTML`).
  - `linear-chart.js` — Gráficas Chart.js (tramo conocido sólido + extrapolación punteada + repintado en vivo con `update('none')`).
  - `linear-controls.js` — Editor inline de ejes, exportación CSV RFC 4180 y copiado al portapapeles.
  - `linear-storage.js` — Persistencia de sesión validada en `sessionStorage` (`interpolat_linear_session_v1`) que sobrevive a `F5` y al cambio de idioma `EN ↔ ES`.
  - `linear-ui.js` — Tarjeta de resultado, indicador objetivo, sustitución matemática HTML/CSS sin KaTeX JS en cliente y filas del historial.
  - `linear-app.js` — Orquestación principal de estado y eventos.
- `src/components/` — Componentes Astro reutilizables (`LinearCalculator.astro`, `LinearEducation.astro`, `LegalPage.astro`).
- `src/layouts/` — Plantillas base (`BaseLayout.astro`: script anti-FOUC `is:inline`, cabecera compacta `interpolat.`, carriles laterales limpios y metadatos SEO/hreflang).
- `src/i18n/` — Diccionarios EN/ES con paridad de claves (`en.js`, `es.js`) y rutas (`routes.js`).
- `src/styles/` — Hojas CSS modulares con temas claro/oscuro: `tokens.css`, `base.css`, `legal.css`, `linear-calculator.css`, `linear-result.css`, `linear-history.css`, `linear-education.css`.
- `src/pages/` — Rutas estáticas reales por idioma y herramienta.

**Tope estricto por archivo:** `<= 350` líneas por archivo JS, TS, CSS o Astro en `src/`. Si un módulo se aproxima o supera este límite, debe dividirse proactivamente en unidades más pequeñas y cohesivas.

---

## 4. Diseño, "Dieta de Texto" y Carriles de Anuncios

- **Estética de ingeniería:** Interfaz limpia, sobria, directa y de alto contraste, priorizando legibilidad numérica y velocidad percibida.
- **Dieta de Texto (*above the fold*):** Arriba del pliegue debe mostrarse **únicamente la herramienta limpia**, sin muros de texto, banners invasivos ni instrucciones obvias.
- **Bloque educativo compacto:** Debajo de la herramienta se incluye un bloque conciso que aporte valor técnico y SEO (fórmula principal, un ejemplo aplicado concreto y una sección FAQ breve), sin distraer del cálculo.
- **Layout responsivo de 3 columnas sin CLS:**
  - **Escritorio:** 3 columnas — carril lateral izquierdo discreto | herramienta centrada | carril lateral derecho discreto.
  - **Móvil y tablet:** colapso limpio a **1 sola columna** sin desbordamientos horizontales ni saltos de layout (CLS = 0).
- **Carriles de anuncios limpios:** Los carriles laterales en escritorio deben reservarse como **espacio en blanco limpio**. **Nunca** renderizar recuadros grises, bordes punteados ni textos placeholder tipo `"Espacio AdSense"` mientras no existan anuncios activos.

---

## 5. UX, Seguridad y Dependencias

- **UX sin diálogos nativos:** Queda estrictamente **prohibido** usar `window.alert()`, `window.prompt()` y `window.confirm()`. Toda validación, error matemático o edición de nombres/parámetros debe resolverse mediante **retroalimentación inline** y **edición directa en la interfaz**.
- **Seguridad DOM (cero XSS):** Queda estrictamente **prohibido** inyectar entradas del usuario mediante `innerHTML`. Usar siempre `textContent` o creación segura de nodos DOM (`document.createElement`). Al exportar CSV, escapar correctamente comillas/comas (RFC 4180) y liberar los recursos temporales (`URL.revokeObjectURL`).
- **Versiones exactas de dependencias:** Fijar **versiones exactas** (sin rangos flotantes ni URLs `@latest` en CDNs) para todas las dependencias de `package.json` y cualquier recurso externo. Evitar scripts bloqueantes en `<head>` y validar la disponibilidad de librerías antes de invocarlas.

---

## 6. SEO, Rendimiento e Idiomas

- **URLs estáticas reales por herramienta e idioma (EN / ES):** No depender de parámetros query (`?lang=en`) para indexar traducciones; cada idioma y herramienta debe compilar a su propia ruta estática con barra final consistente (`trailingSlash: 'always'`).
- **Convención oficial de idiomas y rutas:**
  - **Inglés (`en`) en la raíz (`/`) como `x-default`:** `/`, `/privacy/`, `/terms/`, `/contact/` (y futuras herramientas en `/<tool-slug>/`).
  - **Español (`es`) bajo el prefijo `/es/`:** `/es/`, `/es/privacidad/`, `/es/terminos/`, `/es/contacto/` (y futuras herramientas en `/es/<slug-herramienta>/`).
- **Metadatos completos y únicos por página:** `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph y etiquetas `hreflang` (`en`, `es`, `x-default` apuntando a la ruta equivalente en inglés) siempre sobre el dominio real `https://interpolat.com`.
- **Artefactos SEO en build:** `robots.txt` y `sitemap-index.xml` / `sitemap-0.xml` generados automáticamente durante el build estático.
- **Activos ligeros:** Favicons e imágenes optimizados en tamaño y dimensiones (evitar PNG gigantes de cientos de KB; preferir SVG/WebP o PNG/ICO ligeros).

---

## 7. Flujo de Trabajo y Reglas de Git

1. **Inspección real primero:** Leer siempre los archivos actuales del repositorio antes de diseñar o proponer cambios.
2. **Plan antes de editar:** Presentar un `implementation_plan.md` claro y esperar aprobación explícita antes de crear, modificar o eliminar archivos del proyecto.
3. **Protección estricta de `main`:** **Jamás** trabajar ni hacer commits directos sobre `main`. Todo cambio debe desarrollarse en una rama dedicada siguiendo las convenciones `chore/...`, `refactor/...`, `feat/...` o `fix/...`.
4. **Validación de build antes de fusionar:** Una vez inicializado Astro (Bloque 1 en adelante), ejecutar y verificar `npm.cmd run build` (en Windows) sin errores antes de proponer o realizar cualquier fusión hacia `main`.
5. **Paridad y cero regresiones:** Contrastar cada entrega de migración contra el checklist de `docs/AUDIT.md`.

---

## 8. Despliegue Objetivo

- **Estado actual (Paso 0):** GitHub Pages sirviendo los archivos estáticos desde la raíz de `main` (`CNAME` → `interpolat.com`). No alterar ni mover los archivos existentes mientras dure la fase de preparación.
- **Destino planificado (cierre del Bloque 1):** **Cloudflare Pages**, con despliegues *preview* automáticos por rama/PR y compilación automática en producción desde `main`.
