/* ==========================================================
   PESTAÑA: NOVEDADES  (menú Información)
   - Diseño: js/plantilla-catalogo.js
   - Una tarjeta por cambio. Las versiones van por fecha:
     año.mes.número (26.12.1 = 2026, diciembre, primera del mes).
     Para agregar una versión nueva, pon su tarjeta al principio.
   ========================================================== */

registrarCatalogo("novedades", {
  titulo: "Novedades",
  etiqueta: "Novedades",
  sinLogos: true,       // sin logo al lado del título
  tituloCentrado: true, // título y descripción al centro
  coloresLogo: ["#ff5a5a", "#b4e02a", "#6f6bff"], // degradado del rectángulo de descarga

  intro: `
    Lo nuevo en Abyss, versión por versión. Cada versión lleva la fecha en su número:
    la v26.12.1 es la primera de diciembre de 2026.`,

  // Rectángulo de la última versión: lleva a Abyss Suite o a Abyss Web
  descarga: {
    etiqueta: "Última versión",
    titulo: "Abyss v26.12.3",
    texto: "Instala Abyss Suite en Windows o usa los programas en tu navegador con Abyss Web.",
    encabezado: "Elige dónde usar",
    opciones: [
      { icono: "windows", texto: "Windows", enlace: "#abyss-suite" }, // lleva a la pestaña Abyss Suite
      { icono: "web", texto: "Web", enlace: "#abyss-web" },
    ],
    nota: "Diciembre de 2026",
  },

  elementos: [
    {
      nombre: "Abyss Suite", logo: "img/abyss/logo.webp", acento: "#6f6bff",
      categoria: "Escritorio", tipo: "v26.12.3", estado: "Mejora",
      descripcion: "Al abrir un programa, Abyss Suite se oculta y el programa se abre maximizado, aunque recuerde otro tamaño. Cuando lo cierras, la suite vuelve a aparecer.",
    },
    {
      nombre: "Abyss Suite", logo: "img/abyss/logo.webp", acento: "#6f6bff",
      categoria: "Escritorio", tipo: "v26.12.1", estado: "Nueva",
      descripcion: "Hecha de nuevo con la misma interfaz de Abyss Web. Instala, abre, actualiza y desinstala los programas, se actualiza sola y, si se corta el internet, la descarga sigue donde se quedó.",
    },
    {
      nombre: "Inicio de la suite", acento: "#68FF30",
      categoria: "Abyss Suite", tipo: "v26.12.1", estado: "Mejora",
      descripcion: "Los programas instalados van arriba, a color, y se abren con un toque; los demás van abajo en blanco y negro. Nuevo botón Recargar (F5).",
    },
    {
      nombre: "Los 9 en Windows", acento: "#31a8ff",
      categoria: "Programas", tipo: "v26.12.1", estado: `${PROGRAMAS.length} programas`,
      descripcion: `${PROGRAMAS.map((p) => emojiPrograma(p.id)).join(" ")} ya se instalan en Windows desde Abyss Suite, además de abrirse en el navegador.`,
    },
    {
      nombre: "Abyss Web", acento: "#02f2c3",
      categoria: "Navegador", tipo: "v26.12.1", estado: `${PROGRAMAS.length} programas`,
      descripcion: `Los ${PROGRAMAS.length} programas se abren en el navegador sin instalar nada, todos con las mismas fuentes.`,
    },
    {
      nombre: "La página", acento: "#FF307C",
      categoria: "Abyss", tipo: "v26.12.1", estado: "Mejora",
      descripcion: "Nuevas pestañas de Contacto y Novedades, capturas de cada programa y versiones por fecha.",
    },
  ],
});
