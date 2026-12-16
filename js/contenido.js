/* ==========================================================
   CONTENIDO GENERAL DE LA PÁGINA
   ----------------------------------------------------------
   Datos que usa toda la página. El contenido de cada pestaña
   está en su propio archivo dentro de js/secciones/.
   ========================================================== */

const CONTENIDO = {
  palabraInicio: "Abyss",

  contacto: {
    email: "abyss.ocs@gmail.com",
  },

  /* Fondo animado Heatwave. Opciones disponibles:
     colors, source ("bottom" | "top" | "left" | "right" | "center"),
     tilt, spacing, spread, stretch, sharpness, heat, fill, haze,
     shimmer, speed, grain, fade, opacity, mouseStrength, clickWave */
  fondo: {
    colors: ["#713a9c", "#84cc16", "#3b2fdc", "#ef4444", "#000000"],
    source: "bottom",
    spacing: 1,
    spread: 1,
    heat: 1,
    speed: 1,
    mouseInteraction: true,
    clickWave: true,
  },
};


/* ==========================================================
   REGISTRO DE SECCIONES (PESTAÑAS)
   ----------------------------------------------------------
   Cada archivo de js/secciones/ se agrega aquí con
   registrarSeccion("id", { ... }), o con registrarCatalogo()
   para pestañas con el diseño de catálogo (js/plantilla-catalogo.js). El "id" es el mismo que
   usa el menú en index.html (href="#id" data-seccion="id").

   Campos de una sección:
   - titulo:    nombre grande del panel
   - intro:     texto debajo del título (admite HTML)
   - dibujar(): HTML del contenido de la pestaña
   - total + unidad: opcional, contador de arriba (ej. 9 programas)
   - etiqueta:  opcional, texto de arriba en vez del contador
   - alLadoDelTitulo(): opcional, HTML que va a la derecha del título
   - marco:     opcional, true = contenido en una franja centrada con
                una línea a cada lado (estilo ArtCraft)
   - cabecera: opcional, "centrada" = logo arriba, título debajo y
                descripción, todo centrado (páginas de programa)
   - tamanoTitulo: opcional, tamaño del título (ej. "clamp(48px, 7vw, 112px)")
   - tituloChico: true = el recuadro del título también es más bajo (va con tamanoTitulo)
   - tituloWarp: opcional, { opciones } = título con efecto de vidrio
                ondulado (ver opciones en js/warp-text.js)
   - alMostrar(panel): opcional, se ejecuta cuando la pestaña ya está
                en pantalla (para activar botones, efectos, etc.)
   - alOcultar(): opcional, se ejecuta al salir de la pestaña
                (para apagar efectos)
   ========================================================== */

const SECCIONES = {};

function registrarSeccion(id, seccion) {
  SECCIONES[id] = seccion;
}
