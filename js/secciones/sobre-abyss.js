/* ==========================================================
   PESTAÑA: SOBRE ABYSS  (menú Información)
   - Diseño: js/plantilla-catalogo.js
   ========================================================== */

registrarCatalogo("sobre-abyss", {
  titulo: "Sobre Abyss",
  etiqueta: "Sobre Abyss",
  sinLogos: true, // sin logo al lado del título
  tituloCentrado: true, // título y descripción al centro
  coloresLogo: ["#ff5a5a", "#b4e02a", "#6f6bff"], // degradado del rectángulo de contacto

  intro: `
    Abyss es un proyecto para crear herramientas creativas completas y fáciles de usar,
    pensadas para estudiantes, escuelas y creadores. Reúne ${PROGRAMAS.length} programas
    —cada uno con su propio animal del océano— para editar fotos, ilustrar, maquetar,
    hacer video y animación, producir audio y dibujar planos. Puedes usarlos instalados con
    Abyss Suite o directo en el navegador con Abyss Web.`,

  // Rectángulo de contacto
  descarga: {
    etiqueta: "Contacto",
    titulo: "Hablemos",
    texto: "¿Tienes una idea, encontraste un error o quieres usar Abyss en tu escuela? Escríbenos y te respondemos.",
    encabezado: "Escríbenos",
    opciones: [
      { icono: "correo", texto: "Correo", enlace: `mailto:${CONTENIDO.contacto.email}` },
    ],
    nota: CONTENIDO.contacto.email,
  },

  // Qué es Abyss en tres bloques
  elementos: [
    {
      nombre: "Qué es", acento: "#713a9c",
      categoria: "Abyss", tipo: `${PROGRAMAS.length} programas`, estado: "Escritorio y web",
      descripcion: "Una suite de programas creativos con un mismo estilo, para pasar de una idea a un proyecto terminado.",
    },
    {
      nombre: "Para quién", acento: "#84cc16",
      categoria: "Personas", tipo: "Estudiantes", estado: "Escuelas y creadores",
      descripcion: "Para quien está aprendiendo o enseñando diseño, video, audio o planos y necesita herramientas completas.",
    },
    {
      nombre: "Hacia dónde va", acento: "#ef4444",
      categoria: "Proyecto", tipo: "En desarrollo", estado: "Versión 0.1",
      descripcion: "Abyss crece poco a poco: cada programa se irá liberando en Abyss Suite y Abyss Web conforme esté listo.",
    },
  ],
});
