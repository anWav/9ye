/* ==========================================================
   ABYSS — PDF de cotizaciones y de códigos (panel)
   ----------------------------------------------------------
   AbyssPDF.cotizacion(c)        → descarga la cotización en PDF
   AbyssPDF.comprobante(c)       → el comprobante de venta (cotización aprobada)
   AbyssPDF.recibo(k)            → el comprobante de un alumno (código activado)
   AbyssPDF.codigos(c, codigos)  → descarga la lista de códigos en PDF
   AbyssPDF.constancia(d)        → constancia de una cuenta con su historial (antes de borrarla)
   AbyssPDF.credenciales(d)      → hoja con las cuentas y contraseñas nuevas, para recortar
   Usa jsPDF (js/vendor/jspdf.umd.min.js, licencia MIT) y las fuentes
   de la página; todo se carga solo la primera vez que se pide un PDF.
   ========================================================== */

window.AbyssPDF = (() => {
  "use strict";

  const SITIO = "abyss-cv5.pages.dev";
  const NEGRO = [11, 11, 12];
  const GRIS = [122, 122, 128];
  const LINEA = [222, 222, 226];
  const ACENTOS = ["#ff5a5a", "#b4e02a", "#6f6bff"];

  const dinero = (n) => `Q ${Number(n).toLocaleString("es-GT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fecha = (f) => new Date(f).toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
  const periodo = (m) => (m === 10 ? "Año escolar (10 meses)" : m === 1 ? "1 mes" : `${m} meses`);

  /* 1. Cargar jsPDF, fuentes y logo (una sola vez) */
  let listo = null;
  function cargar() {
    if (listo) return listo;
    listo = (async () => {
      if (!window.jspdf) {
        await new Promise((ok, mal) => {
          const s = document.createElement("script");
          s.src = "js/vendor/jspdf.umd.min.js";
          s.onload = ok;
          s.onerror = () => mal(new Error("No se pudo cargar el generador de PDF."));
          document.head.appendChild(s);
        });
      }
      const base64 = async (url) => {
        const b = new Uint8Array(await (await fetch(url)).arrayBuffer());
        let t = "";
        for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode(...b.subarray(i, i + 0x8000));
        return btoa(t);
      };
      const [amarante, inter, interFuerte, mono, logo] = await Promise.all([
        base64("css/fuentes/Amarante-Regular.ttf"),
        base64("css/fuentes/Inter-Regular.ttf"),
        base64("css/fuentes/Inter-SemiBold.ttf"),
        base64("css/fuentes/SpaceMono-Bold.ttf"),
        logoPng(),
      ]);
      return { amarante, inter, interFuerte, mono, logo };
    })();
    listo.catch(() => { listo = null; });
    return listo;
  }

  // El logo (webp) pasado a PNG con un canvas, que jsPDF sí entiende
  async function logoPng() {
    const img = new Image();
    img.src = "img/abyss/logo.webp";
    await img.decode();
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    c.getContext("2d").drawImage(img, 0, 0, 256, 256);
    return c.toDataURL("image/png");
  }

  async function nuevoPdf() {
    const r = await cargar();
    const pdf = new window.jspdf.jsPDF({ unit: "pt", format: "letter" });
    pdf.addFileToVFS("Amarante.ttf", r.amarante);
    pdf.addFont("Amarante.ttf", "Amarante", "normal");
    pdf.addFileToVFS("Inter.ttf", r.inter);
    pdf.addFont("Inter.ttf", "Inter", "normal");
    pdf.addFileToVFS("Inter-SemiBold.ttf", r.interFuerte);
    pdf.addFont("Inter-SemiBold.ttf", "Inter", "bold");
    pdf.addFileToVFS("SpaceMono.ttf", r.mono);
    pdf.addFont("SpaceMono.ttf", "Mono", "normal");
    pdf.setProperties({ creator: "Abyss", author: "Abyss" });
    return { pdf, logo: r.logo };
  }

  /* 2. Piezas */
  const ANCHO = 612, ALTO = 792, M = 48;

  // Etiqueta en Space Mono, mayúsculas y espaciada (como en la página)
  function etiqueta(pdf, texto, x, y, color = GRIS, opciones = {}) {
    pdf.setFont("Mono", "normal");
    pdf.setFontSize(7.5);
    pdf.setTextColor(...color);
    pdf.setCharSpace(1.1);
    pdf.text(texto.toUpperCase(), x, y, opciones);
    pdf.setCharSpace(0);
  }

  function cabecera(pdf, logo, titulo, numero) {
    pdf.setFillColor(...NEGRO);
    pdf.rect(0, 0, ANCHO, 112, "F");
    // Las tres rayas de color de Abyss
    ACENTOS.forEach((c, i) => {
      pdf.setFillColor(c);
      pdf.rect((ANCHO / 3) * i, 112, ANCHO / 3, 4, "F");
    });
    pdf.addImage(logo, "PNG", M, 30, 52, 52);
    pdf.setFont("Amarante", "normal");
    pdf.setFontSize(30);
    pdf.setTextColor(255, 255, 255);
    pdf.text("Abyss", M + 66, 66);
    etiqueta(pdf, "Programas creativos para instituciones", M + 67, 80, [170, 170, 176]);
    etiqueta(pdf, titulo, ANCHO - M, 50, [170, 170, 176], { align: "right" });
    pdf.setFont("Amarante", "normal");
    pdf.setFontSize(22);
    pdf.setTextColor(255, 255, 255);
    pdf.text(numero, ANCHO - M, 76, { align: "right" });
  }

  function pie(pdf) {
    const paginas = pdf.getNumberOfPages();
    for (let i = 1; i <= paginas; i++) {
      pdf.setPage(i);
      pdf.setDrawColor(...LINEA);
      pdf.line(M, ALTO - 46, ANCHO - M, ALTO - 46);
      etiqueta(pdf, `Abyss · ${SITIO}`, M, ALTO - 30);
      etiqueta(pdf, `${i} / ${paginas}`, ANCHO - M, ALTO - 30, GRIS, { align: "right" });
    }
  }

  // Un dato: etiqueta arriba, texto abajo
  function dato(pdf, titulo, texto, x, y, ancho) {
    etiqueta(pdf, titulo, x, y);
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...NEGRO);
    const lineas = pdf.splitTextToSize(texto || "—", ancho);
    pdf.text(lineas, x, y + 15);
    return y + 15 + lineas.length * 13;
  }

  /* 3. La cotización y el comprobante (el mismo documento, con otros datos) */
  const cotizacion = (c) => documento(c, false);
  const comprobante = (c) => documento(c, true);
  const numeroComprobante = (c) => c.numero.replace(/^COT/, "CMP");

  async function documento(c, esComprobante) {
    const { pdf, logo } = await nuevoPdf();
    const numero = esComprobante ? numeroComprobante(c) : c.numero;
    const cliente = esComprobante && c.instituto ? c.instituto : c.cliente;
    pdf.setProperties({ title: `${esComprobante ? "Comprobante" : "Cotización"} ${numero} — ${cliente}` });
    cabecera(pdf, logo, esComprobante ? "Comprobante de venta" : "Cotización de licencias", numero);
    if (esComprobante) etiqueta(pdf, "Aprobada", ANCHO - M, 96, [180, 224, 42], { align: "right" });

    // Para quién y fechas
    let y = 156;
    const mitad = (ANCHO - M * 2) / 2;
    etiqueta(pdf, "Para", M, y);
    pdf.setFont("Amarante", "normal");
    pdf.setFontSize(20);
    pdf.setTextColor(...NEGRO);
    const lineasCliente = pdf.splitTextToSize(cliente, mitad - 20);
    pdf.text(lineasCliente, M, y + 22);
    let yIzq = y + 22 + (lineasCliente.length - 1) * 22 + 16;
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...GRIS);
    if (c.dominio) { pdf.text(`@${c.dominio}`, M, yIzq); yIzq += 14; }
    if (c.contacto) { pdf.text(pdf.splitTextToSize(c.contacto, mitad - 20), M, yIzq); yIzq += 14; }

    const xDer = M + mitad + 20;
    let yDer;
    if (esComprobante) {
      yDer = dato(pdf, "Fecha", fecha(c.aprobada || Date.now()), xDer, y, mitad - 20) + 8;
      yDer = dato(pdf, "Cotización", `${c.numero} (${fecha(c.creada)})`, xDer, yDer, mitad - 20) + 8;
      yDer = dato(pdf, "Aprobó", c.aprobadaPor || "Abyss", xDer, yDer, mitad - 20);
    } else {
      const vence = new Date(new Date(c.creada).getTime() + c.validez * 86400000);
      yDer = dato(pdf, "Fecha", fecha(c.creada), xDer, y, mitad - 20) + 8;
      yDer = dato(pdf, "Válida hasta", fecha(vence), xDer, yDer, mitad - 20) + 8;
      yDer = dato(pdf, "Atendió", c.creadaPor || "Abyss", xDer, yDer, mitad - 20);
    }
    y = Math.max(yIzq, yDer) + 26;

    // Tabla del detalle
    const cols = [
      { t: "Licencia", x: M, w: 130 },
      { t: "Periodo", x: M + 130, w: 126 },
      { t: "Personas", x: M + 256, w: 72, der: true },
      { t: "Precio por mes", x: M + 328, w: 106, der: true },
      { t: "Total", x: M + 434, w: 82, der: true },
    ];
    pdf.setFillColor(...NEGRO);
    pdf.rect(M, y, ANCHO - M * 2, 26, "F");
    cols.forEach((k) => etiqueta(pdf, k.t, k.der ? k.x + k.w - 8 : k.x + 10, y + 16.5, [255, 255, 255], k.der ? { align: "right" } : {}));
    y += 26;
    const valores = [c.tipo, periodo(c.meses), String(c.personas), dinero(c.precio), dinero(c.total)];
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...NEGRO);
    const lineasTipo = pdf.splitTextToSize(c.tipo, cols[0].w - 18);
    const alto = Math.max(34, 14 + lineasTipo.length * 13);
    valores.forEach((v, i) => {
      const k = cols[i];
      if (i === 0) pdf.text(lineasTipo, k.x + 10, y + 21);
      else pdf.text(v, k.der ? k.x + k.w - 8 : k.x + 10, y + 21, k.der ? { align: "right" } : {});
    });
    y += alto;
    pdf.setDrawColor(...LINEA);
    pdf.line(M, y, ANCHO - M, y);

    // Resumen
    y += 22;
    const xr = ANCHO - M;
    const fila = (texto, valor) => {
      pdf.setFont("Inter", "normal");
      pdf.setFontSize(10.5);
      pdf.setTextColor(...GRIS);
      pdf.text(texto, xr - 150, y, { align: "right" });
      pdf.setTextColor(...NEGRO);
      pdf.text(valor, xr, y, { align: "right" });
      y += 18;
    };
    fila(`Por persona (${periodo(c.meses).toLowerCase()})`, dinero(c.porPersona));
    fila(`${c.personas} ${c.personas === 1 ? "persona" : "personas"} × ${dinero(c.porPersona)}`, dinero(c.total));
    y += 6;
    pdf.setFillColor(...NEGRO);
    pdf.rect(xr - 250, y, 250, 52, "F");
    etiqueta(pdf, esComprobante ? "Total aprobado" : "Total", xr - 236, y + 30, [170, 170, 176]);
    pdf.setFont("Amarante", "normal");
    pdf.setFontSize(24);
    pdf.setTextColor(255, 255, 255);
    pdf.text(dinero(c.total), xr - 14, y + 34, { align: "right" });
    y += 52 + 34;

    // Condiciones (o, en el comprobante, lo que se entrega)
    const condiciones = esComprobante ? [
      `Se generaron ${c.personas} ${c.personas === 1 ? "código" : "códigos"} de licencia (${esc_(c.tipo)}, ${periodo(c.meses).toLowerCase()}) para ${cliente}.`,
      "El instituto activa cada código en la cuenta de un maestro o alumno desde el panel de Abyss (Mi instituto → Activar código).",
      `La membresía de cada persona empieza a contar el día que se activa su código y dura ${c.meses === 1 ? "1 mes" : `${c.meses} meses`}.`,
      "Incluye Abyss Web (en el navegador) y Abyss Suite (Windows) con los 9 programas de Abyss.",
      "Montos en quetzales (GTQ). Comprobante interno de Abyss: no sustituye a la factura electrónica (FEL).",
    ] : [
      `Cada persona recibe un código de licencia personal. Son ${c.personas} ${c.personas === 1 ? "código" : "códigos"} de ${periodo(c.meses).toLowerCase()}.`,
      "El instituto activa cada código en la cuenta de un maestro o alumno desde el panel de Abyss.",
      `La membresía de cada persona empieza a contar el día que se activa su código y dura ${c.meses === 1 ? "1 mes" : `${c.meses} meses`}.`,
      "Incluye Abyss Web (en el navegador) y Abyss Suite (Windows) con los 9 programas de Abyss.",
      `Precios en quetzales (GTQ). Esta cotización vale ${c.validez} ${c.validez === 1 ? "día" : "días"} desde su fecha.`,
    ];
    etiqueta(pdf, esComprobante ? "Qué incluye" : "Condiciones", M, y);
    y += 16;
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(9.5);
    pdf.setTextColor(60, 60, 66);
    condiciones.forEach((t) => {
      const l = pdf.splitTextToSize(t, ANCHO - M * 2 - 14);
      pdf.setFillColor(...NEGRO);
      pdf.rect(M, y - 6, 4, 4, "F");
      pdf.text(l, M + 14, y);
      y += l.length * 12.5 + 5;
    });

    if (c.notas) {
      y += 12;
      etiqueta(pdf, "Notas", M, y);
      y += 16;
      pdf.setFont("Inter", "normal");
      pdf.setFontSize(9.5);
      const l = pdf.splitTextToSize(c.notas, ANCHO - M * 2);
      if (y + l.length * 12.5 > ALTO - 70) { pdf.addPage(); y = M; }
      pdf.text(l, M, y);
    }

    pie(pdf);
    pdf.save(`${esComprobante ? "Comprobante" : "Cotizacion"} ${numero} ${cliente}.pdf`.replace(/[\\/:*?"<>|]/g, ""));
  }

  const esc_ = (t) => String(t ?? "");

  /* 4. El comprobante de un alumno: su código ya activado y lo que pagó */
  async function recibo(k) {
    const { pdf, logo } = await nuevoPdf();
    const numero = `REC-${k.codigo.replace(/^ABY-/, "")}`;
    pdf.setProperties({ title: `Comprobante ${numero} — ${k.nombre}` });
    cabecera(pdf, logo, "Comprobante de pago", numero);
    etiqueta(pdf, "Licencia activa", ANCHO - M, 96, [180, 224, 42], { align: "right" });

    let y = 156;
    const mitad = (ANCHO - M * 2) / 2;
    etiqueta(pdf, "Alumno", M, y);
    pdf.setFont("Amarante", "normal");
    pdf.setFontSize(20);
    pdf.setTextColor(...NEGRO);
    const nombre = pdf.splitTextToSize(k.nombre || "", mitad - 20);
    pdf.text(nombre, M, y + 22);
    let yIzq = y + 22 + (nombre.length - 1) * 22 + 16;
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...GRIS);
    pdf.text(k.cuenta || "", M, yIzq);
    yIzq += 14;
    const xDer = M + mitad + 20;
    let yDer = dato(pdf, "Fecha", fecha(k.activado), xDer, y, mitad - 20) + 8;
    yDer = dato(pdf, "Instituto", `${k.instituto}${k.dominio ? ` (@${k.dominio})` : ""}`, xDer, yDer, mitad - 20) + 8;
    yDer = dato(pdf, "Código de activación", k.codigo, xDer, yDer, mitad - 20);
    y = Math.max(yIzq, yDer) + 26;

    const cols = [
      { t: "Licencia", x: M, w: 120 },
      { t: "Periodo", x: M + 120, w: 120 },
      { t: "Desde", x: M + 240, w: 96 },
      { t: "Vence", x: M + 336, w: 96 },
      { t: "Monto", x: M + 432, w: 84, der: true },
    ];
    pdf.setFillColor(...NEGRO);
    pdf.rect(M, y, ANCHO - M * 2, 26, "F");
    cols.forEach((c) => etiqueta(pdf, c.t, c.der ? c.x + c.w - 8 : c.x + 10, y + 16.5, [255, 255, 255], c.der ? { align: "right" } : {}));
    y += 26;
    const corta = (f) => new Date(f).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
    const valores = [k.tipo, k.meses === 1 ? "1 mes" : `${k.meses} meses`, corta(k.activado), corta(k.vence), dinero(k.monto)];
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...NEGRO);
    valores.forEach((v, i) => {
      const c = cols[i];
      pdf.text(pdf.splitTextToSize(v, c.w - 18)[0], c.der ? c.x + c.w - 8 : c.x + 10, y + 21, c.der ? { align: "right" } : {});
    });
    y += 34;
    pdf.setDrawColor(...LINEA);
    pdf.line(M, y, ANCHO - M, y);

    y += 22;
    const xr = ANCHO - M;
    pdf.setFillColor(...NEGRO);
    pdf.rect(xr - 250, y, 250, 52, "F");
    etiqueta(pdf, "Total pagado", xr - 236, y + 30, [170, 170, 176]);
    pdf.setFont("Amarante", "normal");
    pdf.setFontSize(24);
    pdf.setTextColor(255, 255, 255);
    pdf.text(dinero(k.monto), xr - 14, y + 34, { align: "right" });
    y += 52 + 34;

    const lineas = [
      `Licencia de Abyss para ${k.cuenta}: Abyss Web (en el navegador) y Abyss Suite (Windows) con los 9 programas.`,
      `Activa desde el ${fecha(k.activado)} hasta el ${fecha(k.vence)} (${periodo(k.meses).toLowerCase()}).`,
      `El código ${k.codigo} ya quedó activado en esta cuenta y no se puede volver a usar.`,
      `Emitido por ${k.instituto} con el panel de Abyss (licencia de la cotización ${k.cotizacion}).`,
      "Montos en quetzales (GTQ). Comprobante interno: no sustituye a la factura electrónica (FEL).",
    ];
    etiqueta(pdf, "Detalle", M, y);
    y += 16;
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(9.5);
    pdf.setTextColor(60, 60, 66);
    lineas.forEach((t) => {
      const l = pdf.splitTextToSize(t, ANCHO - M * 2 - 14);
      pdf.setFillColor(...NEGRO);
      pdf.rect(M, y - 6, 4, 4, "F");
      pdf.text(l, M + 14, y);
      y += l.length * 12.5 + 5;
    });
    pie(pdf);
    pdf.save(`Comprobante ${numero} ${k.nombre}.pdf`.replace(/[\\/:*?"<>|]/g, ""));
  }

  /* 5. La lista de códigos (para entregar al instituto) */
  async function codigos(c, lista) {
    const { pdf, logo } = await nuevoPdf();
    pdf.setProperties({ title: `Códigos ${c.numero} — ${c.instituto || c.cliente}` });
    cabecera(pdf, logo, "Códigos de licencia", c.numero);
    let y = 156;
    const cuarto = (ANCHO - M * 2) / 3;
    dato(pdf, "Instituto", `${c.instituto || c.cliente}${c.dominio ? ` (@${c.dominio})` : ""}`, M, y, cuarto - 10);
    dato(pdf, "Licencia", `${c.tipo} · ${periodo(c.meses)}`, M + cuarto, y, cuarto - 10);
    dato(pdf, "Códigos", String(lista.length), M + cuarto * 2, y, cuarto - 10);
    y += 54;
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(9.5);
    pdf.setTextColor(60, 60, 66);
    pdf.text(pdf.splitTextToSize("El instituto escribe cada código en la cuenta de un maestro o alumno (panel de Abyss → Licencias → Activar código). La licencia empieza ese día y cada código se usa una sola vez.", ANCHO - M * 2), M, y);
    y += 36;

    const columnas = 3, anchoCol = (ANCHO - M * 2) / columnas, altoFila = 24;
    lista.forEach((k, i) => {
      const col = i % columnas;
      if (col === 0 && i > 0) y += altoFila;
      if (y > ALTO - 80) { pdf.addPage(); y = M; }
      const x = M + col * anchoCol;
      pdf.setDrawColor(...LINEA);
      pdf.rect(x, y, anchoCol, altoFila);
      etiqueta(pdf, String(i + 1).padStart(3, "0"), x + 8, y + 15);
      pdf.setFont("Mono", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(...NEGRO);
      pdf.text(k.codigo, x + 36, y + 16);
    });
    pie(pdf);
    pdf.save(`Codigos ${c.numero} ${c.instituto || c.cliente}.pdf`.replace(/[\\/:*?"<>|]/g, ""));
  }

  /* 6. Constancia de una cuenta: sus datos y todas sus licencias (se descarga antes de borrarla) */
  async function constancia({ cuenta: u, instituto, grupo, comprobantes = [], emitidaPor, motivo }) {
    const { pdf, logo } = await nuevoPdf();
    const numero = `CTA-${String(u.id).padStart(5, "0")}`;
    pdf.setProperties({ title: `Constancia ${numero} — ${u.nombre}` });
    cabecera(pdf, logo, "Constancia de cuenta", numero);
    if (motivo) etiqueta(pdf, motivo, ANCHO - M, 96, [255, 90, 90], { align: "right" });

    let y = 156;
    etiqueta(pdf, u.rol === "maestro" ? "Maestro" : u.rol === "alumno" ? "Alumno" : "Cuenta", M, y);
    pdf.setFont("Amarante", "normal");
    pdf.setFontSize(22);
    pdf.setTextColor(...NEGRO);
    const nombre = pdf.splitTextToSize(u.nombre || "", ANCHO - M * 2);
    pdf.text(nombre, M, y + 24);
    y += 24 + (nombre.length - 1) * 24 + 16;
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(10.5);
    pdf.setTextColor(...GRIS);
    pdf.text(u.cuenta || "", M, y);
    y += 30;

    // Datos de la cuenta en tres columnas
    const col = (ANCHO - M * 2) / 3;
    const estado = u.egresado ? `Egresado (${fecha(u.egresado)})` : u.activo ? "Activa" : "Desactivada";
    const datos = [
      ["Instituto", `${instituto.nombre} (@${instituto.dominio})`], ["Grupo", grupo || "Sin grupo"], ["Estado", estado],
      ["Creada", fecha(u.creado)], ["Último acceso", u.ultimoAcceso ? fecha(u.ultimoAcceso) : "Nunca entró"],
      ["Emitida", `${fecha(Date.now())}${emitidaPor ? ` por ${emitidaPor}` : ""}`],
    ];
    let fila = y;
    datos.forEach(([t, v], i) => {
      const x = M + (i % 3) * col;
      if (i % 3 === 0 && i) y = fila + 8;
      const fin = dato(pdf, t, v, x, y, col - 14);
      fila = Math.max(fila, fin);
    });
    y = fila + 28;

    // Historial de licencias
    etiqueta(pdf, `Historial de licencias (${comprobantes.length})`, M, y);
    y += 12;
    const cols = [
      { t: "Comprobante", x: M, w: 150 },
      { t: "Licencia", x: M + 150, w: 120 },
      { t: "Desde", x: M + 270, w: 84 },
      { t: "Vence", x: M + 354, w: 84 },
      { t: "Monto", x: M + 438, w: 78, der: true },
    ];
    const encabezado = () => {
      pdf.setFillColor(...NEGRO);
      pdf.rect(M, y, ANCHO - M * 2, 24, "F");
      cols.forEach((c) => etiqueta(pdf, c.t, c.der ? c.x + c.w - 8 : c.x + 10, y + 15.5, [255, 255, 255], c.der ? { align: "right" } : {}));
      y += 24;
    };
    encabezado();
    const corta = (f) => new Date(f).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" });
    if (!comprobantes.length) {
      pdf.setFont("Inter", "normal");
      pdf.setFontSize(10);
      pdf.setTextColor(...GRIS);
      pdf.text("Esta cuenta nunca tuvo una licencia activada.", M + 10, y + 20);
      y += 32;
    }
    comprobantes.forEach((k) => {
      if (y > ALTO - 110) { pdf.addPage(); y = M; encabezado(); }
      const valores = [`REC-${k.codigo.replace(/^ABY-/, "")}`, `${k.tipo} · ${k.meses === 1 ? "1 mes" : `${k.meses} meses`}`, corta(k.activado), corta(k.vence), dinero(k.monto)];
      pdf.setFont("Inter", "normal");
      pdf.setFontSize(9.5);
      pdf.setTextColor(...NEGRO);
      valores.forEach((v, i) => {
        const c = cols[i];
        pdf.text(pdf.splitTextToSize(v, c.w - 16)[0], c.der ? c.x + c.w - 8 : c.x + 10, y + 18, c.der ? { align: "right" } : {});
      });
      y += 28;
      pdf.setDrawColor(...LINEA);
      pdf.line(M, y, ANCHO - M, y);
    });
    if (comprobantes.length) {
      y += 18;
      const total = comprobantes.reduce((t, k) => t + k.monto, 0);
      pdf.setFillColor(...NEGRO);
      pdf.rect(ANCHO - M - 220, y, 220, 44, "F");
      etiqueta(pdf, "Total pagado", ANCHO - M - 206, y + 26, [170, 170, 176]);
      pdf.setFont("Amarante", "normal");
      pdf.setFontSize(20);
      pdf.setTextColor(255, 255, 255);
      pdf.text(dinero(total), ANCHO - M - 12, y + 29, { align: "right" });
      y += 44;
    }
    y += 30;
    if (y > ALTO - 120) { pdf.addPage(); y = M; }
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(9.5);
    pdf.setTextColor(60, 60, 66);
    const nota = motivo
      ? `Esta constancia se emitió antes de borrar la cuenta ${u.cuenta}. La cuenta deja de existir y ya no se puede entrar con ella; sus comprobantes de pago se conservan en el Historial de ${instituto.nombre}. Montos en quetzales (GTQ). Comprobante interno: no sustituye a la factura electrónica (FEL).`
      : `Constancia de la cuenta ${u.cuenta} en ${instituto.nombre}. Montos en quetzales (GTQ). Comprobante interno: no sustituye a la factura electrónica (FEL).`;
    pdf.text(pdf.splitTextToSize(nota, ANCHO - M * 2), M, y);
    pie(pdf);
    pdf.save(`Constancia ${numero} ${u.nombre}.pdf`.replace(/[\\/:*?"<>|]/g, ""));
  }

  /* 7. Cuentas nuevas: una tarjeta por persona con su cuenta y contraseña, para recortar */
  async function credenciales({ instituto, grupo, rol, lista }) {
    const { pdf, logo } = await nuevoPdf();
    pdf.setProperties({ title: `Cuentas nuevas — ${instituto.nombre}` });
    cabecera(pdf, logo, "Cuentas nuevas", `${lista.length} ${rol === "maestro" ? (lista.length === 1 ? "maestro" : "maestros") : (lista.length === 1 ? "alumno" : "alumnos")}`);
    let y = 150;
    pdf.setFont("Inter", "normal");
    pdf.setFontSize(9.5);
    pdf.setTextColor(60, 60, 66);
    pdf.text(pdf.splitTextToSize(`${instituto.nombre}${grupo ? ` · ${grupo}` : ""} · ${fecha(Date.now())}. Recorta cada tarjeta y entrégala a su dueño. Las contraseñas no se pueden volver a ver: guarda esta hoja en un lugar seguro o destrúyela después de repartirla.`, ANCHO - M * 2), M, y);
    y += 40;
    const ancho = (ANCHO - M * 2 - 12) / 2, alto = 92;
    lista.forEach((p, i) => {
      const col = i % 2;
      if (col === 0 && i > 0) y += alto + 12;
      if (y + alto > ALTO - 60) { pdf.addPage(); y = M; }
      const x = M + col * (ancho + 12);
      pdf.setDrawColor(170, 170, 176);
      pdf.setLineDashPattern([3, 3], 0);
      pdf.rect(x, y, ancho, alto);
      pdf.setLineDashPattern([], 0);
      pdf.setFont("Amarante", "normal");
      pdf.setFontSize(14);
      pdf.setTextColor(...NEGRO);
      pdf.text(pdf.splitTextToSize(p.nombre, ancho - 24)[0], x + 12, y + 22);
      etiqueta(pdf, "Cuenta", x + 12, y + 42);
      etiqueta(pdf, "Contraseña", x + 12, y + 62);
      pdf.setFont("Mono", "normal");
      pdf.setFontSize(9.5);
      pdf.setTextColor(...NEGRO);
      pdf.text(p.cuenta, x + 82, y + 42);
      pdf.text(p.contrasena, x + 82, y + 62);
      etiqueta(pdf, `Entra en ${SITIO}`, x + 12, y + 80, GRIS);
    });
    pie(pdf);
    pdf.save(`Cuentas nuevas ${instituto.nombre}${grupo ? ` ${grupo}` : ""}.pdf`.replace(/[\\/:*?"<>|“”]/g, ""));
  }

  return { cotizacion, comprobante, recibo, codigos, constancia, credenciales, numeroComprobante, dinero, periodo };
})();
