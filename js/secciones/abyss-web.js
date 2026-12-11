/* ==========================================================
   PESTAÑA: ABYSS WEB  (menú Herramientas)
   - Diseño: js/plantilla-catalogo.js
   - Programas: js/catalogo-programas.js
   ========================================================== */

registrarCatalogo("abyss-web", {
  titulo: "Abyss Web",
  etiqueta: "Abyss Web",
  logoTitulo: "img/abyss/logo.webp",
  coloresLogo: ["#ff5a5a", "#b4e02a", "#6f6bff"], // rojo, verde y morado del logo

  intro: `
    Abyss Web lleva los ${PROGRAMAS.length} programas de Abyss a tu navegador: sin instalar nada
    y desde cualquier computadora.
    Edita fotos con ${emojiPrograma("pholfing")} y revélalas con ${emojiPrograma("sealroom")};
    ilustra con ${emojiPrograma("octoking")} y maqueta con ${emojiPrograma("tortuing")};
    monta videos con ${emojiPrograma("crabting")} y anímalos con
    ${emojiPrograma("cloweffect")} o ${emojiPrograma("jellyon")};
    mezcla audio con ${emojiPrograma("whalsing")}
    y dibuja planos con ${emojiPrograma("mantling")}, todo desde una pestaña.`,

  // Rectángulo de acceso (pon la dirección de la versión web en "enlace")
  descarga: {
    etiqueta: "Acceso",
    titulo: "Usa Abyss Web",
    texto: "Ábrela en Chrome, Edge, Firefox o Safari. También puedes instalarla como app para tenerla a un clic, con su propia ventana.",
    encabezado: "Elige cómo usar",
    opciones: [
      { icono: "navegador", texto: "Navegador", enlace: "web.html" }, // abre Abyss Web
      { icono: "instalar", texto: "Instalar app", enlace: "#abyss-suite" }, // lleva a la pestaña Abyss Suite
    ],
    nota: "Versión 26.12.1 · En desarrollo",
  },

  // Resumen de Abyss Web en tres bloques
  elementos: [
    {
      nombre: "Sin instalar", acento: "#B31AFF",
      categoria: "Navegador", tipo: "Abre y crea", estado: "Sin descargas",
      descripcion: "Entra desde el navegador y empieza a trabajar al instante, sin instaladores ni requisitos de espacio.",
    },
    {
      nombre: "En cualquier equipo", acento: "#FF1A44",
      categoria: "Acceso", tipo: "Solo un navegador", estado: "Escuela o casa",
      descripcion: "Úsala en la computadora de la escuela, en la de casa o en cualquier otra: solo necesitas abrir el navegador.",
    },
    {
      nombre: "Siempre al día", acento: "#1A5BFF",
      categoria: "Abyss", tipo: "Actualizaciones", estado: "En desarrollo",
      descripcion: "Cada mejora llega directo a la web: siempre usas la versión más reciente de los programas.",
    },
  ],
});
