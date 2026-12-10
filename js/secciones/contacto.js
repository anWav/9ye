/* ==========================================================
   PESTAÑA: CONTACTO  (menú Información)
   - Diseño: js/plantilla-catalogo.js
   - El correo está en js/contenido.js (CONTENIDO.contacto.email)
   ========================================================== */

registrarCatalogo("contacto", {
  titulo: "Contacto",
  etiqueta: "Contacto",
  sinLogos: true,       // sin logo al lado del título
  tituloCentrado: true, // título y descripción al centro
  coloresLogo: ["#3b2fdc", "#713a9c", "#84cc16"], // degradado del rectángulo de correo

  intro: `
    ¿Tienes una pregunta o encontraste algo que no funciona? Escríbenos: leemos
    todos los mensajes y te respondemos lo antes posible. Cuéntanos qué programa usas y,
    si puedes, agrega capturas para ayudarnos a entenderte mejor.`,

  // Rectángulo de correo
  descarga: {
    etiqueta: "Correo",
    titulo: "Escríbenos",
    texto: "Envíanos un correo y te contestamos en cuanto podamos.",
    encabezado: "Enviar mensaje",
    opciones: [
      { icono: "correo", texto: "Correo", enlace: `mailto:${CONTENIDO.contacto.email}` },
    ],
    nota: CONTENIDO.contacto.email,
  },

  // Motivos para escribir
  elementos: [
    {
      nombre: "Ideas", acento: "#713a9c",
      categoria: "Sugerencias", tipo: "Ideas", estado: "Nuevas funciones",
      descripcion: "¿Te gustaría una herramienta, un efecto o un programa nuevo? Cuéntanos qué te ayudaría a crear mejor.",
    },
    {
      nombre: "Errores", acento: "#ef4444",
      categoria: "Soporte", tipo: "Errores", estado: "Con capturas",
      descripcion: "Si algo falla, dinos en qué programa, qué estabas haciendo y qué pasó. Una captura nos ayuda mucho.",
    },
    {
      nombre: "Escuelas", acento: "#84cc16",
      categoria: "Educación", tipo: "Escuelas", estado: "Grupos y clases",
      descripcion: "¿Quieres usar Abyss en tu escuela, clase o grupo? Escríbenos y vemos juntos cómo empezar.",
    },
  ],
});
