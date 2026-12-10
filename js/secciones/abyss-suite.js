/* ==========================================================
   PESTAÑA: ABYSS SUITE  (menú Herramientas)
   - Diseño: js/plantilla-catalogo.js
   - Programas: js/catalogo-programas.js
   ========================================================== */

registrarCatalogo("abyss-suite", {
  titulo: "Abyss Suite",
  etiqueta: "Abyss Suite",
  logoTitulo: "img/abyss/logo.webp",
  coloresLogo: ["#ff5a5a", "#b4e02a", "#6f6bff"], // rojo, verde y morado del logo

  intro: `
    Abyss Suite reúne los ${PROGRAMAS.length} programas de Abyss en un solo lugar,
    para que pases de una idea a un proyecto terminado sin cambiar de herramienta.
    Edita fotos con ${emojiPrograma("pholfing")} y revélalas con ${emojiPrograma("sealroom")};
    ilustra con ${emojiPrograma("octoking")} y maqueta revistas y libros con ${emojiPrograma("tortuing")};
    monta tus videos con ${emojiPrograma("crabting")} y dales movimiento con
    ${emojiPrograma("cloweffect")} o ${emojiPrograma("jellyon")};
    graba y mezcla audio con ${emojiPrograma("whalsing")}
    y dibuja planos con ${emojiPrograma("mantling")}.`,

  // Rectángulo de descarga
  // - enlace: ruta del instalador o de la versión web
  // - descargar: true si el enlace es un archivo para descargar
  descarga: {
    etiqueta: "Ejecutable",
    titulo: "Descarga Abyss Suite",
    texto: `Un solo programa para instalar, abrir y actualizar los ${PROGRAMAS.length} programas de Abyss. Instala solo los que necesites.`,
    encabezado: "Elige dónde usar",
    opciones: [
      { icono: "windows", texto: "Windows", enlace: "suite/AbyssSuite.exe", descargar: true },
      { icono: "web", texto: "Web", enlace: "#abyss-web" }, // lleva a la pestaña Abyss Web
    ],
    nota: "Versión 0.3.2 · Windows 10 y 11",
  },

  // Resumen de Abyss Suite en tres bloques
  elementos: [
    {
      nombre: "Todo en uno", acento: "#68FF30",
      categoria: "Suite", tipo: `${PROGRAMAS.length} programas`, estado: "Un solo lugar",
      descripcion: "Imagen, video, audio, animación y planos reunidos en una misma suite, con un estilo y una forma de trabajar en común.",
    },
    {
      nombre: "Flujo continuo", acento: "#FF307C",
      categoria: "Trabajo", tipo: "De idea a proyecto", estado: "Sin cambiar de herramienta",
      descripcion: "Pasa tus archivos de un programa a otro: retoca una foto, úsala en una ilustración y termínala en un video o una revista.",
    },
    {
      nombre: "Hecho para crear", acento: "#FF661A",
      categoria: "Abyss", tipo: "Para estudiantes", estado: "En desarrollo",
      descripcion: "Pensada para estudiantes, instituciones y creadores que quieren herramientas completas sin complicaciones.",
    },
  ],
});
