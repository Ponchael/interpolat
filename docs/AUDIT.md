# Auditoría Base — `interpolat.com` (`V1.2`)

> **Commit auditado:** `0a7ab73` (`Act. V1.2`) sobre `main`  
> **Propósito:** Inventario exacto y checklist de paridad para garantizar cero regresiones durante la migración a Astro en el Bloque 1.

---

## 1. Inventario de Archivos

| Archivo | Tipo | Líneas | Peso (bytes) | Notas |
| :--- | :--- | ---: | ---: | :--- |
| `index.html` | HTML | 172 | 9,537 | App principal (calculadora, gráficas, historial y bloque educativo) |
| `script.js` | JS | 351 | 16,448 | Lógica completa, diccionario i18n, Chart.js, KaTeX, historial y CSV |
| `style.css` | CSS | 92 | 6,300 | Hoja de estilos única compartida por las 4 páginas HTML |
| `privacidad.html` | HTML | 70 | 4,932 | Política de privacidad bilingüe con toggle vía `?lang=` |
| `terminos.html` | HTML | 70 | 4,641 | Términos y condiciones bilingües con toggle vía `?lang=` |
| `contacto.html` | HTML | 62 | 3,527 | Contacto directo (`contacto.interpolat@gmail.com`) vía `?lang=` |
| `CNAME` | Texto | 1 | 14 | Dominio personalizado para GitHub Pages: `interpolat.com` |
| `favicon.png` | PNG | — | 656,480 | **2000×2000 px (~641 KB)**; sin enlazar (HTML solicita `favicon.ico`) |

- **Total de líneas de código fuente (HTML/JS/CSS):** 817 líneas (818 incluyendo `CNAME`).

---

## 2. Librerías Externas y CDNs

Cargados únicamente en `index.html` (las páginas legales no cargan librerías externas ni analítica):

- **Google Analytics 4 (`gtag.js`):** `https://www.googletagmanager.com/gtag/js?id=G-EH3F5YXLY6` (`async`).
- **Chart.js:** `https://cdn.jsdelivr.net/npm/chart.js` (sin versión fijada; script bloqueante en `<head>`).
- **KaTeX `0.16.8`:**
  - `https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css`
  - `https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js` (`defer`)
  - `https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js` (`defer`)
- **Fuentes e íconos externos:** Ninguno. Usa tipografía de sistema (`'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`) y emojis Unicode (`🌐`, `✏️`, `⬇️`, `🗑️`).

---

## 3. Analítica (GA4), Meta y SEO Actual

- **ID de GA4:** `G-EH3F5YXLY6` (presente en `index.html` líneas 5–12; ausente en `privacidad.html`, `terminos.html` y `contacto.html`).
- **Etiquetas presentes en `index.html`:**
  - `meta[charset="UTF-8"]`, `meta[name="viewport"]`
  - `<title>` y `meta[name="description"]` estáticos en español
  - Open Graph parcial: `og:title`, `og:description`, `og:type="website"`
  - `link[rel="alternate"][hreflang]` para `es`, `en` y `x-default` (apuntando erróneamente a `https://tudominio.com/`)
- **Ausentes en `V1.2`:**
  - Etiquetas de verificación (Search Console, AdSense, etc.)
  - `<link rel="canonical">`, `og:url`, `og:image`, Twitter Cards
  - `meta[name="description"]` y `hreflang` en páginas legales
  - `robots.txt` y `sitemap.xml`

---

## 4. Checklist de Paridad Funcional (`script.js` y Páginas Legales)

Al migrar al Bloque 1, la calculadora de interpolación lineal debe preservar como mínimo estas capacidades:

- [ ] **Motor de interpolación lineal (`calcularInterpolacion`):**
  - 6 entradas numéricas (`x1`, `y1`, `x2`, `y2`, `x3`, `y3`) organizadas en 3 pares ordenados.
  - Exige exactamente 5 valores completos y 1 incógnita vacía.
  - Identifica automáticamente los 2 puntos completos (`A`, `B`) y el punto incompleto (`C`).
  - Valida división por cero cuando `x_B - x_A === 0` (al despejar `y`) o `y_B - y_A === 0` (al despejar `x`).
  - Despeja indistintamente `y_C = y_A + (dy / dx) * (x_C - x_A)` o `x_C = x_A + (dx / dy) * (y_C - y_A)`.
  - Resalta visualmente la casilla calculada (`.calculado`).
- [ ] **Edición de nombres de variables (`editarVariable`):**
  - Permite renombrar las etiquetas de los ejes `X` e `Y` (por defecto `"X"` y `"Y"`).
  - Propaga los nombres personalizados a la tabla, al bloque educativo y a los ejes de la gráfica.
- [ ] **Gráfica interactiva principal (Chart.js `scatter`):**
  - Estado inicial con cuadrícula vacía (`0` a `10`) y títulos de ejes dinámicos.
  - Al calcular, ordena los 3 puntos por `x`, traza la recta base (`#2c3e50`) y destaca el punto calculado (`#e74c3c`, rombo `rectRot`).
- [ ] **Historial de sesión y gráfica de revisión:**
  - Agrega cada cálculo al inicio de la tabla (`prepend`), destacando la celda calculada y guardando `varX / varY`.
  - Al hacer clic en una fila, grafica ese cálculo histórico (`#7f8c8d` punteado + punto `#f39c12`).
  - Permite eliminar filas individuales y restaura el estado vacío si no quedan registros.
- [ ] **Exportación a CSV (`exportarCSV`):**
  - Muestra el botón al existir al menos 1 registro y descarga `Interpolat_Data.csv` con cabeceras `X₁, Y₁, X₂, Y₂, X₃, Y₃, Variables`.
- [ ] **Internacionalización (`es` / `en`) y contenido educativo:**
  - Soporte completo en español e inglés con selector de idioma.
  - Fórmula LaTeX renderizada con KaTeX (ecuación de la recta) y ejemplo aplicado de tabla de vapor saturado (`100 kPa` / `150 kPa` → `125 kPa` = `105.48 °C`).
- [ ] **Páginas legales y contacto:**
  - Contenido en español e inglés para Privacidad, Términos y Condiciones, y Contacto (`contacto.interpolat@gmail.com`) con enlace de retorno a la calculadora.

---

## 5. Diseño Base Actual (`style.css`)

- **Tipografía:** `'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`.
- **Paleta de colores:**
  - Fondo de página: `#f4f7f6`
  - Superficie de tarjetas: `#ffffff` (`border-radius: 10px`, sombra `0 4px 8px rgba(0,0,0,0.05)`)
  - Primario (títulos, botones, encabezados de tabla): `#2c3e50` (hover `#1a252f`)
  - Acento interactivo y celda calculada: `#3498db` (fondo `#e8f4f8`, texto `#2980b9`)
  - Acción exportar CSV: `#27ae60` (hover `#219653`)
  - Destacado de cálculo / borrar: `#e74c3c`
  - Gráfica histórica: `#7f8c8d` (línea punteada) y `#f39c12` (punto)
  - Fondos auxiliares y bordes: `#fafafa`, `#f8f9fa`, `#e8eaea`, `#bdc3c7`, `#ccc`, `#ddd`, `#eee`
  - Textos: `#333`, `#444`, `#555`, `#666`, `#7f8c8d`, `#999`
- **Estructura de columnas y carriles laterales:**
  - `.contenedor-global`: CSS Grid de 3 columnas `1fr minmax(auto, 900px) 1fr`, `gap: 20px`, `max-width: 1400px`.
  - `.espacio-anuncio` (izquierdo y derecho): cajas `sticky` (`top: 20px`, `height: 600px`) con borde punteado y texto placeholder `"Espacio AdSense"`.
  - `.layout-principal`: Grid interno de 2 columnas iguales (`repeat(2, 1fr)`, `gap: 20px`) para calculadora/gráfica e historial/gráfica histórica.
- **Breakpoints:**
  - `<= 1100px`: `.contenedor-global` colapsa a `1fr` y `.espacio-anuncio` se oculta (`display: none`).
  - `<= 800px`: `.layout-principal` colapsa a `1fr` y `.cabecera-app` pasa a disposición vertical.

---

## 6. Bugs y Deuda Técnica Detectados en `V1.2`

| Prioridad | Hallazgo | Detalle |
| :---: | :--- | :--- |
| **Alta** | Favicon 404 y peso excesivo | Los 4 HTML enlazan `favicon.ico` (no existe); el repo solo tiene `favicon.png` de **2000×2000 px (~641 KB)**. |
| **Alta** | `hreflang` con dominio placeholder | `index.html` (líneas 23–25) apunta a `https://tudominio.com/` en lugar de `https://interpolat.com/`. |
| **Alta** | Riesgo XSS en historial | `varX` y `varY` ingresados vía `prompt()` se insertan sin escapar dentro de `fila.innerHTML`. |
| **Alta** | Grid roto en legales en móvil | `privacidad.html`, `terminos.html` y `contacto.html` fijan `style="grid-column: 2;"`, rompiendo el layout de 1 columna en `<= 1100px`. |
| **Media** | Alerta inesperada tras calcular | Con las 6 casillas llenas (`vacios.length === 0`), cambiar de idioma o renombrar `X`/`Y` ejecuta `calcularInterpolacion(false)` y dispara `alert()`. |
| **Media** | Inconsistencia de redondeo | El input muestra `toFixed(4)`, pero el historial y el CSV guardan el flotante crudo sin redondear. |
| **Media** | CSV sin escapado ni limpieza | `exportarCSV()` no escapa comas/comillas (RFC 4180) ni llama `URL.revokeObjectURL(url)`. |
| **Media** | UX en pantallas táctiles y estado de borrado | `.btn-borrar` solo aparece con `:hover`; borrar la fila graficada no limpia la gráfica histórica si quedan otras filas. |
| **Media** | Carga frágil de KaTeX y Chart.js | `Chart.js` sin versión fijada ni `defer`; `katex.render` usa `setTimeout(..., 100)` y `renderMathInElement` carece de guarda si falla el CDN. |
| **Media** | Placeholders visibles de anuncios | Los carriles `.espacio-anuncio` muestran cajas grises con `"Espacio AdSense"` en producción sin anuncios reales. |
| **Baja** | Desfase i18n, claves muertas y monolito | `traducciones.es` sobrescribe textos más completos de `index.html`; existen 6 claves huérfanas (`eduLogicTitle`, `step1`–`step5`); `<title>`/`description` no cambian en inglés; `script.js` ya alcanza 351 líneas con handlers inline (`onclick`). |
