/* ==========================================================
   PESTAÑA: PROGRAMAS  (menú Herramientas)
   - Diseño: js/plantilla-catalogo.js
   - Datos de los programas: js/catalogo-programas.js
   ========================================================== */

registrarCatalogo("programas", {
  titulo: "Programas",
  intro: "Programas para descargar e instalar en tu computadora.",
  unidad: "programas",
  // Cada cuadro lleva a la página del programa (si ya existe, ver js/secciones/programas/)
  elementos: PROGRAMAS.map((p) => ({
    ...p,
    logo: imagenesPrograma(p.id).logo,
    enlace: `#${rutaPrograma(p.id)}`,
  })),
});
