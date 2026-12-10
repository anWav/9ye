/* ==========================================================
   ABYSS WEB — Lógica
   ----------------------------------------------------------
   1. Menú lateral (grupos y herramientas)
   2. Vistas: Inicio, ficha del programa y programa abierto
   3. Navegación por #hash
   4. Aviso al salir de un programa abierto
   5. Pantalla completa
   6. Plegar el menú / menú móvil
   ----------------------------------------------------------
   Rutas:  #            → Inicio
           #pholfing    → ficha del programa (botón Abrir)
           #pholfing/abrir → programa abierto
   ========================================================== */

(() => {
  "use strict";

  const $ = (s) => document.querySelector(s);

  /* 1. MENÚ LATERAL ========================================
     Grupos del menú. Cada herramienta es el id de un programa
     de js/catalogo-programas.js. "insignia" es opcional
     (ej. "Beta", "Nuevo") y aparece a la derecha.
     En el menú cada programa se muestra con la ilustración de su animal;
     el logo se usa en la zona de información. */
  const GRUPOS = [
    { titulo: "Suite", herramientas: PROGRAMAS.map((p) => ({ id: p.id })) },
  ];

  const programa = (id) => PROGRAMAS.find((p) => p.id === id);

  // Lee una ruta ("pholfing/abrir") y dice qué mostrar
  const SUFIJO_ABRIR = "/abrir";
  function leerRuta(hash) {
    const ruta = hash.replace(/^#/, "");
    const pideAbrir = ruta.endsWith(SUFIJO_ABRIR);
    const p = programa(pideAbrir ? ruta.slice(0, -SUFIJO_ABRIR.length) : ruta);
    return { ruta, p, abierto: Boolean(p && p.app && pideAbrir) };
  }

  // Desde Inicio: un programa listo se abre directo, los demás muestran su ficha
  const enlaceDirecto = (p) => (p.app ? `#${p.id}${SUFIJO_ABRIR}` : `#${p.id}`);

  const ICONO_FLECHA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

  const ICONO_INICIO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20h-5.5v-6h-5v6H4z"/></svg>`;

  function dibujarMenu() {
    const grupos = GRUPOS.map((g) => {
      const enlaces = g.herramientas.map(({ id, insignia }) => {
        const p = programa(id);
        return `
          <a class="lateral__enlace" href="#${p.id}" data-ruta="${p.id}" style="--acento:${p.acento}">
            <img src="${imagenesPrograma(p.id).emoji}" alt="">
            <span class="lateral__texto">${p.nombre}</span>
            ${insignia ? `<span class="lateral__insignia">${insignia}</span>` : ""}
          </a>`;
      }).join("");

      return `
        <section class="lateral__grupo">
          <h2 class="lateral__titulo">${g.titulo}</h2>
          ${enlaces}
        </section>`;
    }).join("");

    $("#lateral-nav").innerHTML = `
      <section class="lateral__grupo">
        <a class="lateral__enlace lateral__enlace--inicio" href="#" data-ruta="">
          ${ICONO_INICIO}
          <span class="lateral__texto">Inicio</span>
        </a>
      </section>
      ${grupos}`;
  }


  /* 2. VISTAS ============================================== */

  // Inicio: bienvenida + todas las herramientas en bloques con líneas
  function vistaInicio() {
    const bloques = PROGRAMAS.map((p) => `
      <a class="herramienta" href="${enlaceDirecto(p)}" style="--acento:${p.acento}">
        <header class="herramienta__arriba">
          <span>${p.categoria}</span>
          <span>${p.estado}</span>
        </header>
        <div class="herramienta__titulo">
          <img src="${imagenesPrograma(p.id).logo}" alt="">
          <div>
            <h3>${p.nombre}</h3>
            <p>${p.tipo}</p>
          </div>
        </div>
        <p class="herramienta__descripcion">${p.descripcion}</p>
        <span class="herramienta__abrir">${p.app ? "Abrir" : "Ver"} <span aria-hidden="true">↗</span></span>
      </a>`).join("");

    return `
      <section class="bienvenida">
        <p class="etiqueta">Accesos rápidos</p>
        <h1>¿Qué vas a crear hoy?</h1>
        <p>Elige una herramienta del menú o de la lista. Todas funcionan en tu navegador, sin instalar nada.</p>
      </section>
      <div class="herramientas">${bloques}</div>`;
  }

  // Programa listo (tiene "app"): ocupa todo el espacio de trabajo
  function vistaApp(p) {
    return `<iframe class="programa-app" src="${p.app}" title="${p.nombre}"
      allow="clipboard-read; clipboard-write; fullscreen"></iframe>`;
  }

  // Botón para abrir un programa listo
  const botonAbrir = (p, texto = "Abrir") =>
    `<a class="boton-abrir" href="#${p.id}${SUFIJO_ABRIR}">${texto} ${ICONO_FLECHA}</a>`;

  // Programa con página informativa (js/secciones/programas/): la misma del sitio,
  // con el logo, el nombre con efecto de vidrio, la descripción y sus etiquetas.
  // El botón Abrir está en el rectángulo "Usa ..." (ver cuerpoPrograma)
  function vistaPaginaPrograma(p) {
    return `
      <section class="pagina-programa" style="--acento:${p.acento}">
        ${logoPrograma(p.id)}
        <h1 class="pagina-programa__titulo" aria-label="${p.nombre}">
          <span class="pagina-programa__efecto" id="titulo-programa"></span>
        </h1>
        <p class="pagina-programa__intro">${PAGINAS_PROGRAMA[p.id].intro}</p>
        ${etiquetasPrograma(p.id)}
      </section>
      ${cuerpoPrograma(p.id, { enWeb: true })}`;
  }

  // Efectos de la página del programa (nombre con vidrio y galería)
  let limpiarPagina = null;

  function montarPaginaPrograma(p) {
    const lienzo = $("#titulo-programa");
    const efecto = window.crearWarpText
      ? window.crearWarpText(lienzo, {
          ...TITULO_CATALOGO,
          text: p.nombre,
          align: "center",
          fontFamily: "Amarante",
          fontWeight: 400,
          fontSize: TAMANO_TITULO_PROGRAMA,
          letterSpacing: 0,
          lineHeight: 1,
        })
      : null;
    if (!efecto) lienzo.textContent = p.nombre;

    const quitarGaleria = activarGaleria($("#contenido"), p.id);
    limpiarPagina = () => {
      efecto?.destruir();
      quitarGaleria();
    };
  }

  // Ficha: información del programa + espacio de trabajo
  function vistaHerramienta(p) {
    if (PAGINAS_PROGRAMA[p.id]) return vistaPaginaPrograma(p);
    const { logo, ilustracion } = imagenesPrograma(p.id);
    const espacio = p.app
      ? `<h2>${p.nombre} está listo</h2>
         <p>Se abre aquí mismo, en tu navegador, sin instalar nada.</p>
         ${botonAbrir(p, `Abrir ${p.nombre}`)}`
      : `<h2>${p.nombre} estará disponible pronto</h2>
         <p>Aquí se abrirá la herramienta directamente en tu navegador.</p>`;
    return `
      <section class="ficha" style="--acento:${p.acento}">
        <div class="ficha__info">
          <img class="ficha__logo" src="${logo}" alt="">
          <div>
            <p class="etiqueta">${p.categoria}</p>
            <h1>${p.nombre}</h1>
            <p>${p.descripcion}</p>
            <ul class="ficha__etiquetas">
              <li class="ficha__etiqueta--tipo">${p.tipo}</li>
              <li>${p.estado}</li>
            </ul>
          </div>
          ${p.app ? botonAbrir(p) : ""}
        </div>
      </section>

      <section class="espacio" style="--acento:${p.acento}">
        <img src="${ilustracion}" alt="">
        <p class="etiqueta">Espacio de trabajo</p>
        ${espacio}
      </section>`;
  }


  /* 3. NAVEGACIÓN ========================================== */
  let actual = null;        // lo que se está mostrando (leerRuta)
  let confirmado = false;   // el usuario ya aceptó cerrar el programa

  function mostrar() {
    const destino = leerRuta(location.hash);

    // Con un programa abierto, salir de él pide confirmación
    if (actual?.abierto && destino.ruta !== actual.ruta && !confirmado) {
      history.replaceState(null, "", `#${actual.ruta}`); // el programa sigue abierto
      if (destino.p !== actual.p) {                       // su propio enlace no hace nada
        avisarSalida(actual.p, `web.html${destino.ruta ? `#${destino.ruta}` : ""}`,
          () => { location.hash = destino.ruta; });
      }
      return;
    }
    confirmado = false;
    actual = destino;
    const { p, abierto } = destino;

    limpiarPagina?.();
    limpiarPagina = null;
    $("#contenido").innerHTML = abierto ? vistaApp(p) : p ? vistaHerramienta(p) : vistaInicio();
    if (p && !abierto && PAGINAS_PROGRAMA[p.id]) montarPaginaPrograma(p);
    $("#contenido").classList.toggle("contenido--app", abierto);
    $("#contenido").scrollTop = 0;
    $("#pantalla-completa").hidden = !abierto;
    $("#barra-ruta").innerHTML = abierto
      ? `<a href="#">Inicio</a> <span>/</span> ${p.nombre} <span class="barra__estado">Abierto</span>`
      : p ? `<a href="#">Inicio</a> <span>/</span> ${p.nombre}` : "Inicio";
    document.title = p ? `${p.nombre} — Abyss Web` : "Abyss Web";

    document.querySelectorAll("[data-ruta]").forEach((a) =>
      a.classList.toggle("activo", a.dataset.ruta === (p ? p.id : ""))
    );
    cerrarMenuMovil();
  }

  window.addEventListener("hashchange", mostrar);

  // Los enlaces que salen de Abyss Web ("Volver a Abyss") también avisan
  document.addEventListener("click", (e) => {
    const enlace = e.target.closest('a[href="index.html"]');
    if (!enlace || !actual?.abierto) return;
    e.preventDefault();
    avisarSalida(actual.p, "index.html", () => { location.href = "index.html"; });
  });


  /* 4. AVISO AL SALIR DE UN PROGRAMA ABIERTO ===============
     Cambiar de herramienta cierra el programa (se reinicia).
     Opciones: Cancelar, abrir el destino en otra pestaña o cambiar. */
  const aviso = $("#aviso");
  let alAceptar = null;
  let destinoPestana = "";

  function avisarSalida(p, destino, aceptar) {
    alAceptar = aceptar;
    destinoPestana = destino;
    $("#aviso-titulo").textContent = `¿Salir de ${p.nombre}?`;
    $("#aviso-texto").textContent =
      `Si cambias de herramienta, ${p.nombre} se cerrará y se reiniciará. ` +
      "Los cambios que no hayas guardado se perderán. También puedes abrir la otra herramienta en una pestaña nueva y dejar este programa abierto.";
    aviso.hidden = false;
    aviso.querySelector('[data-accion="cancelar"]').focus();
  }

  function cerrarAviso() {
    aviso.hidden = true;
    alAceptar = null;
  }

  aviso.addEventListener("click", (e) => {
    const accion = e.target.closest("[data-accion]")?.dataset.accion;
    if (e.target === aviso || accion === "cancelar") return cerrarAviso();
    if (accion === "pestana") {
      window.open(destinoPestana, "_blank", "noopener");
      return cerrarAviso();
    }
    if (accion === "cambiar") {
      const aceptar = alAceptar;
      cerrarAviso();
      confirmado = true;
      aceptar();
    }
  });


  /* 5. PANTALLA COMPLETA =================================== */
  $("#pantalla-completa").addEventListener("click", () => {
    const programaAbierto = $(".programa-app");
    if (document.fullscreenElement) document.exitFullscreen();
    else programaAbierto?.requestFullscreen?.();
  });


  /* 6. PLEGAR EL MENÚ / MENÚ MÓVIL ========================= */
  const app = $("#app");

  $("#plegar").addEventListener("click", () => {
    const plegado = app.classList.toggle("plegado");
    $("#plegar").setAttribute("aria-label", plegado ? "Desplegar menú" : "Plegar menú");
  });

  function cerrarMenuMovil() {
    app.classList.remove("menu-abierto");
  }

  // Escape cierra el aviso
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !aviso.hidden) cerrarAviso();
  });

  $("#abrir-menu").addEventListener("click", () => app.classList.toggle("menu-abierto"));


  /* INICIO ================================================= */
  dibujarMenu();
  mostrar();
})();
