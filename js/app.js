/* ==========================================================
   ABYSS — Lógica de la página
   ----------------------------------------------------------
   0. Configuración
   1. Referencias al DOM
   2. Palabra central
   3. Fondo animado (Heatwave)
   4. Panel de sección
   5. Navegación por #hash
   6. Encabezado
      6.1 Vidrio del encabezado
      6.2 Menús desplegables
      6.3 Menú móvil
      6.4 Cerrar menús
   7. Teclado
   8. Inicio
   ========================================================== */

(() => {
  "use strict";


  /* 0. CONFIGURACIÓN ======================================= */
  const { palabraInicio, fondo } = CONTENIDO;
  const secciones = SECCIONES; // se llenan desde js/secciones/

  const ANCHO_MOVIL = 760;                       // igual que el @media del CSS
  const RADIO_MENU = 12;                         // igual que --radio-menu del CSS
  const ESPERA_CIERRE_MENU = 150;                // ms antes de cerrar al salir con el mouse

  const esEscritorio = () => innerWidth > ANCHO_MOVIL;


  /* 1. REFERENCIAS AL DOM ================================== */
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const palabra = $("#palabra");
  const enlacesMenu = $$(".encabezado a[data-seccion]");

  const encabezado = $("#encabezado");
  const hamburguesa = $("#encabezado-hamburguesa");
  const desplegables = $$(".desplegable");

  const panel = {
    raiz: $("#panel"),
    titulo: $("#panel-titulo"),
    intro: $("#panel-intro"),
    lateral: $("#panel-lateral"),
    contador: $("#panel-contador"),
    contenido: $("#panel-contenido"),
    volver: $("#panel-volver"),
  };


  /* 2. PALABRA CENTRAL ===================================== */
  let palabraActual = null;

  function mostrarPalabra(texto) {
    if (texto === palabraActual) return;
    palabraActual = texto;

    palabra.innerHTML = [...texto]
      .map((letra, i) => {
        const caracter = letra === " " ? "&nbsp;" : letra;
        return `<span style="animation-delay:${i * 25}ms">${caracter}</span>`;
      })
      .join("");
  }

  // Al pasar el mouse por una opción del menú, la palabra muestra su nombre
  enlacesMenu.forEach((enlace) => {
    const titulo = secciones[enlace.dataset.seccion]?.titulo || palabraInicio;
    enlace.addEventListener("mouseenter", () => mostrarPalabra(titulo));
    enlace.addEventListener("mouseleave", () => mostrarPalabra(palabraInicio));
  });


  /* 3. FONDO ANIMADO (HEATWAVE) ============================ */
  const fondoAnimado = window.crearHeatwave
    ? window.crearHeatwave($("#heatwave"), fondo)
    : null;


  /* 4. PANEL DE SECCIÓN ==================================== */
  // Título del panel: texto normal o con efecto de vidrio (tituloWarp)
  const FUENTE_TITULO = { family: "Amarante", size: "clamp(56px, 11vw, 180px)" };
  let efectoTitulo = null;
  let anchoTitulo = null; // vuelve a medir el título si cambia el tamaño de la ventana

  // El canvas del título mide lo mismo que su texto (+ su margen interno),
  // así lo que va a la derecha se puede centrar entre el texto y el borde
  function medirTitulo(lienzo, texto, tamano) {
    const probe = document.createElement("span");
    probe.textContent = texto;
    Object.assign(probe.style, {
      position: "absolute",
      visibility: "hidden",
      whiteSpace: "pre",
      fontFamily: FUENTE_TITULO.family,
      fontSize: tamano,
    });
    panel.titulo.appendChild(probe);
    const ancho = probe.getBoundingClientRect().width;
    probe.remove();
    // ancho fijo + tope aparte (un min(100%, …) haría que el bloque se encoja)
    // +50 px = el margen que el efecto deja a cada lado del texto (24 px) + 2 px
    lienzo.style.width = `${Math.ceil(ancho) + 50}px`;
    lienzo.style.maxWidth = "100%";
  }

  function ponerTitulo(seccion) {
    efectoTitulo?.destruir();
    efectoTitulo = null;
    anchoTitulo = null;

    const conEfecto = !!seccion.tituloWarp && !!window.crearWarpText;
    panel.titulo.classList.toggle("panel__titulo--warp", conEfecto);

    if (!conEfecto) {
      panel.titulo.textContent = seccion.titulo;
      return;
    }

    panel.titulo.textContent = "";
    const lienzo = document.createElement("div");
    lienzo.className = "panel__titulo-efecto";
    panel.titulo.appendChild(lienzo);

    // tamanoTitulo: una pestaña puede pedir un nombre más pequeño (páginas de programa)
    const tamano = seccion.tamanoTitulo || FUENTE_TITULO.size;
    anchoTitulo = () => medirTitulo(lienzo, seccion.titulo, tamano);
    anchoTitulo();
    document.fonts?.load(`400 100px ${FUENTE_TITULO.family}`).then(() => anchoTitulo?.());

    efectoTitulo = window.crearWarpText(lienzo, {
      text: seccion.titulo,
      align: "left",
      fontFamily: FUENTE_TITULO.family,
      fontWeight: 400,
      fontSize: tamano,
      letterSpacing: 0,
      lineHeight: 1,
      ...seccion.tituloWarp,
    });
  }

  let seccionActual = null;

  function abrirPanel(clave) {
    const seccion = secciones[clave];
    if (!seccion) return cerrarPanel();

    seccionActual?.alOcultar?.(); // la pestaña anterior apaga sus efectos
    seccionActual = seccion;

    panel.raiz.classList.toggle("panel--marco", !!seccion.marco);
    panel.raiz.classList.toggle("panel--centrado", seccion.cabecera === "centrada");
    panel.raiz.classList.toggle("panel--titulo-centrado", seccion.cabecera === "titulo-centrado");
    panel.raiz.classList.toggle("panel--titulo-chico", !!seccion.tituloChico); // ej. Aviso de privacidad
    ponerTitulo(seccion);
    panel.intro.innerHTML = seccion.intro; // admite HTML (ej. logos dentro del texto)
    panel.lateral.innerHTML = seccion.alLadoDelTitulo?.() ?? "";

    // Texto de arriba a la derecha: etiqueta propia o contador (ej. 9 programas)
    panel.contador.textContent =
      seccion.etiqueta ?? (seccion.total ? `${seccion.total} ${seccion.unidad}` : "");
    panel.contenido.innerHTML = seccion.dibujar?.() ?? "";

    // Y puede preparar su contenido una vez en pantalla (botones, etc.)
    seccion.alMostrar?.(panel.raiz);

    panel.raiz.scrollTop = 0;
    panel.raiz.classList.add("abierto");
    panel.raiz.setAttribute("aria-hidden", "false");
    fondoAnimado?.actualizar({ paused: true }); // el panel lo tapa: ahorramos recursos
  }

  function cerrarPanel() {
    efectoTitulo?.destruir(); // libera el WebGL del título
    efectoTitulo = null;
    anchoTitulo = null;
    seccionActual?.alOcultar?.();
    seccionActual = null;
    panel.raiz.classList.remove("abierto");
    panel.raiz.setAttribute("aria-hidden", "true");
    fondoAnimado?.actualizar({ paused: false });
  }


  /* 5. NAVEGACIÓN POR #HASH ================================ */
  function irAlInicio() {
    history.pushState("", document.title, location.pathname);
    cerrarPanel();
  }

  // Si ya hay una pestaña abierta y se pide otra, primero se cierra
  // (baja) y después se abre la nueva (sube), con la misma animación
  const DURACION_PANEL = 700; // igual que la transición de .panel en el CSS (ms)
  let temporizadorCambio = null;

  function leerRuta() {
    const clave = location.hash.slice(1);
    clearTimeout(temporizadorCambio);

    if (!clave) return cerrarPanel();

    const hayOtraAbierta =
      panel.raiz.classList.contains("abierto") && seccionActual !== secciones[clave];

    if (!hayOtraAbierta) return abrirPanel(clave);

    cerrarPanel();
    temporizadorCambio = setTimeout(() => abrirPanel(clave), DURACION_PANEL);
  }

  panel.volver.addEventListener("click", irAlInicio);

  $("[data-inicio]").addEventListener("click", (e) => {
    e.preventDefault();
    irAlInicio();
  });

  window.addEventListener("hashchange", leerRuta);
  window.addEventListener("resize", () => anchoTitulo?.());


  /* 6. ENCABEZADO ========================================== */

  /* 6.1 Vidrio del encabezado
     Encabezado y menú abierto comparten UNA sola capa de vidrio
     (.encabezado::before). Aquí se dibuja su forma: la franja del
     encabezado + el menú abierto con las puntas de abajo redondeadas. */
  function dibujarVidrio(desplegable) {
    if (!esEscritorio()) {
      encabezado.classList.remove("menu-abierto");
      encabezado.style.removeProperty("--forma-vidrio");
      return;
    }

    const ancho = encabezado.clientWidth;
    const alto = encabezado.offsetHeight;
    let x1 = 0;
    let x2 = 0;
    let altoMenu = 0;

    if (desplegable) {
      const lista = desplegable.querySelector(".desplegable__lista");
      const caja = encabezado.getBoundingClientRect();
      const menu = lista.getBoundingClientRect();
      x1 = menu.left - caja.left;
      x2 = menu.right - caja.left;
      altoMenu = lista.offsetHeight;
    }

    const base = alto + altoMenu;
    const r = Math.min(RADIO_MENU, altoMenu / 2, (x2 - x1) / 2);
    const ruta =
      `M0 0 H${ancho} V${alto} H${x2} ` +
      `V${base - r} Q${x2} ${base} ${x2 - r} ${base} ` +
      `H${x1 + r} Q${x1} ${base} ${x1} ${base - r} ` +
      `V${alto} H0 Z`;

    encabezado.style.setProperty("--forma-vidrio", `path("${ruta}")`);
    encabezado.style.setProperty("--menu-x1", `${x1}px`);
    encabezado.style.setProperty("--menu-x2", `${x2}px`);
    encabezado.classList.toggle("menu-abierto", !!desplegable);
  }


  /* 6.2 Menús desplegables ("Herramientas" e "Información") */
  let temporizadorCierre = null;

  function marcarDesplegable(d, abierto) {
    d.classList.toggle("abierto", abierto);
    d.querySelector(".desplegable__boton").setAttribute("aria-expanded", String(abierto));
  }

  function abrirDesplegable(elegido) {
    clearTimeout(temporizadorCierre);
    desplegables.forEach((d) => marcarDesplegable(d, d === elegido));
    dibujarVidrio(elegido);
  }

  function cerrarDesplegables() {
    clearTimeout(temporizadorCierre);
    desplegables.forEach((d) => marcarDesplegable(d, false));
    dibujarVidrio(null);
  }

  desplegables.forEach((d) => {
    const boton = d.querySelector(".desplegable__boton");

    // Clic (y pantallas táctiles)
    boton.addEventListener("click", () => {
      d.classList.contains("abierto") ? cerrarDesplegables() : abrirDesplegable(d);
    });

    // Hover en escritorio; al salir espera un poco para poder bajar al menú
    d.addEventListener("mouseenter", () => {
      if (esEscritorio()) abrirDesplegable(d);
    });

    d.addEventListener("mouseleave", () => {
      if (esEscritorio()) temporizadorCierre = setTimeout(cerrarDesplegables, ESPERA_CIERRE_MENU);
    });
  });

  window.addEventListener("resize", cerrarDesplegables);


  /* 6.3 Menú móvil (hamburguesa) */
  function alternarMenuMovil(abrir = !encabezado.classList.contains("abierto")) {
    encabezado.classList.toggle("abierto", abrir);
    hamburguesa.setAttribute("aria-expanded", String(abrir));
    hamburguesa.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
  }

  hamburguesa.addEventListener("click", () => alternarMenuMovil());


  /* 6.4 Cerrar menús: al elegir una opción o al hacer clic fuera */
  function cerrarMenus() {
    cerrarDesplegables();
    alternarMenuMovil(false);
  }

  $$(".desplegable__lista a, .encabezado__enlace").forEach((a) => a.addEventListener("click", cerrarMenus));

  document.addEventListener("click", (e) => {
    if (!encabezado.contains(e.target)) cerrarMenus();
  });

  // Botón "Cuenta" (#boton-cuenta): lo maneja js/cuenta.js (atributo data-cuenta).

  // Una pestaña cambió su contenido (ej. Novedades llegaron del servidor): si está abierta, se redibuja
  window.addEventListener("abyss:seccion-cambiada", (e) => {
    const seccion = secciones[e.detail];
    if (!seccion || seccion !== seccionActual) return;
    panel.contenido.innerHTML = seccion.dibujar?.() ?? "";
    seccion.alMostrar?.(panel.raiz);
  });


  /* 7. TECLADO ============================================ */
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    cerrarMenus();
    irAlInicio();
  });


  /* 8. INICIO ============================================= */
  $$("[data-anio]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Nombre grande del pie de las pestañas
  window.crearTechText?.($("#pie-marca"), {
    text: "Abyss",
    fontFamily: "Amarante",
    fontWeight: 400,
    fontSize: 150,
    reveal: "letter",
    dashLength: 4,
    dashGap: 2,
    specks: 0,
    intro: "type",
    introDuration: 1.4,
    clickKick: true,
    guides: true,
    guidesFull: true, // guías de borde a borde
    reach: 240,
    softness: 0.85,
    lineStyle: "solid",
    strokeWidth: 1,
    labels: false,
  });

  dibujarVidrio(null);
  mostrarPalabra(palabraInicio);
  leerRuta();
})();
